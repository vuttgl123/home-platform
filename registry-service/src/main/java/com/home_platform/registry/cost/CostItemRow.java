package com.home_platform.registry.cost;

/** Tiền đã chi cho một món trong kỳ, kèm nơi đang đặt; {@code removed} là món đã gỡ. */
public record CostItemRow(long itemId, String code, String name, long placeId, String placeName, boolean removed,
		long purchase, long repair, long service, long total) {
}
