package com.home_platform.registry.occupancy;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.capacity.CapacityCheckResponse;
import com.home_platform.registry.capacity.CapacityService;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.roomops.RoomSuspensionService;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Quy trình của lượt cư trú có quản lý bàn giao (spec Đợt 13, H7, H8, H11): xếp chỗ, đổi kế hoạch,
 * hủy. Mỗi thao tác ghi một dòng nhật ký trong cùng transaction.
 */
@Service
public class StayService {

	private final OccupancyRepository repository;

	private final OccupancyService occupancies;

	private final StayEventRepository events;

	private final CapacityService capacity;

	private final PlaceService places;

	private final PersonService people;

	private final BusinessDate businessDate;

	private final Clock clock;
	private final RoomSuspensionService suspensions;

	StayService(OccupancyRepository repository, OccupancyService occupancies, StayEventRepository events,
			CapacityService capacity, PlaceService places, PersonService people, BusinessDate businessDate,
			Clock clock, RoomSuspensionService suspensions) {
		this.repository = repository;
		this.occupancies = occupancies;
		this.events = events;
		this.capacity = capacity;
		this.places = places;
		this.people = people;
		this.businessDate = businessDate;
		this.clock = clock;
		this.suspensions = suspensions;
	}

	/**
	 * Xếp chỗ: một lượt {@link OccupancyStage#PLANNED} theo lịch dự kiến.
	 * @throws com.home_platform.common.web.ConflictException nếu trùng lượt của cùng người ở cùng chỗ,
	 * hoặc theo {@link CapacityService#requireRoom}
	 */
	@Transactional
	public Occupancy plan(WorkspaceContext ctx, StayPlanRequest request) {
		return plan(ctx, request, null, null);
	}

	/**
	 * Xếp chỗ, ghi dòng nhật ký {@code PLANNED} kèm lý do {@code reason} và chỗ cũ {@code fromPlaceId}
	 * khi là chỗ chuyển tới.
	 */
	private Occupancy plan(WorkspaceContext ctx, StayPlanRequest request, String reason, Long fromPlaceId) {
		long workspaceId = ctx.workspaceId();
		OccupancyService.requireNotNewOwner(request.relation(), null);
		this.places.getForShare(workspaceId, request.placeId());
		this.people.getForUpdate(workspaceId, request.personId());
		if (request.previousId() != null
				&& this.occupancies.get(workspaceId, request.previousId()).personId() != request.personId()) {
			throw new BadRequestException("previousId must be a stay of the same person");
		}
		this.occupancies.requireValidRange(workspaceId, request.personId(), request.placeId(),
				request.plannedStartDate(), request.plannedEndDate(), 0);
		CapacityCheckResponse room = this.capacity.requireRoom(workspaceId, request.placeId(),
				request.plannedStartDate(), request.plannedEndDate(), null, request.overCapacityReason());
		Occupancy saved = this.repository.insert(ctx,
				Occupancy.planned(request.placeId(), request.personId(), request.relation(), request.plannedStartDate(),
						request.plannedEndDate(), request.previousId(), request.note()));
		this.suspensions.rememberConditionalStay(workspaceId, saved.id(), saved.startDate(), saved.endDate(), room.suspensions());
		record(ctx, overCapacity(StayEvent.of(saved.id(), StayEventKind.PLANNED, saved.placeId())
			.from(fromPlaceId, null, null)
			.to(saved.startDate(), saved.endDate())
			.withReason(reason), room, request.overCapacityReason()));
		return saved;
	}

	/**
	 * Dời lịch hoặc đổi chỗ của lượt chờ nhận; khoảng mới qua kiểm tra trùng lượt và sức chứa (H7).
	 * @throws ConflictException nếu lượt không chờ nhận, trùng lượt, hoặc theo
	 * {@link CapacityService#requireRoom}
	 */
	@Transactional
	public Occupancy reschedule(WorkspaceContext ctx, long id, StayRescheduleRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy current = lock(workspaceId, id, request.version());
		requireStage(current, "reschedule", OccupancyStage.PLANNED);
		long placeId = (request.placeId() != null) ? request.placeId() : current.placeId();
		LocalDate start = request.plannedStartDate();
		LocalDate end = request.plannedEndDate();
		this.places.getForShare(workspaceId, placeId);
		this.occupancies.requireValidRange(workspaceId, current.personId(), placeId, start, end, id);
		CapacityCheckResponse room = this.capacity.requireRoom(workspaceId, placeId, start, end, id,
				request.overCapacityReason());
		Occupancy saved = this.repository.update(ctx, current.withPlaceId(placeId)
			.withStartDate(start)
			.withEndDate(end)
			.withPlannedStart(start)
			.withPlannedEnd(end));
		this.suspensions.rememberConditionalStay(workspaceId, id, start, end, room.suspensions());
		record(ctx, overCapacity(StayEvent.of(id, StayEventKind.RESCHEDULED, placeId)
			.from(current.placeId(), current.startDate(), current.endDate())
			.to(start, end)
			.withReason(request.reason()), room, request.overCapacityReason()));
		return saved;
	}

