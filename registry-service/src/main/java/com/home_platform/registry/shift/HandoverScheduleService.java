package com.home_platform.registry.shift;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.registry.capacity.CapacityService;
import com.home_platform.registry.checklist.StayChecklistService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.shift.HandoverScheduleRepository.StayMilestones;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class HandoverScheduleService {

	private final HandoverScheduleRepository repository;
	private final PlaceService places;
	private final CapacityService capacity;
	private final PlacePrepService preparations;
	private final StayChecklistService checklists;

	HandoverScheduleService(HandoverScheduleRepository repository, PlaceService places, CapacityService capacity, PlacePrepService preparations,
			StayChecklistService checklists) {
		this.repository = repository;
		this.places = places;
		this.capacity = capacity;
		this.preparations = preparations;
		this.checklists = checklists;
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
		var blockers = this.preparations.openConditions(ws, stays.stream().map(StayMilestones::placeId).distinct().toList()).stream()
			.collect(Collectors.groupingBy(row -> row.placeId(), Collectors.mapping(
					row -> new ScheduleBlocker(row.id(), row.reason(), row.assigneeName(), row.dueOn()), Collectors.toList())));
		var missing = this.checklists.pendingCounts(ws, stays.stream().filter(row -> "PLANNED".equals(row.stage()))
			.map(StayMilestones::stayId).distinct().toList());
		return stays.stream().map(stay -> {
			var conditions = blockers.getOrDefault(stay.placeId(), List.of());
			return new ScheduleRow(stay.stayId(), stay.placeId(), stay.placeName(), stay.name(), stay.kind(), stay.stage(),
					stay.day(), stay.planned(), stay.handedOn(), stay.handedTime(), stay.confirmedAt(), stay.reportedAt(),
					stay.relatedStayId(), available.getOrDefault(stay.placeId(), Map.of()).get(stay.day()), !conditions.isEmpty(), conditions,
					missing.getOrDefault(stay.stayId(), 0));
		}).toList();
	}

	record ScheduleRow(long stayId, long placeId, String placeName, String personName, String kind, String stage, LocalDate day,
			LocalDate planned, LocalDate handedOn, String handedTime, Instant confirmedAt, Instant reportedAt,
			Long relatedStayId, Integer free, boolean needsPrep, List<ScheduleBlocker> blockers, int checklistRemaining) {
	}

	record ScheduleBlocker(long id, String reason, String assigneeName, LocalDate dueOn) {
	}
}
