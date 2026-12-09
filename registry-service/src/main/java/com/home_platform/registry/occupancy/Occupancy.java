package com.home_platform.registry.occupancy;

import java.time.Instant;
import java.time.LocalDate;

import lombok.With;

/**
 * Một dòng của {@code reg_occupancy}: một lượt cư trú của người {@code personId} tại địa điểm
 * {@code placeId}. {@code startDate}/{@code endDate} là khoảng lượt chiếm chỗ ({@code endDate} trống là
 * mở), nghĩa của chúng theo {@code stage} (spec Đợt 13, H3): ngày đã nhập với dòng
 * {@link OccupancyStage#RECORDED}, lịch xếp với lượt chờ nhận, ngày nhận thực tế và ngày cuối dự kiến
 * với lượt đã nhận, ngày thực tế với lượt đã trả. {@code plannedStart}/{@code plannedEnd} là kế hoạch
 * hiện hành của lượt có quản lý; {@code previousId} là lượt trước khi chuyển chỗ.
 */
@With
public record Occupancy(long workspaceId, long id, long placeId, long personId, Relation relation,
		OccupancyStage stage, LocalDate startDate, LocalDate endDate, LocalDate plannedStart, LocalDate plannedEnd,
		Long previousId, LocalDate reviewOn, Instant returnReportedAt, String returnNote, String note,
		Instant createdAt, long createdBy, Instant updatedAt, long updatedBy, int version, Instant deletedAt) {

	/** Dòng ghi theo ngày, như trước Đợt 13. */
	public static Occupancy recorded(long placeId, long personId, Relation relation, LocalDate startDate,
			LocalDate endDate, String note) {
		return new Occupancy(0, 0, placeId, personId, relation, OccupancyStage.RECORDED, startDate, endDate, null,
				null, null, null, null, null, note, null, 0, null, 0, 0, null);
	}

	/** Lượt chờ nhận chỗ theo lịch {@code start} tới {@code end}. */
	public static Occupancy planned(long placeId, long personId, Relation relation, LocalDate start, LocalDate end,
			Long previousId, String note) {
		return new Occupancy(0, 0, placeId, personId, relation, OccupancyStage.PLANNED, start, end, start, end,
				previousId, null, null, null, note, null, 0, null, 0, 0, null);
	}

}
