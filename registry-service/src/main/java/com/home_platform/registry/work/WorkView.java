package com.home_platform.registry.work;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Map;

public record WorkView(WorkItem work, String assigneeName, String coordinatorName, String proposedAssigneeName,
		boolean overdue, boolean dueToday, boolean snoozed, boolean needsAttention,
		String subjectName, String subjectCode, Long placeId, String placeName,
		String evidenceNote, Instant evidenceAt, Long evidenceInventoryId, String evidenceActor,
		Long evidencePlaceId, Long evidenceDecisionId) {

	static WorkView of(WorkItem item, Map<Long, String> names, LocalDate today, ZoneId zone,
			WorkSourceRepository.Subject subject) {
		boolean active = item.status().active();
		boolean overdue = active && item.dueOn().isBefore(today);
		boolean dueToday = active && item.dueOn().equals(today);
		boolean snoozed = active && !item.blocksHandover() && item.remindOn() != null && item.remindOn().isAfter(today);
		boolean reminder = item.remindOn() != null && item.remindOn().equals(today);
		if (item.repeatDays() != null && !snoozed) {
			LocalDate start = item.remindOn() != null ? item.remindOn() : item.createdAt().atZone(zone).toLocalDate();
			long elapsed = ChronoUnit.DAYS.between(start, today);
			reminder |= elapsed >= 0 && elapsed % item.repeatDays() == 0;
		}
		boolean attention = active && (item.proposedAssigneeId() != null || (!snoozed
				&& (overdue || dueToday || reminder || item.assigneeId() == null || item.blocksHandover())));
		return new WorkView(item, name(names, item.assigneeId()), name(names, item.coordinatorId()),
				name(names, item.proposedAssigneeId()), overdue, dueToday, snoozed, attention,
				subject == null ? null : subject.name(), subject == null ? null : subject.code(),
				subject == null ? null : subject.placeId(), subject == null ? null : subject.placeName(),
				subject == null ? null : subject.evidenceNote(), subject == null ? null : subject.evidenceAt(),
				subject == null ? null : subject.evidenceInventoryId(), subject == null ? null : subject.evidenceActor(),
				subject == null ? null : subject.evidencePlaceId(), subject == null ? null : subject.evidenceDecisionId());
	}

	private static String name(Map<Long, String> names, Long id) {
		return id == null ? null : names.get(id);
	}

}