	/**
	 * Gia hạn hoặc đổi ngày cuối dự kiến của lượt đã nhận; chỉ phần ngày thêm qua kiểm tra sức chứa (H7).
	 */
	@Transactional
	public Occupancy extend(WorkspaceContext ctx, long id, StayExtendRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy current = lock(workspaceId, id, request.version());
		requireStage(current, "extend", OccupancyStage.ACTIVE);
		LocalDate end = request.plannedEndDate();
		this.occupancies.requireValidRange(workspaceId, current.personId(), current.placeId(), current.startDate(),
				end, id);
		CapacityCheckResponse room = addedDaysRoom(workspaceId, current, end, request.overCapacityReason());
		Occupancy saved = this.repository.update(ctx, current.withEndDate(end).withPlannedEnd(end));
		record(ctx, overCapacity(StayEvent.of(id, StayEventKind.EXTENDED, current.placeId())
			.from(null, current.startDate(), current.endDate())
			.to(current.startDate(), end)
			.withReason(request.reason()), room, request.overCapacityReason()));
		return saved;
	}

	/** Ghi liên hệ và mốc xem lại; không đổi lịch. */
	@Transactional
	public Occupancy contact(WorkspaceContext ctx, long id, StayContactRequest request) {
		Occupancy current = lock(ctx.workspaceId(), id, request.version());
		requireStage(current, "record a contact on", OccupancyStage.PLANNED, OccupancyStage.ACTIVE);
		Occupancy saved = this.repository.update(ctx, current.withReviewOn(request.reviewOn()));
		record(ctx, StayEvent.of(id, StayEventKind.CONTACT, current.placeId())
			.withReason(request.note())
			.withReviewOn(request.reviewOn()));
		return saved;
	}

	/** Người ở báo đã dọn: lượt chờ xác minh trả, vẫn giữ chỗ. */
	@Transactional
	public Occupancy reportReturn(WorkspaceContext ctx, long id, StayReturnReportRequest request) {
		Occupancy current = lock(ctx.workspaceId(), id, request.version());
		requireStage(current, "report a return on", OccupancyStage.ACTIVE);
		Occupancy saved = this.repository.update(ctx,
				current.withReturnReportedAt(Instant.now(this.clock).truncatedTo(ChronoUnit.MILLIS))
					.withReturnNote(request.note()));
		record(ctx, StayEvent.of(id, StayEventKind.RETURN_REPORTED, current.placeId()).withReason(request.note()));
		return saved;
	}

	/** Hủy lượt chờ nhận: thôi giữ chỗ. */
	@Transactional
	public Occupancy cancel(WorkspaceContext ctx, long id, StayCancelRequest request) {
		Occupancy current = lock(ctx.workspaceId(), id, request.version());
		requireStage(current, "cancel", OccupancyStage.PLANNED);
		Occupancy saved = this.repository.update(ctx,
				current.withStage(OccupancyStage.CANCELLED).withReviewOn(null));
		record(ctx, StayEvent.of(id, StayEventKind.CANCELLED, current.placeId())
			.from(null, current.startDate(), current.endDate())
			.withReason(request.reason()));
		return saved;
	}

