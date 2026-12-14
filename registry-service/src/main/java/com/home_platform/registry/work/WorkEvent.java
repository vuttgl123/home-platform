package com.home_platform.registry.work;

import java.time.Instant;
import java.time.LocalDate;

public record WorkEvent(long workspaceId, long id, long workId, String action, String reason, LocalDate previousDueOn,
		LocalDate dueOn, Long previousAssigneeId, Long assigneeId, WorkStatus status, LocalDate observedOn,
		Long evidenceId, Long actorId, Long inventoryId, Instant createdAt, long createdBy, Instant updatedAt, long updatedBy, int version,
		Instant deletedAt) {

	static WorkEvent of(WorkItem previous, WorkItem item, String action, String reason, LocalDate observedOn,
			Long evidenceId) {
		return of(previous, item, action, reason, observedOn, evidenceId, null, null);
	}

	static WorkEvent of(WorkItem previous, WorkItem item, String action, String reason, LocalDate observedOn,
			Long evidenceId, Long actorId, Long inventoryId) {
		return new WorkEvent(0, 0, item.id(), action, reason, previous == null ? null : previous.dueOn(), item.dueOn(),
				previous == null ? null : previous.assigneeId(), item.assigneeId(), item.status(), observedOn, evidenceId,
				actorId, inventoryId, null, 0, null, 0, 0, null);
	}

}
