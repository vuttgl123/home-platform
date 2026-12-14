package com.home_platform.registry.cost;

import java.time.LocalDate;
import java.util.List;

public record CostReconciliation(List<ReconciliationRow> items, String nextCursor, ReconciliationTotals totals) {

	public record ReconciliationRow(long id, Long workId, long placeId, String placeName, String title, Long estimate, Long actual,
			LocalDate day, Long maintenanceId, Long itemId) { }

	public record ReconciliationTotals(String estimate, String actual, int count) { }
}
