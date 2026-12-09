package com.home_platform.registry.occupancy;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;

/** Một dòng nhật ký lượt, kèm tên địa điểm trước và sau. */
public record StayEventResponse(long id, StayEventKind kind, long placeId, String placeName, Long fromPlaceId,
		String fromPlaceName, LocalDate fromStart, LocalDate fromEnd, LocalDate toStart, LocalDate toEnd,
		String reason, LocalDate reviewOn, Long handoverId, Map<String, Object> detail, Instant createdAt,
		long createdBy) {
}
