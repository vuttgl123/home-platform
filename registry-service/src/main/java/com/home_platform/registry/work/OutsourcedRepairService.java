package com.home_platform.registry.work;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.support.BusinessDate;
import com.home_platform.registry.support.Text;
import com.home_platform.registry.work.OutsourcedRepair.*;
import com.home_platform.registry.work.WorkCostService.Cost;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
class OutsourcedRepairService {
	private final OutsourcedRepairRepository repository;
	private final WorkCostRepository costs;
	private final WorkService work;
	private final PersonService people;
	private final BusinessDate calendar;
	private final Clock clock;
	private final RepairWarrantyRepository warranties;

	OutsourcedRepairService(OutsourcedRepairRepository repository, WorkCostRepository costs, WorkService work,
			PersonService people, BusinessDate calendar, Clock clock, RepairWarrantyRepository warranties) {
		this.repository = repository;
		this.costs = costs;
		this.work = work;
		this.people = people;
		this.calendar = calendar;
		this.clock = clock;
		this.warranties = warranties;
	}

	@Transactional(readOnly = true)
	View get(long ws, long id) {
		this.work.costSubject(ws, id);
		return this.repository.find(ws, id).map(state -> detail(ws, id, state)).orElseGet(() -> new View(null));
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	View change(WorkspaceContext ctx, long id, Change request) {
		return change(ctx, id, request, false);
	}

	View warrantyAction(WorkspaceContext ctx, long id, Action action, long actor, String note, Long approver,
			Integer quote, Instant appointment, LocalDate reviewOn) {
		int version = this.repository.find(ctx.workspaceId(), id).map(State::version).orElse(0);
		return change(ctx, id, new Change(version, action, actor, note, approver, quote, null, appointment, reviewOn, null), true);
	}

	private View change(WorkspaceContext ctx, long id, Change request, boolean warranty) {
		long ws = ctx.workspaceId();
		WorkView work = this.work.lockCostSubject(ws, id);
		if (!warranty) requireWarrantyAccess(ws, id, request.action());
		State current = this.repository.find(ws, id).orElse(null);
		if (request.version() != (current == null ? 0 : current.version())) {
			throw ConflictException.versionConflict("Hồ sơ thuê ngoài", id);
		}
		String actor = this.people.get(ws, request.actorId()).fullName();
		if (request.action() == Action.START && current == null) return start(ctx, work, request, actor);
		require(current != null && request.action() != Action.START, "Thao tác cần một hồ sơ thuê ngoài đang tồn tại.");
		List<Quote> quotes = this.repository.quotes(ws, id);
		Cost cost = financial(request.action()) ? this.costs.find(ws, id).orElse(null) : null;
		State next = transition(ws, id, current, quotes, cost, request);
		this.repository.save(ws, id, next);
		Integer revision = switch (request.action()) {
			case ADD_QUOTE -> nextRevision(quotes);
			case SELECT_QUOTE -> next.selectedQuote();
			case APPROVE, DECLINE -> current.selectedQuote();
			default -> current.approvedQuote();
		};
		Instant appointment = switch (request.action()) {
			case BOOK -> next.appointmentAt();
			case CLEAR_BOOKING -> current.appointmentAt();
			default -> null;
		};
		this.repository.addEvent(ctx, id, event(next, request, actor, revision, appointment, cost));
		if (request.action() == Action.INSPECT_PASS || request.action() == Action.REOPEN || request.action() == Action.WARRANTY_REOPEN) {
			WorkAction action = request.action() == Action.INSPECT_PASS ? WorkAction.COMPLETE : WorkAction.REOPEN;
			if (warranty) this.work.warrantyResult(ctx, id, action, request.actorId(), request.note().strip());
			else this.work.change(ctx, id, new WorkRequests.Change(action, work.work().version(), request.note().strip(), null,
						request.actorId(), null, null, null, null, null, null, null));
		}
		return detail(ws, id, next);
	}

	private View start(WorkspaceContext ctx, WorkView work, Change request, String actor) {
		require(work.work().status().active() && work.placeId() != null
				&& ("PLACE".equals(work.work().subjectType()) || "ITEM".equals(work.work().subjectType())),
				"Chọn một việc đang mở gắn với phòng hoặc tài sản có địa điểm.");
		if (request.approverId() == null) throw new BadRequestException("Chọn người được giao duyệt chi.");
		this.people.get(ctx.workspaceId(), request.approverId());
		long id = work.work().id();
		State state = new State(1, Stage.ASSESSING, request.approverId(), null, null, null);
		this.repository.start(ctx.workspaceId(), id, state);
		this.repository.addEvent(ctx, id, event(state, request, actor, null, null, null));
		return detail(ctx.workspaceId(), id, state);
	}

	private State transition(long ws, long id, State state, List<Quote> quotes, Cost cost, Change request) {
		Action action = request.action();
		Stage stage = state.stage();
		Integer selected = state.selectedQuote();
		Integer approved = state.approvedQuote();
		Instant appointment = state.appointmentAt();
		if (financial(action)) {
			validateReview(stage, quote(quotes, approved), cost, request);
			return state.next(stage, selected, approved, appointment);
		}
		if (action == Action.REOPEN || action == Action.WARRANTY_REOPEN) {
			require(stage == Stage.ACCEPTED, "Chỉ mở lại hồ sơ đã nghiệm thu.");
			return state.next(Stage.REWORK, null, approved, null);
		}
		require(stage != Stage.ACCEPTED && stage != Stage.CANCELLED, "Hồ sơ thuê ngoài đã kết thúc.");
		return switch (action) {
			case ADD_QUOTE -> {
				if (request.quote() == null) throw new BadRequestException("Nhập nội dung báo giá.");
				this.repository.addQuote(ws, id, nextRevision(quotes), request.quote());
				yield state.next(stage, selected, approved, appointment);
			}
			case SELECT_QUOTE -> {
				Quote proposal = requireQuote(quotes, request.quoteRevision());
				require(!Objects.equals(approved, proposal.revision()), "Báo giá này đang có hiệu lực.");
				valid(proposal);
				yield state.next(stage, proposal.revision(), approved, appointment);
			}
			case APPROVE, DECLINE -> {
				if (action == Action.APPROVE && stage == Stage.VERIFYING) {
					require(!this.repository.awaitingEmergencyInspection(ws, id),
							"Ca khẩn đã sửa cần ghi kết quả thực tế và đi qua đối soát ngoại lệ.");
				}
				yield decide(state, quotes, request);
			}
			case BOOK -> {
				require(stage == Stage.APPROVED || stage == Stage.BOOKED || stage == Stage.REWORK,
						"Cần có báo giá đã duyệt trước khi đặt hoặc đổi lịch.");
				Quote effective = requireQuote(quotes, approved);
				require(Objects.equals(request.quoteRevision(), approved), "Lịch hẹn phải gắn với báo giá đang có hiệu lực.");
				if (appointment == null && stage == Stage.APPROVED) valid(effective);
				if (request.appointmentAt() == null) throw new BadRequestException("Nhập giờ hẹn với nhà cung cấp.");
				yield state.next(Stage.BOOKED, selected, approved, request.appointmentAt());
			}
			case CLEAR_BOOKING -> {
				require(stage == Stage.BOOKED, "Hồ sơ phải có lịch đã đặt.");
				yield state.next(Stage.APPROVED, selected, approved, null);
			}
			case PROGRESS -> state.next(stage, selected, approved, appointment);
			case FINISHED -> {
				require(stage == Stage.BOOKED, "Cần có lịch đã đặt trước khi báo hoàn tất.");
				yield state.next(Stage.VERIFYING, selected, approved, appointment);
			}
			case EMERGENCY_FINISHED -> {
				require(stage != Stage.VERIFYING, "Việc sửa đang chờ kiểm tra.");
				yield state.next(Stage.VERIFYING, selected, approved, appointment);
			}
			case INSPECT_PASS, INSPECT_FAIL -> {
				require(stage == Stage.VERIFYING, "Cần ghi nhận nhà cung cấp báo xong trước khi kiểm tra.");
				if (action == Action.INSPECT_PASS) require(selected == null, "Xử lý báo giá phát sinh đang chờ duyệt trước khi nghiệm thu.");
				yield state.next(action == Action.INSPECT_PASS ? Stage.ACCEPTED : Stage.REWORK, selected, approved, appointment);
			}
			case CANCEL -> state.next(Stage.CANCELLED, null, approved, null);
			default -> throw new IllegalStateException("Unexpected repair action " + action);
		};
	}

	private void requireWarrantyAccess(long ws, long workId, Action action) {
		require(action != Action.WARRANTY_REOPEN, "Mở lại việc tại hồ sơ bảo hành.");
		this.warranties.forHandlingWork(ws, workId, true).ifPresent(incident -> {
			boolean quoteAction = action == Action.ADD_QUOTE || action == Action.SELECT_QUOTE
					|| action == Action.APPROVE || action == Action.DECLINE;
			boolean canQuote = incident.stage() == RepairWarranty.Stage.WAITING_VENDOR || incident.stage() == RepairWarranty.Stage.REPAIRING;
			require(financial(action) || (quoteAction && canQuote && Objects.equals(incident.spendWorkId(), workId)),
					"Thực hiện bước này từ hồ sơ bảo hành.");
		});
		if (action == Action.REOPEN) require(this.warranties.related(ws, workId).stream().noneMatch(RepairWarranty.Case::open),
				"Ca bảo hành đang mở. Ghi phân loại để mở lại việc gốc.");
	}

	void completeWarrantyCorrection(WorkspaceContext ctx, long workId, long actorId, String note) {
		long ws = ctx.workspaceId();
		State state = this.repository.find(ws, workId).orElseThrow();
		require(state.stage() == Stage.REWORK, "Việc sửa cũ chưa được mở lại để xử lý bảo hành.");
		State next = state.next(Stage.ACCEPTED, null, state.approvedQuote(), null);
		this.repository.save(ws, workId, next);
		this.repository.addEvent(ctx, workId, event(next,
				new Change(state.version(), Action.INSPECT_PASS, actorId, note, null, null, null, null, null, null),
				this.people.get(ws, actorId).fullName(), state.approvedQuote(), null, null));
	}

	private State decide(State state, List<Quote> quotes, Change request) {
		require(state.approverId() == request.actorId(), "Quyết định phải ghi nhận đúng người được giao duyệt chi.");
		require(state.selectedQuote() != null && state.selectedQuote().equals(request.quoteRevision()),
				"Quyết định phải áp dụng cho đúng báo giá đã chọn.");
		if (request.action() == Action.DECLINE) return state.next(state.stage(), null, state.approvedQuote(), state.appointmentAt());
		Quote proposed = requireQuote(quotes, state.selectedQuote());
		valid(proposed);
		Quote previous = quote(quotes, state.approvedQuote());
		if (previous == null || !previous.vendor().equalsIgnoreCase(proposed.vendor())) {
			return state.next(Stage.APPROVED, null, proposed.revision(), null);
		}
		Stage stage = state.stage() == Stage.VERIFYING && state.appointmentAt() != null ? Stage.BOOKED : state.stage();
		return state.next(stage, null, proposed.revision(), state.appointmentAt());
	}

	private void validateReview(Stage stage, Quote approved, Cost cost, Change request) {
		if (request.action() == Action.FOLLOW_UP_COST) {
			if (request.reviewOn() == null || request.reviewOn().isBefore(this.calendar.today())) {
				throw new BadRequestException("Chọn hạn theo dõi từ hôm nay.");
			}
			return;
		}
		require(stage == Stage.ACCEPTED || stage == Stage.CANCELLED, "Cần có kết quả sửa chữa trước khi chốt đối soát.");
		require(cost != null && cost.actual() != null, "Ghi số tiền thực tế trong phần Chi phí xử lý trước.");
		boolean withinApproval = approved != null && cost.actual() <= approved.amount();
		if (request.action() == Action.COST_EXCEPTION) {
			require(!withinApproval, "Chỉ chốt ngoại lệ khi chưa có mức duyệt hoặc thực chi vượt mức duyệt.");
		}
		else {
			require(withinApproval, "Khoản vượt mức duyệt hoặc chưa có mức duyệt cần được xử lý ngoại lệ.");
			if (Text.trimToNull(request.receipt()) == null) throw new BadRequestException("Nhập căn cứ chứng từ đã kiểm tra.");
		}
	}

	private View detail(long ws, long id, State state) {
		List<Quote> quotes = this.repository.quotes(ws, id);
		List<Event> events = this.repository.events(ws, id);
		Cost cost = this.costs.find(ws, id).orElse(null);
		Quote effective = quote(quotes, state.approvedQuote());
		Event last = events.stream().filter(event -> financial(event.action())).findFirst().orElse(null);
		Long approved = effective == null ? null : effective.amount();
		Long actual = cost == null ? null : cost.actual();
		Long difference = approved == null || actual == null ? null : actual - approved;
		boolean current = matches(cost, state.approvedQuote(), last)
				&& events.stream().noneMatch(event -> event.action() == Action.REOPEN && event.sequence() > last.sequence());
		String reference = cost == null ? null : cost.reference();
		Review review = new Review(RepairCostReviewStatus.assess(actual, approved, reference, current ? last.action().name() : null),
				approved, actual, difference, reference, last);
		String approverName = this.people.names(ws, List.of(state.approverId())).get(state.approverId());
		return new View(new Detail(state.version(), state.stage(), state.approverId(), approverName, state.selectedQuote(),
				state.approvedQuote(), state.appointmentAt(), quotes, events, review));
	}

	private static boolean matches(Cost cost, Integer revision, Event last) {
		return last != null && Objects.equals(revision, last.quoteRevision())
				&& Objects.equals(cost == null ? null : cost.version(), last.costVersion())
				&& Objects.equals(cost == null ? null : cost.actual(), last.actual())
				&& Objects.equals(cost == null ? null : cost.spentOn(), last.spentOn());
	}

	private Event event(State state, Change request, String actor, Integer revision, Instant appointment, Cost cost) {
		return new Event(state.version(), request.action(), request.actorId(), actor, 0, this.clock.instant(),
				request.note().strip(), revision, appointment, financial(request.action()) ? request.reviewOn() : null,
				cost == null ? null : cost.version(), cost == null ? null : cost.actual(), cost == null ? null : cost.spentOn(),
				financial(request.action()) ? Text.trimToNull(request.receipt()) : null);
	}

	private void valid(Quote quote) {
		require(!quote.validThrough().isBefore(this.calendar.today()), "Báo giá đã hết hiệu lực. Chọn một báo giá mới.");
	}

	private static Quote requireQuote(List<Quote> quotes, Integer revision) {
		Quote quote = quote(quotes, revision);
		if (quote == null) throw new BadRequestException("Chọn phiên bản báo giá trong hồ sơ này.");
		return quote;
	}

	private static Quote quote(List<Quote> quotes, Integer revision) {
		return revision == null ? null : quotes.stream().filter(value -> value.revision() == revision).findFirst().orElse(null);
	}

	private static int nextRevision(List<Quote> quotes) {
		return quotes.isEmpty() ? 1 : quotes.getFirst().revision() + 1;
	}

	private static boolean financial(Action action) {
		return action == Action.FOLLOW_UP_COST || action == Action.RECONCILE || action == Action.COST_EXCEPTION;
	}

	private static void require(boolean condition, String message) {
		if (!condition) throw new ConflictException(message);
	}
}
