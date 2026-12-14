package com.home_platform.registry.work;

import java.time.Instant;
import java.time.LocalDate;

import lombok.With;

@With
public record WorkItem(long workspaceId, long id, String sourceKey, String incidentKey, String caseKey, String title,
		String subjectType, long subjectId, String expectedResult, WorkStatus status, Long coordinatorId,
		Long assigneeId, Long proposedAssigneeId, LocalDate dueOn, LocalDate sourceDueOn, LocalDate remindOn,
		Integer repeatDays, Integer cycleDays, String nextStep, Long blockingPrepId, String result,
		LocalDate resolvedOn, Instant createdAt, long createdBy, Instant updatedAt, long updatedBy, int version,
		Instant deletedAt) {

	static WorkItem create(String title, String subjectType, long subjectId, String expectedResult, Long coordinator,
			Long assignee, LocalDate dueOn) {
		return new WorkItem(0, 0, null, null, null, title, subjectType, subjectId, expectedResult, WorkStatus.OPEN,
				coordinator, assignee, null, dueOn, null, null, null, null, null, null, null, null, null, 0, null, 0, 0,
				null);
	}

	boolean blocksHandover() {
		return this.blockingPrepId != null || (this.sourceKey != null && this.sourceKey.startsWith("PLACE_PREP:"));
	}

}
