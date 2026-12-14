package com.home_platform.registry.cost;

/**
 * Tiền đã chi trong một tháng hay một năm.
 * @param period {@code "2026-01"} hay {@code "2026"}
 */
public record CostBucket(String period, long purchase, long repair, long service, long operation, long total) {

	static CostBucket of(String period, CostAmounts amounts) {
		return new CostBucket(period, amounts.purchase(), amounts.repair(), amounts.service(), amounts.operation(), amounts.total());
	}

}
