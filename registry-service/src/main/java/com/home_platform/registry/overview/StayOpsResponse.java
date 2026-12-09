package com.home_platform.registry.overview;

/**
 * Phần "Vận hành cư trú" của Tổng quan (spec Đợt 13, H15). Chỉ tính lượt chưa xoá của người, địa điểm chưa
 * xoá.
 *
 * @param arrivingSoon lượt chờ nhận có ngày nhận dự kiến từ hôm nay tới hôm nay + 7
 * @param overdueArrivals lượt chờ nhận đã qua ngày nhận dự kiến
 * @param overdueReturns lượt đã nhận đã qua ngày cuối dự kiến
 * @param openIssues chênh lệch bàn giao đang mở
 * @param placesNeedingPrep địa điểm còn điều kiện cần chuẩn bị
 */
public record StayOpsResponse(int arrivingSoon, int overdueArrivals, int overdueReturns, int openIssues,
		int placesNeedingPrep) {
}
