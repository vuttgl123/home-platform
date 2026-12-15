package com.home_platform.registry.capacity;

import java.util.List;

import com.home_platform.registry.place.PlaceRef;
import com.home_platform.registry.place.PlaceStatus;
import com.home_platform.registry.roomops.RoomOperations.SuspensionNotice;

/**
 * Một địa điểm cùng số chỗ còn lại trong một khoảng ngày (spec Đợt 6, L4; Đợt 13, H14).
 *
 * @param ancestors tổ tiên từ gốc tới cha, để hiện "Toà A › Tầng 1"
 * @param capacity sức chứa; {@code null} khi chưa đặt (địa điểm lá đang trống)
 * @param occupantCount số người đang ở hôm nay, mọi quan hệ; không tính lượt chờ nhận
 * @param peak số người giữ chỗ nhiều nhất cùng một ngày trong khoảng, kể cả lượt chờ nhận
 * @param free {@code capacity - peak}; {@code null} khi chưa đặt sức chứa
 * @param needsPrep địa điểm còn điều kiện cần chuẩn bị
 */
public record VacancyResponse(long placeId, String code, String name, long placeTypeId, String placeTypeName,
		PlaceStatus status, List<PlaceRef> ancestors, Integer capacity, int occupantCount, int peak, Integer free,
		boolean needsPrep, List<SuspensionNotice> suspensions) {
}