	/** Khôi phục lượt hủy nhầm: chờ nhận lại theo lịch cũ, qua kiểm tra trùng lượt và sức chứa. */
	@Transactional
	public Occupancy reinstate(WorkspaceContext ctx, long id, StayReinstateRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy current = lock(workspaceId, id, request.version());
		requireStage(current, "reinstate", OccupancyStage.CANCELLED);
		this.occupancies.requireValidRange(workspaceId, current.personId(), current.placeId(), current.startDate(),
				current.endDate(), id);
		CapacityCheckResponse room = this.capacity.requireRoom(workspaceId, current.placeId(), current.startDate(),
				current.endDate(), id, request.overCapacityReason());
		Occupancy saved = this.repository.update(ctx, current.withStage(OccupancyStage.PLANNED));
		this.suspensions.rememberConditionalStay(workspaceId, id, saved.startDate(), saved.endDate(), room.suspensions());
		record(ctx, overCapacity(StayEvent.of(id, StayEventKind.REINSTATED, current.placeId())
			.to(current.startDate(), current.endDate())
			.withReason(request.reason()), room, request.overCapacityReason()));
		return saved;
	}

	/**
	 * Chuyển chỗ: lượt chờ nhận ở chỗ mới liên kết với lượt đang ở, lượt đang ở có ngày cuối dự kiến
	 * {@code leaveOn}. Nhận chỗ mới và trả chỗ cũ là hai thao tác riêng.
	 * @return lượt mới
	 */
	@Transactional
	public Occupancy move(WorkspaceContext ctx, long id, StayMoveRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy current = lock(workspaceId, id, request.version());
		requireStage(current, "move", OccupancyStage.ACTIVE);
		if (request.placeId() == current.placeId()) {
			throw new BadRequestException("Move needs another place");
		}
		if (request.leaveOn().isBefore(current.startDate())) {
			throw new BadRequestException("leaveOn must not be before the check-in day");
		}
		this.occupancies.requireValidRange(workspaceId, current.personId(), current.placeId(), current.startDate(),
				request.leaveOn(), id);
		addedDaysRoom(workspaceId, current, request.leaveOn(), request.overCapacityReason());
		Occupancy next = plan(ctx,
				new StayPlanRequest(request.placeId(), current.personId(), current.relation(),
						request.plannedStartDate(), request.plannedEndDate(), null, request.overCapacityReason(), id),
				request.reason(), current.placeId());
		this.repository.update(ctx, current.withEndDate(request.leaveOn()).withPlannedEnd(request.leaveOn()));
		Map<String, Object> detail = new LinkedHashMap<>();
		detail.put("leaveOn", request.leaveOn().toString());
		detail.put("nextId", String.valueOf(next.id()));
		record(ctx, StayEvent.of(id, StayEventKind.MOVE_PLANNED, request.placeId())
			.from(current.placeId(), current.startDate(), current.endDate())
			.to(next.startDate(), next.endDate())
			.withReason(request.reason())
			.withDetail(detail));
		return next;
	}

	/**
	 * Đính chính ngày thực tế của lượt đã nhận hay đã trả. Kiểm trùng lượt; không chặn theo sức chứa
	 * (là việc đã xảy ra) nhưng ghi lại khi vượt.
	 */
	@Transactional
	public Occupancy correct(WorkspaceContext ctx, long id, StayCorrectRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy current = lock(workspaceId, id, request.version());
		requireStage(current, "correct", OccupancyStage.ACTIVE, OccupancyStage.ENDED);
		boolean ended = current.stage() == OccupancyStage.ENDED;
		if (!ended && request.endDate() != null) {
			throw new BadRequestException("Use extend to change the planned end of a checked-in stay");
		}
		LocalDate start = (request.startDate() != null) ? request.startDate() : current.startDate();
		LocalDate end = (ended && request.endDate() != null) ? request.endDate() : current.endDate();
		LocalDate today = today();
		if (start.isAfter(today) || (ended && end.isAfter(today))) {
			throw new BadRequestException("Actual dates must not be after today");
		}
		this.occupancies.requireValidRange(workspaceId, current.personId(), current.placeId(), start, end, id);
		CapacityCheckResponse room = this.capacity.check(workspaceId, current.placeId(), start, end, id);
		Occupancy saved = this.repository.update(ctx, current.withStartDate(start).withEndDate(end));
		record(ctx, overCapacity(StayEvent.of(id, StayEventKind.CORRECTED, current.placeId())
			.from(null, current.startDate(), current.endDate())
			.to(start, end)
			.withReason(request.reason()), room, null));
		return saved;
	}

