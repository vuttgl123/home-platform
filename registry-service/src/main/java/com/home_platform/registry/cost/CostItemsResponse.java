package com.home_platform.registry.cost;

import java.util.List;

/**
 * Các món chi nhiều nhất của kỳ.
 * @param items tối đa {@value CostService#TOP_ITEMS} món, tổng nhiều nhất trước
 * @param more còn món khác không nằm trong danh sách
 */
public record CostItemsResponse(List<CostItemRow> items, boolean more) {
}
