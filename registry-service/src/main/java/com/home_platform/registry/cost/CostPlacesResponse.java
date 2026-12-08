package com.home_platform.registry.cost;

import java.util.List;

import com.home_platform.registry.place.PlaceRef;

/**
 * Chi phí của các địa điểm ngay bên trong địa điểm đang xem.
 * @param path từ cấp cao nhất tới địa điểm đang xem; rỗng khi đang xem cả không gian
 * @param here tiền của đồ đặt thẳng ở địa điểm đang xem; không có khi bằng 0
 * @param places chỉ nơi có khoản chi, nhiều nhất trước
 */
public record CostPlacesResponse(List<PlaceRef> path, CostAmounts here, List<CostPlaceRow> places) {
}
