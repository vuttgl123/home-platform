package com.home_platform.registry.cost;

/** Món có giá mua nhưng không có ngày mua lẫn ngày đặt, nên không thuộc tháng nào (spec Đợt 12, C3). */
public record UndatedPurchases(int items, long amount) {
}
