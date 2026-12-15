package com.home_platform.registry.capacity;

import java.time.LocalDate;
import java.util.List;

import com.home_platform.registry.roomops.RoomOperations.SuspensionNotice;

/**
 * Kết quả kiểm tra sức chứa cho một khoảng ngày (spec Đợt 6, L3; Đợt 13, H7). Vượt khi {@code capacity}
 * có giá trị và {@code peak + 1 > capacity}.
 *
 * @param capacity sức chứa của địa điểm, {@code null} khi chưa đặt
 * @param peak số người nhiều nhất giữ chỗ cùng một ngày trong khoảng, không tính dòng đang sửa
 * @param peakDate ngày đầu tiên đạt {@code peak}; {@code null} khi {@code peak} là 0
 * @param fullRanges các khoảng ngày mà người khác đã giữ đủ sức chứa; rỗng khi chưa đặt sức chứa
 */
public record CapacityCheckResponse(Integer capacity, int peak, LocalDate peakDate, List<DateRange> fullRanges,
		List<SuspensionNotice> suspensions) {
}
