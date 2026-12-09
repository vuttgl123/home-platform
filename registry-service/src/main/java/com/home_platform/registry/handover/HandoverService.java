package com.home_platform.registry.handover;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.capacity.CapacityCheckResponse;
import com.home_platform.registry.item.Item;
import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.occupancy.Occupancy;
import com.home_platform.registry.occupancy.OccupancyService;
import com.home_platform.registry.occupancy.OccupancyStage;
import com.home_platform.registry.occupancy.StayService;
import com.home_platform.registry.person.PersonService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Biên bản nhận, trả chỗ (spec Đợt 13, H8, H9): nhận và trả chỗ xác nhận biên bản cùng lúc; nháp lưu
 * riêng, không đổi lượt.
 */
@Service
public class HandoverService {

	private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

	private final HandoverRepository handovers;

	private final HandoverLineRepository lines;

	private final StayService stays;

	private final OccupancyService occupancies;

	private final ItemService items;

	private final PersonService people;

	private final HandoverMapper mapper;

	private final Clock clock;

	HandoverService(HandoverRepository handovers, HandoverLineRepository lines, StayService stays,
			OccupancyService occupancies, ItemService items, PersonService people, HandoverMapper mapper,
			Clock clock) {
		this.handovers = handovers;
		this.lines = lines;
		this.stays = stays;
		this.occupancies = occupancies;
		this.items = items;
		this.people = people;
		this.mapper = mapper;
		this.clock = clock;
	}

	/**
	 * Nhận chỗ: lượt chờ nhận thành đã nhận, biên bản nhận được xác nhận, nháp nhận (nếu có) bị bỏ.
	 * @throws ConflictException theo {@link StayService#requireCheckIn}
	 */
	@Transactional
	public Occupancy checkIn(WorkspaceContext ctx, long id, CheckInRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy stay = this.stays.lock(workspaceId, id, request.version());
		CapacityCheckResponse room = this.stays.requireCheckIn(workspaceId, stay, request.handedOn(),
				request.overCapacityReason());
		Handover header = Handover.of(stay.id(), stay.placeId(), HandoverKind.CHECK_IN, HandoverStatus.CONFIRMED)
			.withHandedOn(request.handedOn())
			.withStaffId(staff(workspaceId, request.staffId()))
			.withCounterpart(counterpart(workspaceId, stay, request.counterpart()))
			.withNote(request.note());
		Handover saved = confirm(ctx, header, request.lines(), Map.of());
		discardDraft(ctx, stay.id(), HandoverKind.CHECK_IN);
		return this.stays.markCheckedIn(ctx, stay, request.handedOn(), saved.id(), room,
				request.overCapacityReason());
	}

	/**
	 * Trả chỗ: lượt thành đã trả, biên bản trả được xác nhận với mọi mục của biên bản nhận, chênh lệch
	 * mở theo dõi, nháp trả (nếu có) bị bỏ.
	 * @throws BadRequestException nếu thiếu hay lặp mục của biên bản nhận, hoặc ngày không hợp lệ
	 */
	@Transactional
	public Occupancy checkOut(WorkspaceContext ctx, long id, CheckOutRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy stay = this.stays.lock(workspaceId, id, request.version());
		this.stays.requireCheckOut(workspaceId, stay, request.lastDay(), request.handedOn());
		Map<Long, HandoverLine> baseline = baseline(workspaceId, stay.id());
		requireAccounted(request.lines(), baseline);
		Handover header = Handover.of(stay.id(), stay.placeId(), HandoverKind.CHECK_OUT, HandoverStatus.CONFIRMED)
			.withHandedOn(request.handedOn())
			.withHandedTime(time(request.handedTime()))
			.withLastDay(request.lastDay())
			.withStaffId(staff(workspaceId, request.staffId()))
			.withCounterpart(counterpart(workspaceId, stay, request.counterpart()))
			.withNote(request.note())
			.withDissent(request.dissent())
			.withNoBaseline(this.handovers
				.find(workspaceId, stay.id(), HandoverKind.CHECK_IN, HandoverStatus.CONFIRMED)
				.isEmpty());
		Handover saved = confirm(ctx, header, request.lines(), baseline);
		discardDraft(ctx, stay.id(), HandoverKind.CHECK_OUT);
		return this.stays.markCheckedOut(ctx, stay, request.lastDay(), saved.id());
	}

