package com.home_platform.registry.occupancy;

import java.time.LocalDate;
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

	StayService(OccupancyRepository repository, OccupancyService occupancies, StayEventRepository events,
			CapacityService capacity, PlaceService places, PersonService people, BusinessDate businessDate) {
		this.repository = repository;
		this.occupancies = occupancies;
		this.events = events;
		this.capacity = capacity;
		this.places = places;
		this.people = people;
		this.businessDate = businessDate;
	}

	/**
	 * Xếp chỗ: một lượt {@link OccupancyStage#PLANNED} theo lịch dự kiến.
	 * @throws com.home_platform.common.web.ConflictException nếu trùng lượt của cùng người ở cùng chỗ,
	 * hoặc theo {@link CapacityService#requireRoom}
	 */
	@Transactional
	public Occupancy plan(WorkspaceContext ctx, StayPlanRequest request) {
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
		record(ctx, overCapacity(StayEvent.of(saved.id(), StayEventKind.PLANNED, saved.placeId())
			.to(saved.startDate(), saved.endDate()), room, request.overCapacityReason()));
		return saved;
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
	 * Khi khoảng mới vượt sức chứa và người dùng đã chấp nhận, dòng nhật ký giữ lý do và đỉnh lúc đó;
	 * không vượt thì không ghi gì thêm.
	 */
	static StayEvent overCapacity(StayEvent event, CapacityCheckResponse room, String reason) {
		if (!CapacityService.over(room)) {
			return event;
		}
		Map<String, Object> detail = new LinkedHashMap<>();
		detail.put("capacity", room.capacity());
		detail.put("peak", room.peak());
		return event.withReason(reason).withDetail(detail);
	}

	LocalDate today() {
		return this.businessDate.today();
	}

}
