package com.home_platform.registry.handover;

import java.time.Instant;
import java.time.LocalDate;

/** Một mục của biên bản, kèm tên người xử lý và người xác nhận đã xử lý. */
public record HandoverLineResponse(long id, int position, Long baselineLineId, Long itemId, String label,
		String itemCode, Integer expectedQty, int qty, String condition, LineOutcome outcome, String note,
		FollowStatus followStatus, Long assigneeId, String assigneeName, LocalDate dueOn, String followNote,
		String resolution, LocalDate resolvedOn, Long resolvedById, String resolvedByName, Instant resolvedAt,
		int version) {
}