	/** Biên bản của một lượt: nhận trước trả, bản đã xác nhận trước nháp. */
	@Transactional(readOnly = true)
	public List<HandoverResponse> list(long workspaceId, long occupancyId) {
		this.occupancies.get(workspaceId, occupancyId);
		List<Handover> rows = this.handovers.ofStay(workspaceId, occupancyId);
		return this.mapper.toResponses(workspaceId, rows,
				this.lines.ofHandovers(workspaceId, rows.stream().map(Handover::id).toList()));
	}

	/**
	 * Lưu nháp biên bản: tạo mới khi {@code version} trống, ghi đè nháp đang có khi khớp {@code version}.
	 * Nháp nhận chỉ cho lượt chờ nhận, nháp trả chỉ cho lượt trả được (H8).
	 * @throws ConflictException {@code VERSION_CONFLICT} khi đã có nháp mà gửi tạo mới, hoặc nháp đã đổi
	 */
	@Transactional
	public HandoverResponse saveDraft(WorkspaceContext ctx, long occupancyId, HandoverKind kind,
			HandoverDraftRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy stay = this.stays.lock(workspaceId, occupancyId);
		boolean open = (kind == HandoverKind.CHECK_IN) ? stay.stage() == OccupancyStage.PLANNED
				: this.stays.canCheckOut(stay);
		if (!open) {
			throw new ConflictException("Occupancy " + occupancyId + " does not take a " + kind + " draft now");
		}
		Handover existing = this.handovers.find(workspaceId, occupancyId, kind, HandoverStatus.DRAFT).orElse(null);
		if ((existing == null) != (request.version() == null)
				|| (existing != null && existing.version() != request.version())) {
			throw ConflictException.versionConflict("Handover draft", (existing != null) ? existing.id() : 0);
		}
		Handover header = ((existing != null) ? existing
				: Handover.of(stay.id(), stay.placeId(), kind, HandoverStatus.DRAFT))
			.withHandedOn(request.handedOn())
			.withHandedTime(time(request.handedTime()))
			.withLastDay((kind == HandoverKind.CHECK_OUT) ? request.lastDay() : null)
			.withStaffId(staff(workspaceId, request.staffId()))
			.withCounterpart(request.counterpart())
			.withNote(request.note())
			.withDissent(request.dissent());
		Handover saved;
		if (existing == null) {
			saved = this.handovers.insert(ctx, header);
		}
		else {
			saved = this.handovers.update(ctx, header);
			this.lines.deleteOfDraft(workspaceId, saved.id());
		}
		Map<Long, HandoverLine> baseline = (kind == HandoverKind.CHECK_OUT) ? baseline(workspaceId, occupancyId)
				: Map.of();
		for (HandoverLine line : build(workspaceId, saved, request.lines(), baseline)) {
			this.lines.insert(ctx, line);
		}
		return this.mapper
			.toResponses(workspaceId, List.of(saved), this.lines.ofHandovers(workspaceId, List.of(saved.id())))
			.getFirst();
	}

	/**
	 * Bỏ nháp.
	 * @throws NotFoundException nếu lượt không có nháp loại này
	 */
	@Transactional
	public void discardDraft(WorkspaceContext ctx, long occupancyId, HandoverKind kind, int version) {
		Handover draft = this.handovers.find(ctx.workspaceId(), occupancyId, kind, HandoverStatus.DRAFT)
			.orElseThrow(() -> new NotFoundException("Occupancy " + occupancyId + " has no " + kind + " draft"));
		this.handovers.softDelete(ctx, draft.id(), version);
	}

	private void discardDraft(WorkspaceContext ctx, long occupancyId, HandoverKind kind) {
		this.handovers.find(ctx.workspaceId(), occupancyId, kind, HandoverStatus.DRAFT)
			.ifPresent(draft -> this.handovers.softDelete(ctx, draft.id(), draft.version()));
	}

	/** Lưu biên bản đã xác nhận cùng các mục; tên, mã món chụp lại lúc này. */
	private Handover confirm(WorkspaceContext ctx, Handover header, List<HandoverLineInput> inputs,
			Map<Long, HandoverLine> baseline) {
		Handover saved = this.handovers.insert(ctx,
				header.withConfirmedAt(Instant.now(this.clock).truncatedTo(ChronoUnit.MILLIS))
					.withConfirmedBy(ctx.userId()));
		for (HandoverLine line : build(ctx.workspaceId(), saved, inputs, baseline)) {
			this.lines.insert(ctx, line);
		}
		return saved;
	}

