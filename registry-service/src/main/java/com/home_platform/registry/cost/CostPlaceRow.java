package com.home_platform.registry.cost;

/** Tiền đã chi cho đồ đang đặt ở một địa điểm và mọi nơi bên trong nó (spec Đợt 12, C7). */
public record CostPlaceRow(long placeId, String code, String name, String placeTypeName, boolean hasChildren,
		long purchase, long repair, long service, long operation, long total) {
}
