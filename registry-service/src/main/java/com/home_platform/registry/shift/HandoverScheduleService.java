package com.home_platform.registry.shift;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.registry.capacity.CapacityService;
import com.home_platform.registry.checklist.StayChecklistService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.prep.PlacePrepResponse;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.roomops.RoomOperations.SuspensionNotice;
import com.home_platform.registry.roomops.RoomSuspensionService;
import com.home_platform.registry.shift.HandoverScheduleRepository.PrepWork;
import com.home_platform.registry.shift.HandoverScheduleRepository.StayMilestones;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class HandoverScheduleService {

	private final HandoverScheduleRepository repository;
	private final PlaceService places;
	private final CapacityService capacity;
	private final PlacePrepService preparations;
	private final StayChecklistService checklists;
	private final BusinessDate businessDate;
	private final RoomSuspensionService suspensions;

	HandoverScheduleService(HandoverScheduleRepository repository, PlaceService places, CapacityService capacity, PlacePrepService preparations,
			StayChecklistService checklists, BusinessDate businessDate, RoomSuspensionService suspensions) {
		this.repository = repository;
		this.places = places;
		this.capacity = capacity;
		this.preparations = preparations;
		this.checklists = checklists;
		this.businessDate = businessDate;
		this.suspensions = suspensions;
	}

	@Transactional(readOnly = true)
	List<ScheduleRow> list(WorkspaceContext ctx, LocalDate from, int days, Long placeId) {
		if (days != 2 && days != 7 && days != 14) throw new BadRequestException("Choose a 2-day, 7-day or 14-day schedule");
		long ws = ctx.workspaceId();
		LocalDate to = from.plusDays(days - 1L);
		String scope = placeId == null ? null : this.places.get(ws, placeId).path();
		List<StayMilestones> stays = this.repository.milestones(ws, scope, from, to);
		Map<Long, Integer> capacities = new HashMap<>();
		stays.forEach(stay -> { if (stay.capacity() != null) capacities.put(stay.placeId(), stay.capacity()); });
		Map<Long, Map<LocalDate, Integer>> available = this.capacity.remainingByDay(ws, capacities, from, to);
		var placeIds = stays.stream().map(StayMilestones::placeId).distinct().toList();
		var prep = this.preparations.openConditions(ws, placeIds);
		var restrictions = this.suspensions.openByPlace(ws, placeIds);
		var work = this.repository.workForPreps(ws, prep.stream().map(PlacePrepResponse::id).toList());
		LocalDate today = this.businessDate.today();
		var blockers = prep.stream().collect(Collectors.groupingBy(PlacePrepResponse::placeId, Collectors.mapping(
				row -> blocker(row, work.get(row.id()), today), Collectors.toList())));
		var missing = this.checklists.pendingCounts(ws, stays.stream().filter(row -> "PLANNED".equals(row.stage()))
			.map(StayMilestones::stayId).distinct().toList());
		return stays.stream().map(stay -> {
			var conditions = blockers.getOrDefault(stay.placeId(), List.of());
			var holds = "PLANNED".equals(stay.stage()) && ("ARRIVAL".equals(stay.kind()) || "TRANSFER_IN".equals(stay.kind()))
				? this.suspensions.notices(restrictions.getOrDefault(stay.placeId(), List.of()), stay.day(), stay.stayEnd())
				: List.<SuspensionNotice>of();
			return new ScheduleRow(stay.stayId(), stay.placeId(), stay.placeName(), stay.name(), stay.kind(), stay.stage(),
					stay.day(), stay.planned(), stay.handedOn(), stay.handedTime(), stay.confirmedAt(), stay.reportedAt(),
					stay.relatedStayId(), available.getOrDefault(stay.placeId(), Map.of()).get(stay.day()), !conditions.isEmpty(), conditions,
				missing.getOrDefault(stay.stayId(), 0), holds);
		}).toList();
	}

	record ScheduleRow(long stayId, long placeId, String placeName, String personName, String kind, String stage, LocalDate day,
			LocalDate planned, LocalDate handedOn, String handedTime, Instant confirmedAt, Instant reportedAt,
			Long relatedStayId, Integer free, boolean needsPrep, List<ScheduleBlocker> blockers, int checklistRemaining,
			List<SuspensionNotice> suspensions) {
	}

	private static ScheduleBlocker blocker(PlacePrepResponse prep, PrepWork work, LocalDate today) {
		LocalDate dueOn = work == null ? prep.dueOn() : work.dueOn();
		int overdueDays = dueOn == null ? 0 : Math.toIntExact(Math.max(0, ChronoUnit.DAYS.between(dueOn, today)));
		Instant updatedAt = prep.updatedAt();
		if (work != null && work.updatedAt().isAfter(updatedAt)) updatedAt = work.updatedAt();
		return new ScheduleBlocker(prep.id(), prep.reason(), work == null ? prep.assigneeName() : work.assigneeName(), dueOn,
				work == null ? null : work.id(), updatedAt, overdueDays);
	}

	record ScheduleBlocker(long id, String reason, String assigneeName, LocalDate dueOn, Long workId,
			Instant updatedAt, int overdueDays) {
	}
}
