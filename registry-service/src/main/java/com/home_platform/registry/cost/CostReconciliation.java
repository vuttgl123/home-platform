package com.home_platform.registry.cost;

import java.time.LocalDate;
import java.util.List;

record CostReconciliation(List<ReconciliationRow> items, String nextCursor, ReconciliationTotals totals) {

	record ReconciliationRow(long id, Long workId, long placeId, String placeName, String title, Long estimate, Long actual,
			LocalDate day, Long maintenanceId, Long itemId) { }

	record ReconciliationTotals(String estimate, String actual, int count) { }
}
