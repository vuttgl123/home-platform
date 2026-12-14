package com.home_platform.registry.prep;

import java.time.Instant;
import java.time.LocalDate;

import lombok.With;

/**
 * Một dòng của {@code reg_place_prep}: một điều kiện phải xong trước khi giao địa điểm cho người khác
 * (spec Đợt 13, H10). Điều kiện mở khi {@code clearedOn} trống.
 */
@With
public record PlacePrep(long workspaceId, long id, long placeId, String reason, LocalDate dueOn, Long assigneeId,
		LocalDate clearedOn, String clearNote, Long clearedById, Instant clearedAt, Instant createdAt, long createdBy,
		Instant updatedAt, long updatedBy, int version, Instant deletedAt) {

	static PlacePrep open(long placeId, String reason, LocalDate dueOn, Long assigneeId) {
		return new PlacePrep(0, 0, placeId, reason, dueOn, assigneeId, null, null, null, null, null, 0, null, 0, 0,
				null);
	}

}
