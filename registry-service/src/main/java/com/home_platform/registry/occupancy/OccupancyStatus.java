package com.home_platform.registry.occupancy;

import java.time.LocalDate;

/**
 * Trạng thái hiển thị, không lưu (spec Đợt 13, H5). Dòng ghi theo ngày và lượt đã trả: theo ngày,
 * {@code endDate} là ngày cuối cùng còn ở. Lượt chờ nhận luôn là sắp đến, lượt đã nhận luôn là đang ở.
 */
public enum OccupancyStatus {

	CURRENT, UPCOMING, PAST, CANCELLED;

	public static OccupancyStatus of(LocalDate startDate, LocalDate endDate, LocalDate today) {
		if (startDate.isAfter(today)) {
			return UPCOMING;
		}
		return (endDate != null && endDate.isBefore(today)) ? PAST : CURRENT;
	}

	public static OccupancyStatus of(Occupancy row, LocalDate today) {
		return switch (row.stage()) {
			case PLANNED -> UPCOMING;
			case ACTIVE -> CURRENT;
			case CANCELLED -> CANCELLED;
			case RECORDED, ENDED -> of(row.startDate(), row.endDate(), today);
		};
	}

}
