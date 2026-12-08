package com.home_platform.registry.cost;

/**
 * Tiền đã chi (đồng) chia theo ba loại (spec Đợt 12, C5).
 * @param purchase tiền mua
 * @param repair tiền sửa chữa
 * @param service tiền bảo trì định kỳ
 * @param total tổng ba loại
 */
public record CostAmounts(long purchase, long repair, long service, long total) {

	static final CostAmounts ZERO = of(0, 0, 0);

	static CostAmounts of(long purchase, long repair, long service) {
		return new CostAmounts(purchase, repair, service, purchase + repair + service);
	}

}
