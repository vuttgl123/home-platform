package com.home_platform.registry.handover;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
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
import com.home_platform.registry.checklist.StayChecklistService;
import com.home_platform.registry.item.Item;
import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.occupancy.Occupancy;
import com.home_platform.registry.occupancy.OccupancyService;
import com.home_platform.registry.occupancy.OccupancyStage;
import com.home_platform.registry.occupancy.StayEvent;
import com.home_platform.registry.occupancy.StayEventKind;
import com.home_platform.registry.occupancy.StayService;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.prep.PlacePrepRequest;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Biên bản nhận, trả chỗ (spec Đợt 13, H8, H9): nhận và trả chỗ xác nhận biên bản cùng lúc; nháp lưu
 * riêng, không đổi lượt.
 */
@Service
public class HandoverService {

	/** Mã 409: địa điểm còn điều kiện "Cần chuẩn bị" mở (spec Đợt 13, H8). */
	public static final String PLACE_NOT_READY = "PLACE_NOT_READY";

	private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

	private final HandoverRepository handovers;

	private final HandoverLineRepository lines;

	private final HandoverRevisionRepository revisions;

	private final StayService stays;

	private final OccupancyService occupancies;

	private final ItemService items;

	private final PersonService people;

	private final HandoverMapper mapper;

	private final PlacePrepService preps;
	private final StayChecklistService checklist;

	private final BusinessDate businessDate;

	private final Clock clock;

	HandoverService(HandoverRepository handovers, HandoverLineRepository lines, StayService stays,
			OccupancyService occupancies, ItemService items, PersonService people, HandoverMapper mapper,
			PlacePrepService preps, BusinessDate businessDate, Clock clock, HandoverRevisionRepository revisions, StayChecklistService checklist) {
		this.handovers = handovers;
		this.lines = lines;
		this.revisions = revisions;
		this.stays = stays;
		this.occupancies = occupancies;
		this.items = items;
		this.people = people;
		this.mapper = mapper;
		this.preps = preps;
		this.checklist = checklist;
		this.businessDate = businessDate;
		this.clock = clock;
	}

	/**
	 * Nhận chỗ: lượt chờ nhận thành đã nhận, biên bản nhận được xác nhận, nháp nhận (nếu có) bị bỏ.
	 * @throws ConflictException theo {@link StayService#requireCheckIn}; {@value #PLACE_NOT_READY} khi
	 * địa điểm còn cần chuẩn bị
	 */
	@Transactional
	public Occupancy checkIn(WorkspaceContext ctx, long id, CheckInRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy stay = this.stays.lock(workspaceId, id, request.version());
		CapacityCheckResponse room = this.stays.requireCheckIn(workspaceId, stay, request.handedOn(),
				request.overCapacityReason());
		if (this.preps.hasOpen(workspaceId, stay.placeId())) {
			ConflictException ex = new ConflictException("Place " + stay.placeId() + " needs preparing first");
			ex.getBody().setProperty(ConflictException.CODE_PROPERTY, PLACE_NOT_READY);
			throw ex;
		}
		this.checklist.requirePass(workspaceId, stay);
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
	 * mở theo dõi, nháp trả (nếu có) bị bỏ, địa điểm thành cần chuẩn bị nếu có {@code prep}.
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
		if (request.prep() != null) {
			this.preps.create(ctx, stay.placeId(), new PlacePrepRequest(request.prep().reason(),
					request.prep().dueOn(), request.prep().assigneeId()));
		}
		return this.stays.markCheckedOut(ctx, stay, request.lastDay(), saved.id());
	}