	/**
	 * Kiểm sức chứa cho phần ngày thêm khi ngày cuối dự kiến của {@code current} thành {@code end}:
	 * {@code [max(ngày cuối cũ + 1, hôm nay), end]}. Ngày cuối cũ mở thì không có ngày thêm.
	 * @return kết quả kiểm; {@code null} khi không có ngày thêm
	 */
	private CapacityCheckResponse addedDaysRoom(long workspaceId, Occupancy current, LocalDate end,
			String overCapacityReason) {
		LocalDate oldEnd = current.endDate();
		if (oldEnd == null || (end != null && !end.isAfter(oldEnd))) {
			return null;
		}
		LocalDate from = oldEnd.plusDays(1);
		if (from.isBefore(today())) {
			from = today();
		}
		if (end != null && from.isAfter(end)) {
			return null;
		}
		return this.capacity.requireRoom(workspaceId, current.placeId(), from, end, current.id(), overCapacityReason);
	}

	private static void requireStage(Occupancy current, String action, OccupancyStage... allowed) {
		if (!List.of(allowed).contains(current.stage())) {
			throw new ConflictException(
					"Cannot " + action + " occupancy " + current.id() + " while it is " + current.stage());
		}
	}

	/**
	 * Khoá dòng lượt để đổi và kiểm {@code version} client đã đọc.
	 * @throws NotFoundException nếu lượt không có hoặc đã xoá
	 * @throws ConflictException {@code VERSION_CONFLICT} nếu {@code version} đã khác
	 */
	public Occupancy lock(long workspaceId, long id, int version) {
		Occupancy current = lock(workspaceId, id);
		if (current.version() != version) {
			throw ConflictException.versionConflict("Occupancy", id);
		}
		return current;
	}

	/** Khoá dòng lượt, không kiểm {@code version} (lưu nháp biên bản không đổi dòng lượt). */
	public Occupancy lock(long workspaceId, long id) {
		return this.repository.findByIdForUpdate(workspaceId, id)
			.orElseThrow(() -> NotFoundException.of("Occupancy", id));
	}

	/** Lượt có thể trả chỗ hôm nay: đã nhận chỗ, hoặc dòng ghi theo ngày đang ở (H8). */
	public boolean canCheckOut(Occupancy row) {
		LocalDate today = today();
		return row.stage() == OccupancyStage.ACTIVE || (row.stage() == OccupancyStage.RECORDED
				&& !row.startDate().isAfter(today) && (row.endDate() == null || !row.endDate().isBefore(today)));
	}

	/**
	 * Kiểm điều kiện nhận chỗ (H8) của lượt chờ nhận {@code current} vào ngày {@code handedOn}. Nhận sớm
	 * hơn lịch thì những ngày thêm phải còn chỗ (H7).
	 * @return kết quả kiểm sức chứa của phần ngày thêm; {@code null} khi không nhận sớm
	 * @throws ConflictException nếu lượt không chờ nhận, hay đã qua cả khoảng xếp (phải dời lịch trước)
	 * @throws BadRequestException nếu {@code handedOn} sau hôm nay
	 */
	public CapacityCheckResponse requireCheckIn(long workspaceId, Occupancy current, LocalDate handedOn,
			String overCapacityReason) {
		if (current.stage() != OccupancyStage.PLANNED) {
			throw new ConflictException("Occupancy " + current.id() + " is not waiting for check-in");
		}
		if (handedOn.isAfter(today())) {
			throw new BadRequestException("handedOn must not be after today");
		}
		if (current.endDate() != null && handedOn.isAfter(current.endDate())) {
			throw new ConflictException("The planned range has passed. Reschedule first");
		}
		this.occupancies.requireValidRange(workspaceId, current.personId(), current.placeId(), handedOn,
				current.endDate(), current.id());
		this.places.getForShare(workspaceId, current.placeId());
		this.suspensions.requireBookable(workspaceId, current.placeId(), handedOn, current.endDate(), true);
		if (!handedOn.isBefore(current.startDate())) {
			return null;
		}
		return this.capacity.requireRoom(workspaceId, current.placeId(), handedOn, current.startDate().minusDays(1),
				current.id(), overCapacityReason);
	}

	/** Lượt thành đã nhận chỗ từ {@code handedOn}; ghi nhật ký kèm biên bản nhận. */
	public Occupancy markCheckedIn(WorkspaceContext ctx, Occupancy current, LocalDate handedOn, long handoverId,
			CapacityCheckResponse room, String overCapacityReason) {
		Occupancy saved = this.repository.update(ctx,
				current.withStage(OccupancyStage.ACTIVE).withStartDate(handedOn).withReturnReportedAt(null));
		StayEvent event = StayEvent.of(current.id(), StayEventKind.CHECKED_IN, current.placeId())
			.from(null, current.startDate(), current.endDate())
			.to(handedOn, current.endDate())
			.withHandoverId(handoverId);
		record(ctx, (room != null) ? overCapacity(event, room, overCapacityReason) : event);
		return saved;
	}

