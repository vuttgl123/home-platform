package com.home_platform.registry.handover;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/** Một biên bản kèm tên địa điểm, tên người phụ trách và các mục. */
public record HandoverResponse(long id, long occupancyId, long placeId, String placeName, HandoverKind kind,
		HandoverStatus status, LocalDate handedOn, String handedTime, LocalDate lastDay, Long staffId,
		String staffName, String counterpart, String note, String dissent, boolean noBaseline, Instant confirmedAt,
		Long confirmedBy, int version, List<HandoverLineResponse> lines) {
}
