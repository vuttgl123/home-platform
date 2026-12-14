package com.home_platform.registry.cost;

/**
 * Tiền đã chi (đồng) theo loại khoản chi.
 * @param purchase tiền mua
 * @param repair tiền sửa chữa
 * @param service tiền bảo trì định kỳ
 * @param operation tiền xử lý công việc ghi trực tiếp
 * @param total tổng các loại
 */
public record CostAmounts(long purchase, long repair, long service, long operation, long total) {

	static final CostAmounts ZERO = of(0, 0, 0);

	static CostAmounts of(long purchase, long repair, long service) {
		return of(purchase, repair, service, 0);
	}

	static CostAmounts of(long purchase, long repair, long service, long operation) {
		return new CostAmounts(purchase, repair, service, operation, purchase + repair + service + operation);
	}

}
