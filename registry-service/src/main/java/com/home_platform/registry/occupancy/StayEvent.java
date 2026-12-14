package com.home_platform.registry.occupancy;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;

import com.home_platform.common.jdbc.JsonColumn;
import lombok.With;

/**
 * Một dòng của {@code reg_stay_event}: một thao tác trên lượt, không sửa (spec Đợt 13, H11).
 * {@code from*} là kế hoạch hay ngày trước thao tác, {@code to*} là sau; {@code detail} giữ phần không
 * có cột riêng, ví dụ nội dung biên bản trước khi đính chính hay đỉnh lúc vượt sức chứa.
 */
@With
public record StayEvent(long workspaceId, long id, long occupancyId, StayEventKind kind, long placeId,
		Long fromPlaceId, LocalDate fromStart, LocalDate fromEnd, LocalDate toStart, LocalDate toEnd, String reason,
		LocalDate reviewOn, Long handoverId, @JsonColumn Map<String, Object> detail, Instant createdAt,
		long createdBy, Instant updatedAt, long updatedBy, int version, Instant deletedAt) {

	/** Một dòng mới, chưa có {@code id}; các trường khác để trống. */
	public static StayEvent of(long occupancyId, StayEventKind kind, long placeId) {
		return new StayEvent(0, 0, occupancyId, kind, placeId, null, null, null, null, null, null, null, null, null,
				null, 0, null, 0, 0, null);
	}

	public StayEvent from(Long placeId, LocalDate start, LocalDate end) {
		return withFromPlaceId(placeId).withFromStart(start).withFromEnd(end);
	}

	public StayEvent to(LocalDate start, LocalDate end) {
		return withToStart(start).withToEnd(end);
	}

}