	/**
	 * Đính chính biên bản đã xác nhận: sửa phần đầu và từng mục, thêm mục; nội dung trước đó vào nhật ký
	 * lượt (H9, H11). Kết quả đổi sang cần theo dõi thì mở theo dõi, đổi khỏi thì bỏ theo dõi đang mở.
	 * @throws ConflictException nếu biên bản là nháp, hoặc {@code version} đã khác
	 * @throws BadRequestException nếu mục không thuộc biên bản
	 */
	@Transactional
	public HandoverResponse correct(WorkspaceContext ctx, long id, HandoverCorrectionRequest request) {
		long workspaceId = ctx.workspaceId();
		Handover current = this.handovers.findByIdForUpdate(workspaceId, id)
			.orElseThrow(() -> NotFoundException.of("Handover", id));
		if (current.status() != HandoverStatus.CONFIRMED) {
			throw new ConflictException("Only a confirmed handover can be corrected; edit the draft instead");
		}
		List<HandoverLine> existing = this.lines.ofHandovers(workspaceId, List.of(id));
		Map<String, Object> before = snapshot(current, existing);
		this.revisions.archive(workspaceId, this.mapper.toResponses(workspaceId, List.of(current), existing).getFirst());
		Handover saved = this.handovers.update(ctx, current.withVersion(request.version())
			.withHandedOn((request.handedOn() != null) ? request.handedOn() : current.handedOn())
			.withHandedTime((request.handedTime() != null) ? time(request.handedTime()) : current.handedTime())
			.withStaffId((request.staffId() != null) ? staff(workspaceId, request.staffId()) : current.staffId())
			.withCounterpart((request.counterpart() != null) ? request.counterpart() : current.counterpart())
			.withNote((request.note() != null) ? request.note() : current.note())
			.withDissent((request.dissent() != null) ? request.dissent() : current.dissent()));
		Map<Long, HandoverLine> byId = existing.stream()
			.collect(Collectors.toMap(HandoverLine::id, Function.identity()));
		boolean followUp = current.kind() == HandoverKind.CHECK_OUT;
		List<HandoverLineInput> added = new ArrayList<>();
		for (LineCorrection change : request.lines()) {
			if (change.id() == null) {
				added.add(new HandoverLineInput(null, change.itemId(), change.label(), change.qty(),
						change.condition(), change.outcome(), change.note(), null, null));
				continue;
			}
			HandoverLine line = byId.get(change.id());
			if (line == null) {
				throw new BadRequestException("Line " + change.id() + " is not on handover " + id);
			}
			this.lines.update(ctx, refollow(corrected(workspaceId, line, change), followUp));
		}
		Map<Long, HandoverLine> baseline = followUp ? baseline(workspaceId, current.occupancyId()) : Map.of();
		int position = existing.stream().mapToInt(HandoverLine::position).max().orElse(0);
		for (HandoverLine line : build(workspaceId, saved, added, baseline)) {
			this.lines.insert(ctx, line.withPosition(++position));
		}
		this.stays.record(ctx, StayEvent.of(current.occupancyId(), StayEventKind.HANDOVER_CORRECTED, current.placeId())
			.withReason(request.reason())
			.withHandoverId(id)
			.withDetail(before));
		return this.mapper
			.toResponses(workspaceId, List.of(saved), this.lines.ofHandovers(workspaceId, List.of(id)))
			.getFirst();
	}

	@Transactional(readOnly = true)
	public HandoverResponse printVersion(long ws, long occupancy, long handoverId, int version) {
		Handover handover = this.handovers.findById(ws, handoverId)
			.filter(row -> row.occupancyId() == occupancy && row.status() == HandoverStatus.CONFIRMED)
			.orElseThrow(() -> NotFoundException.of("Confirmed handover", handoverId));
		if (handover.version() != version) {
			return this.revisions.find(ws, handoverId, version)
				.orElseThrow(() -> new NotFoundException("Handover print version was not archived"));
		}
		return this.mapper.toResponses(ws, List.of(handover), this.lines.ofHandovers(ws, List.of(handoverId))).getFirst();
	}

	/**
	 * Ghi người xử lý, hạn và ghi chú của một chênh lệch đang mở.
	 * @throws ConflictException nếu mục không có chênh lệch đang mở, hoặc {@code version} đã khác
	 */
	@Transactional
	public HandoverLineResponse followUp(WorkspaceContext ctx, long lineId, FollowUpRequest request) {
		HandoverLine line = openLine(ctx.workspaceId(), lineId);
		HandoverLine saved = this.lines.update(ctx, line.withVersion(request.version())
			.withAssigneeId(staff(ctx.workspaceId(), request.assigneeId()))
			.withDueOn(request.dueOn())
			.withFollowNote(request.note()));
		return this.mapper.toResponse(ctx.workspaceId(), saved);
	}

	/**
	 * Đóng một chênh lệch: đã xử lý. Kết quả của biên bản giữ nguyên.
	 * @throws ConflictException nếu mục không có chênh lệch đang mở, hoặc {@code version} đã khác
	 * @throws BadRequestException nếu ngày xử lý sau hôm nay
	 */
	@Transactional
	public HandoverLineResponse resolve(WorkspaceContext ctx, long lineId, ResolveRequest request) {
		HandoverLine line = openLine(ctx.workspaceId(), lineId);
		if (request.resolvedOn().isAfter(this.businessDate.today())) {
			throw new BadRequestException("resolvedOn must not be after today");
		}
		HandoverLine saved = this.lines.update(ctx, line.withVersion(request.version())
			.withFollowStatus(FollowStatus.RESOLVED)
			.withResolution(request.resolution())
			.withResolvedOn(request.resolvedOn())
			.withResolvedById(staff(ctx.workspaceId(), request.resolvedById()))
			.withResolvedAt(Instant.now(this.clock).truncatedTo(ChronoUnit.MILLIS)));
		return this.mapper.toResponse(ctx.workspaceId(), saved);
	}

