package com.home_platform.registry.prep;

import java.time.Instant;
import java.time.LocalDate;

/** Một điều kiện cần chuẩn bị, kèm tên người xử lý và người xác nhận. */
public record PlacePrepResponse(long id, long placeId, String reason, LocalDate dueOn, Long assigneeId,
		String assigneeName, LocalDate clearedOn, String clearNote, Long clearedById, String clearedByName,
		Instant clearedAt, Instant createdAt, Instant updatedAt, int version) {
}