	/**
	 * Các mục của biên bản {@code handover} từ dữ liệu gửi lên. Mục của biên bản nhận lấy tên, món và số
	 * lượng gốc từ dòng gốc; món trong kho lấy tên, mã hiện tại. Chênh lệch chỉ mở theo dõi ở biên bản
	 * trả đã xác nhận (H10).
	 */
	private List<HandoverLine> build(long workspaceId, Handover handover, List<HandoverLineInput> inputs,
			Map<Long, HandoverLine> baseline) {
		boolean followUp = handover.kind() == HandoverKind.CHECK_OUT
				&& handover.status() == HandoverStatus.CONFIRMED;
		List<HandoverLine> built = new ArrayList<>();
		for (HandoverLineInput input : inputs) {
			HandoverLine line;
			if (input.baselineLineId() != null) {
				HandoverLine base = baseline.get(input.baselineLineId());
				if (base == null) {
					throw new BadRequestException(
							"Line " + input.baselineLineId() + " is not a line of the confirmed check-in record");
				}
				if (input.outcome() == LineOutcome.EXTRA) {
					throw new BadRequestException("EXTRA is only for lines added at check-out");
				}
				line = HandoverLine.of(handover.id(), built.size() + 1, base.label(),
						(input.qty() != null) ? input.qty() : base.qty(),
						(input.outcome() != null) ? input.outcome() : LineOutcome.OK)
					.withBaselineLineId(base.id())
					.withItemId(base.itemId())
					.withItemCode(base.itemCode())
					.withExpectedQty(base.qty());
			}
			else {
				LineOutcome outcome = (input.outcome() != null) ? input.outcome()
						: (handover.kind() == HandoverKind.CHECK_OUT && !baseline.isEmpty()) ? LineOutcome.EXTRA
								: LineOutcome.OK;
				if (input.itemId() != null) {
					Item item = this.items.get(workspaceId, input.itemId());
					line = HandoverLine.of(handover.id(), built.size() + 1, item.name(),
							(input.qty() != null) ? input.qty() : 1, outcome)
						.withItemId(item.id())
						.withItemCode(item.code());
				}
				else if (input.label() != null) {
					line = HandoverLine.of(handover.id(), built.size() + 1, input.label(),
							(input.qty() != null) ? input.qty() : 1, outcome);
				}
				else {
					throw new BadRequestException("Each line needs a check-in line, an item or a label");
				}
			}
			boolean opens = followUp && line.outcome().opensFollowUp();
			built.add(line.withConditionText(input.condition())
				.withNote(input.note())
				.withFollowStatus(opens ? FollowStatus.OPEN : null)
				.withAssigneeId(opens ? staff(workspaceId, input.assigneeId()) : null)
				.withDueOn(opens ? input.dueOn() : null));
		}
		return built;
	}

	/** Các mục của biên bản nhận đã xác nhận của lượt, theo {@code id}; rỗng khi chưa có. */
	private Map<Long, HandoverLine> baseline(long workspaceId, long occupancyId) {
		return this.handovers.find(workspaceId, occupancyId, HandoverKind.CHECK_IN, HandoverStatus.CONFIRMED)
			.map(checkIn -> this.lines.ofHandovers(workspaceId, List.of(checkIn.id()))
				.stream()
				.collect(Collectors.toMap(HandoverLine::id, Function.identity())))
			.orElse(Map.of());
	}

	/** Mỗi mục của biên bản nhận có mặt đúng một lần trong biên bản trả (H9). */
	private static void requireAccounted(List<HandoverLineInput> inputs, Map<Long, HandoverLine> baseline) {
		Set<Long> seen = new HashSet<>();
		for (HandoverLineInput input : inputs) {
			if (input.baselineLineId() != null && !seen.add(input.baselineLineId())) {
				throw new BadRequestException("Check-in line " + input.baselineLineId() + " appears twice");
			}
		}
		if (!seen.containsAll(baseline.keySet())) {
			throw new BadRequestException("every check-in line must be accounted for");
		}
	}

	/** Người phụ trách hay người xử lý phải là người chưa xoá. */
	private Long staff(long workspaceId, Long personId) {
		if (personId != null) {
			this.people.get(workspaceId, personId);
		}
		return personId;
	}

	private String counterpart(long workspaceId, Occupancy stay, String given) {
		return (given != null) ? given : this.people.get(workspaceId, stay.personId()).fullName();
	}

	private static String time(LocalTime value) {
		return (value != null) ? value.format(TIME) : null;
	}

}
