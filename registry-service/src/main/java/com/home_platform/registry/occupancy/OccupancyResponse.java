package com.home_platform.registry.occupancy;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * @param stage giai đoạn của lượt (spec Đợt 13, H1)
 * @param plannedStartDate ngày nhận dự kiến của lượt có quản lý; trống với dòng ghi theo ngày
 * @param previousId lượt trước khi chuyển chỗ; {@code nextId} là lượt sau
 */
public record OccupancyResponse(long id, long placeId, String placeName, long personId, String personFullName,
		Relation relation, OccupancyStage stage, LocalDate startDate, LocalDate endDate, LocalDate plannedStartDate,
		LocalDate plannedEndDate, OccupancyStatus status, List<StayWarning> warnings, Long previousId, Long nextId,
		LocalDate reviewOn, Instant returnReportedAt, String returnNote, String note, Instant createdAt,
		long createdBy, Instant updatedAt, long updatedBy, int version) {
}
