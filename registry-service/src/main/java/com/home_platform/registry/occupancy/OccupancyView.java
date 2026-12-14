package com.home_platform.registry.occupancy;

import java.util.List;

/**
 * Một dòng cư trú cùng tên địa điểm, tên người, trạng thái và cảnh báo tính theo hôm nay, và lượt
 * sau (lượt có {@code previousId} trỏ về dòng này) nếu có.
 */
public record OccupancyView(Occupancy occupancy, String placeName, String personFullName, OccupancyStatus status,
		List<StayWarning> warnings, Long nextId) {
}
