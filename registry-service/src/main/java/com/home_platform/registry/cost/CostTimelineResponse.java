package com.home_platform.registry.cost;

import java.util.List;

/**
 * Chi phí theo thời gian.
 * @param buckets mỗi tháng hay năm của kỳ một dòng, cũ trước; không có khoản chi thì các số là 0
 * @param totals tổng của kỳ; "mọi lúc" thì gồm cả khoản không rõ ngày
 * @param undated khoản không rõ ngày, không phụ thuộc kỳ
 */
public record CostTimelineResponse(List<CostBucket> buckets, CostAmounts totals, UndatedPurchases undated) {
}