	/**
	 * Kiểm điều kiện trả chỗ (H8): ngày ở cuối từ ngày nhận tới hôm nay, ngày tiếp quản từ ngày ở cuối
	 * tới hôm nay.
	 * @throws ConflictException nếu lượt không ở trạng thái trả được
	 * @throws BadRequestException nếu ngày không hợp lệ
	 */
	public void requireCheckOut(long workspaceId, Occupancy current, LocalDate lastDay, LocalDate handedOn) {
		if (!canCheckOut(current)) {
			throw new ConflictException("Occupancy " + current.id() + " is not checked in");
		}
		LocalDate today = today();
		if (lastDay.isBefore(current.startDate()) || lastDay.isAfter(today)) {
			throw new BadRequestException("lastDay must be between the check-in day and today");
		}
		if (handedOn.isBefore(lastDay) || handedOn.isAfter(today)) {
			throw new BadRequestException("handedOn must be between lastDay and today");
		}
		this.occupancies.requireValidRange(workspaceId, current.personId(), current.placeId(), current.startDate(),
				lastDay, current.id());
	}

	/** Lượt thành đã trả chỗ, ngày ở cuối {@code lastDay}; ghi nhật ký kèm biên bản trả. */
	public Occupancy markCheckedOut(WorkspaceContext ctx, Occupancy current, LocalDate lastDay, long handoverId) {
		Occupancy saved = this.repository.update(ctx,
				current.withStage(OccupancyStage.ENDED).withEndDate(lastDay).withReviewOn(null));
		record(ctx, StayEvent.of(current.id(), StayEventKind.CHECKED_OUT, current.placeId())
			.from(null, current.startDate(), current.endDate())
			.to(current.startDate(), lastDay)
			.withHandoverId(handoverId));
		return saved;
	}

	/** Nhật ký của một lượt, cũ nhất trước, kèm tên địa điểm. */
	@Transactional(readOnly = true)
	public List<StayEventResponse> events(long workspaceId, long id) {
		this.occupancies.get(workspaceId, id);
		List<StayEvent> rows = this.events.ofStay(workspaceId, id);
		Map<Long, String> names = this.places.names(workspaceId, rows.stream()
			.flatMap(row -> Stream.of(row.placeId(), row.fromPlaceId()))
			.filter(placeId -> placeId != null)
			.distinct()
			.toList());
		return rows.stream()
			.map(row -> new StayEventResponse(row.id(), row.kind(), row.placeId(), names.get(row.placeId()),
					row.fromPlaceId(), (row.fromPlaceId() != null) ? names.get(row.fromPlaceId()) : null,
					row.fromStart(), row.fromEnd(), row.toStart(), row.toEnd(), row.reason(), row.reviewOn(),
					row.handoverId(), row.detail(), row.createdAt(), row.createdBy()))
			.toList();
	}

	/** Ghi một dòng nhật ký; gói khác (biên bản) cũng ghi qua đây. */
	public StayEvent record(WorkspaceContext ctx, StayEvent event) {
		return this.events.insert(ctx, event);
	}

	/**
	 * Khi khoảng mới vượt sức chứa và người dùng đã chấp nhận, {@code detail} của dòng nhật ký giữ sức
	 * chứa, đỉnh lúc đó và lý do chấp nhận; dòng chưa có lý do riêng thì lấy lý do này. Không vượt thì
	 * không ghi gì thêm.
	 */
	static StayEvent overCapacity(StayEvent event, CapacityCheckResponse room, String reason) {
		if (room == null || !CapacityService.over(room)) {
			return event;
		}
		Map<String, Object> detail = new LinkedHashMap<>((event.detail() != null) ? event.detail() : Map.of());
		detail.put("capacity", room.capacity());
		detail.put("peak", room.peak());
		if (reason != null) {
			detail.put("overCapacityReason", reason);
		}
		return ((event.reason() != null) ? event : event.withReason(reason)).withDetail(detail);
	}

	LocalDate today() {
		return this.businessDate.today();
	}

}