	/** Khôi phục theo dõi sau khi đính chính kết quả xử lý. Biên bản và số lượng đã ghi vẫn giữ nguyên. */
	@Transactional
	public void reopenFollowUp(WorkspaceContext ctx, long lineId) {
		HandoverLine line = this.lines.findByIdForUpdate(ctx.workspaceId(), lineId)
			.orElseThrow(() -> NotFoundException.of("Handover line", lineId));
		if (line.followStatus() != FollowStatus.RESOLVED || !line.outcome().opensFollowUp()) {
			throw new ConflictException("This handover line does not have a resolved discrepancy");
		}
		this.lines.update(ctx, line.withFollowStatus(FollowStatus.OPEN).withResolution(null).withResolvedOn(null)
			.withResolvedAt(null).withResolvedById(null));
	}

	private HandoverLine openLine(long workspaceId, long lineId) {
		HandoverLine line = this.lines.findByIdForUpdate(workspaceId, lineId)
			.orElseThrow(() -> NotFoundException.of("Handover line", lineId));
		if (line.followStatus() != FollowStatus.OPEN) {
			throw new ConflictException("Handover line " + lineId + " has no open follow-up");
		}
		return line;
	}

	/** Mục sau khi áp một đính chính; món và tên chỉ đổi ở mục không thuộc biên bản nhận. */
	private HandoverLine corrected(long workspaceId, HandoverLine line, LineCorrection change) {
		HandoverLine changed = line;
		if (line.baselineLineId() == null && change.itemId() != null) {
			Item item = this.items.get(workspaceId, change.itemId());
			changed = changed.withItemId(item.id()).withLabel(item.name()).withItemCode(item.code());
		}
		else if (line.baselineLineId() == null && change.label() != null) {
			changed = changed.withItemId(null).withItemCode(null).withLabel(change.label());
		}
		if (change.outcome() == LineOutcome.EXTRA && line.baselineLineId() != null) {
			throw new BadRequestException("EXTRA is only for lines added at check-out");
		}
		return changed.withQty((change.qty() != null) ? change.qty() : line.qty())
			.withConditionText((change.condition() != null) ? change.condition() : line.conditionText())
			.withNote((change.note() != null) ? change.note() : line.note())
			.withOutcome((change.outcome() != null) ? change.outcome() : line.outcome());
	}

	/** Mở theo dõi khi kết quả cần theo dõi mà chưa mở; bỏ theo dõi đang mở khi không còn cần (H10). */
	private static HandoverLine refollow(HandoverLine line, boolean followUp) {
		boolean needs = followUp && line.outcome().opensFollowUp();
		if (needs && line.followStatus() == null) {
			return line.withFollowStatus(FollowStatus.OPEN);
		}
		if (!needs && line.followStatus() == FollowStatus.OPEN) {
			return line.withFollowStatus(null).withAssigneeId(null).withDueOn(null).withFollowNote(null);
		}
		return line;
	}

	/** Nội dung biên bản lúc này, để giữ lại trong nhật ký trước khi đính chính. */
	private static Map<String, Object> snapshot(Handover handover, List<HandoverLine> lines) {
		Map<String, Object> header = new LinkedHashMap<>();
		header.put("handedOn", text(handover.handedOn()));
		header.put("handedTime", handover.handedTime());
		header.put("lastDay", text(handover.lastDay()));
		header.put("staffId", handover.staffId());
		header.put("counterpart", handover.counterpart());
		header.put("note", handover.note());
		header.put("dissent", handover.dissent());
		List<Map<String, Object>> items = new ArrayList<>();
		for (HandoverLine line : lines) {
			Map<String, Object> item = new LinkedHashMap<>();
			item.put("id", line.id());
			item.put("position", line.position());
			item.put("itemId", line.itemId());
			item.put("label", line.label());
			item.put("itemCode", line.itemCode());
			item.put("expectedQty", line.expectedQty());
			item.put("qty", line.qty());
			item.put("condition", line.conditionText());
			item.put("outcome", line.outcome().name());
			item.put("note", line.note());
			item.put("followStatus", (line.followStatus() != null) ? line.followStatus().name() : null);
			items.add(item);
		}
		Map<String, Object> detail = new LinkedHashMap<>();
		detail.put("handover", header);
		detail.put("lines", items);
		return detail;
	}

	private static String text(Object value) {
		return (value != null) ? value.toString() : null;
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
	 * trả đã xác nhận (H10); nháp trả vẫn giữ người xử lý và hạn đã nhập.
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
			// Nháp trả cũng giữ người xử lý và hạn để soạn tiếp; chỉ bản đã xác nhận mới mở theo dõi.
			boolean followed = handover.kind() == HandoverKind.CHECK_OUT && line.outcome().opensFollowUp();
			built.add(line.withConditionText(input.condition())
				.withNote(input.note())
				.withFollowStatus((followUp && followed) ? FollowStatus.OPEN : null)
				.withAssigneeId(followed ? staff(workspaceId, input.assigneeId()) : null)
				.withDueOn(followed ? input.dueOn() : null));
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
