package com.home_platform.registry.cost;

/**
 * Khoản chi nào được cộng, ngoài các luật chung của {@link CostRepository}.
 * @param rootPath {@code path} của địa điểm đang xem; {@link #EVERYWHERE} là cả không gian
 * @param categoryId nhóm đồ; {@code null} là mọi nhóm
 */
record CostFilter(CostPeriod period, String rootPath, Long categoryId) {

	/** Tiền tố của mọi {@code path}. */
	static final String EVERYWHERE = "/";

}
