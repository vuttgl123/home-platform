package com.home_platform.registry.work;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.id.IdGenerator;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.roomops.ResidentReportService;
import com.home_platform.registry.support.BusinessDate;
import com.home_platform.registry.support.Text;
import com.home_platform.registry.work.RepairWarranty.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
class RepairWarrantyService {
	private final RepairWarrantyRepository repository;
	private final OutsourcedRepairRepository repairs;
	private final OutsourcedRepairService outsourcing;
	private final WorkService work;
	private final ResidentReportService reports;
	private final PersonService people;
	private final PlaceService places;
	private final IdGenerator ids;
	private final BusinessDate calendar;
	private final Clock clock;

	RepairWarrantyService(RepairWarrantyRepository repository, OutsourcedRepairRepository repairs,
			OutsourcedRepairService outsourcing, WorkService work, ResidentReportService reports, PersonService people,
			PlaceService places, IdGenerator ids, BusinessDate calendar, Clock clock) {
		this.repository = repository;
		this.repairs = repairs;
		this.outsourcing = outsourcing;
		this.work = work;
		this.reports = reports;
		this.people = people;
		this.places = places;
		this.ids = ids;
		this.calendar = calendar;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	View get(long ws, long id) {
		this.work.costSubject(ws, id);
		return view(ws, id);
	}

	@Transactional(readOnly = true)
	List<Source> sources(long ws, long place) {
		this.places.get(ws, place);
		return this.repository.sources(ws, place);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	View saveTerms(WorkspaceContext ctx, long id, TermsInput request) {
		long ws = ctx.workspaceId();
		this.work.lockCostSubject(ws, id);
		OutsourcedRepair.Event inspection = requireInspection(ws, id, request.inspectionSequence());
		List<Terms> terms = this.repository.terms(ws, id);
		int version = terms.isEmpty() ? 0 : terms.getFirst().revision();
		if (version != request.version()) throw ConflictException.versionConflict("Điều khoản bảo hành", id);
		String vendor = Text.trimToNull(request.vendor());
		String contact = Text.trimToNull(request.contact());
		String scope = Text.trimToNull(request.scope());
		if (request.status() == TermsStatus.CONFIRMED && (vendor == null || contact == null || scope == null
				|| request.startsOn() == null || request.endsOn() == null || request.deadlineBasis() == null)) {
			throw new BadRequestException("Nhập nhà cung cấp, cách liên hệ, phạm vi, khoảng ngày và mốc xét hạn bảo hành.");
		}
		if (request.startsOn() != null && request.endsOn() != null && request.endsOn().isBefore(request.startsOn())) {
			throw new BadRequestException("Ngày cuối bảo hành phải từ ngày bắt đầu.");
		}
		this.repository.addTerms(ws, id, new Terms(version + 1, inspection.sequence(), request.status(), vendor, contact,
				scope, request.startsOn(), request.endsOn(), request.deadlineBasis(), request.reference().strip(), request.actorId(),
				this.people.get(ws, request.actorId()).fullName(), ctx.userId(), this.clock.instant()));
		return view(ws, id);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	View intake(WorkspaceContext ctx, long id, Intake request) {
		long ws = ctx.workspaceId();
		long place = placeOf(this.work.costSubject(ws, id));
		lockReport(ws, request.reportId(), place);
		require(placeOf(this.work.lockCostSubject(ws, id)) == place, "Địa điểm việc gốc đã thay đổi.");
		this.places.getForUpdate(ws, place);
		OutsourcedRepair.Event inspection = requireInspection(ws, id, request.inspectionSequence());
		Instant now = this.clock.instant();
		if (request.detectedAt().isAfter(now)) throw new BadRequestException("Giờ phát hiện phải từ hiện tại về trước.");
		requireFuture(request.reviewAt(), now);
		this.people.get(ws, request.reporterId());
		this.people.get(ws, request.ownerId());
		String actor = this.people.get(ws, request.actorId()).fullName();
		String fault = request.fault().strip().replaceAll("\\s+", " ");
		require(!this.repository.hasActiveFault(ws, id, fault), "Vị trí này đã có ca đang xử lý. Bổ sung phản ánh vào ca hiện có.");
		Integer revision = this.repository.terms(ws, id).stream().filter(term -> term.inspectionSequence() <= inspection.sequence())
			.findFirst().map(Terms::revision).orElse(null);
		Case incident = new Case(this.ids.nextId(), id, inspection.sequence(), revision, place, null, null, 1,
				Stage.VERIFYING, null, null, fault, request.reporterId(), request.ownerId(), request.detectedAt(), request.reviewAt(),
				null, null, null, request.blocksHandover());
		this.repository.add(ws, incident);
		if (request.reportId() != null) this.repository.linkReport(ws, incident.id(), request.reportId());
		this.repository.addEvent(ctx, incident, Action.INTAKE, request.actorId(), actor, request.note().strip(), request.reportId(), null, now);
		return view(ws, id);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	View change(WorkspaceContext ctx, long id, long caseId, Change request) {
		long ws = ctx.workspaceId();
		Case beforeLock = requireCase(ws, id, caseId);
		if (request.action() == Action.ADD_REPORT) {
			if (request.reportId() == null) throw new BadRequestException("Chọn phản ánh cần liên kết.");
			lockReport(ws, request.reportId(), beforeLock.placeId());
		}
		WorkView original = this.work.lockCostSubject(ws, id);
		Case current = requireCase(ws, id, caseId);
		if (request.version() != current.version()) throw ConflictException.versionConflict("Ca bảo hành", caseId);
		require(current.open() || request.action() == Action.REVIEW_ORIGINAL_COST,
				"Ca đã kết thúc. Ghi một ca tái phát mới khi có sự việc mới.");
		String actor = this.people.get(ws, request.actorId()).fullName();
		Instant now = this.clock.instant();
		Case next = transition(ctx, original, current, request, now);
		this.repository.save(ws, next);
		this.repository.addEvent(ctx, next, request.action(), request.actorId(), actor, request.note().strip(),
				request.action() == Action.ADD_REPORT ? request.reportId() : null,
				request.action() == Action.CONTACT ? request.notifiedAt() : null, now);
		return view(ws, id);
	}

	private Case transition(WorkspaceContext ctx, WorkView original, Case row, Change request, Instant now) {
		Stage stage = row.stage();
		return switch (request.action()) {
			case CLASSIFY -> classify(ctx, original, row, request);
			case ADD_REPORT -> {
				this.repository.linkReport(ctx.workspaceId(), row.id(), request.reportId());
				yield next(row, stage);
			}
			case CONTACT -> {
				Instant at = request.notifiedAt();
				if (at == null || at.isAfter(now) || at.isBefore(row.detectedAt())) {
					throw new BadRequestException("Ghi giờ báo nhà cung cấp từ lúc phát hiện đến hiện tại.");
				}
				Instant first = row.notifiedAt() == null || at.isBefore(row.notifiedAt()) ? at : row.notifiedAt();
				yield row.next(stage, row.classification(), row.coverage(), row.workId(), row.spendWorkId(), row.ownerId(),
						review(row, request, now), first, row.appointmentAt(), row.bookedQuote());
			}
			case UPDATE -> {
				long owner = request.ownerId() == null ? row.ownerId() : this.people.get(ctx.workspaceId(), request.ownerId()).id();
				yield row.next(stage, row.classification(), row.coverage(), row.workId(), row.spendWorkId(), owner,
						review(row, request, now), row.notifiedAt(), row.appointmentAt(), row.bookedQuote());
			}
			case DECIDE -> {
				require(stage == Stage.WAITING_VENDOR, "Phân loại ca và ghi nhận phạm vi trước khi hẹn xử lý.");
				if (request.coverage() == null) throw new BadRequestException("Chọn kết quả xử lý bảo hành.");
				require(request.coverage() != Coverage.FULL || row.spendWorkId() == null,
						"Ca đã có hồ sơ duyệt chi. Xử lý khoản phát sinh trước khi đổi phương án.");
				yield row.next(stage, row.classification(), request.coverage(), row.workId(), row.spendWorkId(), row.ownerId(),
						review(row, request, now), row.notifiedAt(), null, null);
			}
			case PLAN_SPEND -> planSpend(ctx, original, row, request);
			case BOOK -> book(ctx, row, request);
			case FINISHED, EMERGENCY_FINISHED -> finished(ctx, row, request);
			case INSPECT_FAIL -> {
				require(stage == Stage.INSPECTING, "Ghi nhận đã sửa xong trước khi kiểm tra.");
				if (row.spendWorkId() != null) repair(ctx, row.spendWorkId(), OutsourcedRepair.Action.INSPECT_FAIL, request, null);
				yield row.next(Stage.WAITING_VENDOR, row.classification(), row.coverage(), row.workId(), row.spendWorkId(),
						row.ownerId(), review(row, request, now), row.notifiedAt(), null, null);
			}
			case INSPECT_PASS -> {
				require(stage == Stage.INSPECTING, "Ghi nhận đã sửa xong trước khi nghiệm thu.");
				complete(ctx, row, request);
				yield next(row, Stage.CLOSED);
			}
			case DISMISS -> {
				require(stage == Stage.VERIFYING, "Chỉ đóng do báo nhầm hoặc trùng khi chưa giao việc xử lý.");
				yield next(row, Stage.DISMISSED);
			}
			case REVIEW_ORIGINAL_COST -> {
				if (request.dueOn() == null) throw new BadRequestException("Nhập hạn rà lại khoản chi gốc.");
				this.outsourcing.warrantyAction(ctx, row.sourceWorkId(), OutsourcedRepair.Action.FOLLOW_UP_COST,
						request.actorId(), request.note(), null, null, null, request.dueOn());
				yield next(row, stage);
			}
			case INTAKE -> throw new BadRequestException("Dùng thao tác tiếp nhận để lập ca mới.");
		};
	}

	private Case classify(WorkspaceContext ctx, WorkView original, Case row, Change request) {
		require(row.stage() == Stage.VERIFYING, "Ca đã được phân loại.");
		if (request.classification() == null) throw new BadRequestException("Chọn lỗi cũ chưa hết hoặc một đợt phát sinh mới.");
		long workId;
		if (request.classification() == Classification.ORIGINAL_FAULT) {
			require(!original.work().status().active(), "Việc gốc đang có ca xử lý. Bổ sung thông tin vào ca đang mở.");
			repair(ctx, row.sourceWorkId(), OutsourcedRepair.Action.WARRANTY_REOPEN, request, null);
			workId = row.sourceWorkId();
		}
		else {
			workId = newWork(ctx, original, row, request, "Tái phát · ");
		}
		return row.next(Stage.WAITING_VENDOR, request.classification(), null, workId, null, row.ownerId(),
				row.reviewAt(), row.notifiedAt(), null, null);
	}

	private Case planSpend(WorkspaceContext ctx, WorkView original, Case row, Change request) {
		require(row.stage() == Stage.WAITING_VENDOR && row.coverage() != Coverage.FULL && row.spendWorkId() == null,
				"Chỉ mở duyệt chi khi ca đang chờ xử lý và có phần đơn vị phải chịu.");
		long spend = row.classification() == Classification.NEW_OCCURRENCE ? row.workId()
				: newWork(ctx, original, row, request, "Chi phát sinh bảo hành · ");
		long approver = this.repairs.find(ctx.workspaceId(), row.sourceWorkId()).orElseThrow().approverId();
		repair(ctx, spend, OutsourcedRepair.Action.START, request, approver);
		return row.next(row.stage(), row.classification(), row.coverage(), row.workId(), spend, row.ownerId(), row.reviewAt(),
				row.notifiedAt(), null, null);
	}

	private long newWork(WorkspaceContext ctx, WorkView original, Case row, Change request, String prefix) {
		require(Objects.equals(original.placeId(), row.placeId()), "Địa điểm của lần sửa gốc đã thay đổi.");
		if (request.dueOn() == null || Text.trimToNull(request.expectedResult()) == null) {
			throw new BadRequestException("Nhập hạn xử lý và kết quả cần kiểm tra.");
		}
		return this.work.create(ctx, new WorkRequests.CreateWork(prefix + row.fault(), original.work().subjectType(),
				original.work().subjectId(), request.expectedResult().strip(), request.actorId(), row.ownerId(), request.dueOn(),
				null, null)).work().id();
	}

	private Case book(WorkspaceContext ctx, Case row, Change request) {
		require((row.stage() == Stage.WAITING_VENDOR || row.stage() == Stage.REPAIRING) && row.coverage() != null,
				"Cần có kết quả xác minh bảo hành trước khi hẹn xử lý.");
		if (request.appointmentAt() == null || request.appointmentAt().isBefore(row.detectedAt())) {
			throw new BadRequestException("Nhập giờ hẹn từ lúc phát hiện sự cố.");
		}
		if (row.spendWorkId() != null) repair(ctx, row.spendWorkId(), OutsourcedRepair.Action.BOOK, request, null);
		return row.next(Stage.REPAIRING, row.classification(), row.coverage(), row.workId(), row.spendWorkId(), row.ownerId(),
				row.reviewAt(), row.notifiedAt(), request.appointmentAt(), row.spendWorkId() == null ? null : request.quoteRevision());
	}

	private Case finished(WorkspaceContext ctx, Case row, Change request) {
		boolean emergency = request.action() == Action.EMERGENCY_FINISHED;
		require(row.stage() == Stage.REPAIRING || (emergency && row.stage() == Stage.WAITING_VENDOR),
				"Chọn lịch đã giao sửa hoặc ghi nhận ca khẩn đã xử lý.");
		if (row.spendWorkId() != null) {
			if (!emergency) {
				var spend = this.repairs.find(ctx.workspaceId(), row.spendWorkId()).orElseThrow();
				require(Objects.equals(spend.approvedQuote(), row.bookedQuote()), "Xác nhận lại lịch theo mức duyệt mới.");
			}
			repair(ctx, row.spendWorkId(), emergency ? OutsourcedRepair.Action.EMERGENCY_FINISHED : OutsourcedRepair.Action.FINISHED,
					request, null);
		}
		return next(row, Stage.INSPECTING);
	}

	private void complete(WorkspaceContext ctx, Case row, Change request) {
		if (row.spendWorkId() != null) repair(ctx, row.spendWorkId(), OutsourcedRepair.Action.INSPECT_PASS, request, null);
		if (row.classification() == Classification.ORIGINAL_FAULT) {
			this.outsourcing.completeWarrantyCorrection(ctx, row.workId(), request.actorId(), request.note());
		}
		if (!Objects.equals(row.spendWorkId(), row.workId())) {
			this.work.warrantyResult(ctx, row.workId(), WorkAction.COMPLETE, request.actorId(), request.note());
		}
	}

	private void repair(WorkspaceContext ctx, long workId, OutsourcedRepair.Action action, Change request, Long approver) {
		this.outsourcing.warrantyAction(ctx, workId, action, request.actorId(), request.note(), approver, request.quoteRevision(),
				request.appointmentAt(), null);
	}

	private View view(long ws, long id) {
		var inspection = inspection(ws, id);
		var quote = inspection == null ? null : this.repairs.quotes(ws, id).stream()
			.filter(value -> Objects.equals(value.revision(), inspection.quoteRevision())).findFirst().orElse(null);
		var cases = this.repository.related(ws, id).stream().map(incident -> {
			Terms terms = this.repository.terms(ws, incident.sourceWorkId(), incident.termsRevision()).orElse(null);
			var peopleNames = this.people.names(ws, List.of(incident.ownerId(), incident.reporterId()));
			return new CaseDetail(incident, terms, eligibility(incident, terms), peopleNames.get(incident.ownerId()),
					peopleNames.get(incident.reporterId()), this.repository.reports(ws, incident.id()), this.repository.events(ws, incident.id()));
		}).toList();
		return new View(inspection == null ? null : inspection.sequence(), quote == null ? null : quote.vendor(),
				quote == null ? null : quote.contact(), this.repository.terms(ws, id), cases);
	}

	private Eligibility eligibility(Case incident, Terms terms) {
		if (terms == null || terms.status() == TermsStatus.UNCONFIRMED) return Eligibility.NEEDS_EVIDENCE;
		if (terms.status() == TermsStatus.NONE) return Eligibility.NO_WARRANTY;
		Instant basis = terms.deadlineBasis() == DeadlineBasis.DETECTED ? incident.detectedAt() : incident.notifiedAt();
		if (basis == null) return Eligibility.NEEDS_EVIDENCE;
		LocalDate day = basis.atZone(this.calendar.zone()).toLocalDate();
		return day.isBefore(terms.startsOn()) || day.isAfter(terms.endsOn()) ? Eligibility.OUTSIDE_PERIOD : Eligibility.IN_PERIOD;
	}

	private OutsourcedRepair.Event inspection(long ws, long id) {
		return this.repairs.events(ws, id).stream().filter(event -> event.action() == OutsourcedRepair.Action.INSPECT_PASS)
			.findFirst().orElse(null);
	}

	private OutsourcedRepair.Event requireInspection(long ws, long id, int sequence) {
		OutsourcedRepair.Event inspection = inspection(ws, id);
		require(inspection != null && inspection.sequence() == sequence, "Kiểm tra lại lần nghiệm thu gần nhất của việc sửa.");
		return inspection;
	}

	private Case requireCase(long ws, long source, long id) {
		return this.repository.find(ws, id).filter(row -> row.sourceWorkId() == source)
			.orElseThrow(() -> NotFoundException.of("Warranty recurrence", id));
	}

	private static Case next(Case row, Stage stage) {
		return row.next(stage, row.classification(), row.coverage(), row.workId(), row.spendWorkId(), row.ownerId(),
				row.reviewAt(), row.notifiedAt(), row.appointmentAt(), row.bookedQuote());
	}

	private void lockReport(long ws, Long id, long place) {
		if (id != null) this.reports.lockWarrantyReport(ws, id, place);
	}

	private static long placeOf(WorkView work) {
		if (work.placeId() == null) throw new BadRequestException("Việc sửa cần gắn với một phòng hoặc tài sản có địa điểm.");
		return work.placeId();
	}

	private static Instant review(Case row, Change request, Instant now) {
		if (request.reviewAt() == null) return row.reviewAt();
		requireFuture(request.reviewAt(), now);
		return request.reviewAt();
	}

	private static void requireFuture(Instant at, Instant now) {
		if (!at.isAfter(now)) throw new BadRequestException("Chọn mốc cập nhật ở phía trước.");
	}

	private static void require(boolean condition, String detail) {
		if (!condition) throw new ConflictException(detail);
	}
}
