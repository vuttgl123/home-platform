package com.home_platform.registry.occupancy;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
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
