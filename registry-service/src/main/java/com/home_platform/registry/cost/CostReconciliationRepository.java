package com.home_platform.registry.cost;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;

import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.CursorCodec;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.registry.cost.CostReconciliation.ReconciliationRow;
import com.home_platform.registry.cost.CostReconciliation.ReconciliationTotals;
import com.home_platform.registry.work.RepairCostReviewStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class CostReconciliationRepository {

	private static final String COSTS = """
			WITH entries AS (
			    SELECT c.work_id AS id, 1 AS work_cost, c.place_id, p.name AS place_name, w.title, c.estimate,
			           CASE WHEN c.maintenance_id IS NULL THEN c.actual WHEN i.id IS NOT NULL THEN m.cost END AS actual,
			           CASE WHEN c.maintenance_id IS NULL THEN c.spent_on WHEN i.id IS NOT NULL AND m.cost IS NOT NULL THEN m.done_on END AS spent_on,
			           c.changed_at, c.maintenance_id, i.id AS item_id, repair.work_id AS repair_id, q.amount AS approved_amount,
			           c.reference_note, e.action AS review_action, e.actual AS reviewed_amount, e.spent_on AS reviewed_day
			    FROM reg_work_cost c
			    JOIN reg_work_item w ON w.workspace_id = c.workspace_id AND w.id = c.work_id AND w.deleted_at IS NULL
			    JOIN reg_place p ON p.workspace_id = c.workspace_id AND p.id = c.place_id AND p.deleted_at IS NULL
			    LEFT JOIN reg_maintenance m ON m.workspace_id = c.workspace_id AND m.id = c.maintenance_id AND m.deleted_at IS NULL
			    LEFT JOIN reg_item i ON i.workspace_id = m.workspace_id AND i.id = m.item_id AND i.deleted_at IS NULL
			    LEFT JOIN reg_outsourced_repair repair ON repair.workspace_id = c.workspace_id AND repair.work_id = c.work_id
			    LEFT JOIN reg_outsourced_quote q ON q.workspace_id = repair.workspace_id AND q.work_id = repair.work_id
			           AND q.revision = repair.approved_quote
			    LEFT JOIN reg_outsourced_event e ON e.workspace_id = repair.workspace_id AND e.work_id = repair.work_id
			           AND e.sequence_no = (SELECT MAX(event.sequence_no) FROM reg_outsourced_event event
			               WHERE event.workspace_id = repair.workspace_id AND event.work_id = repair.work_id
			                 AND event.action IN ('FOLLOW_UP_COST', 'RECONCILE', 'COST_EXCEPTION', 'REOPEN'))
			           AND e.cost_version = c.version_no AND e.quote_revision <=> repair.approved_quote
			    WHERE c.workspace_id = :ws AND p.path LIKE CONCAT(:path, '%') AND (:category IS NULL OR i.category_id = :category)
			      AND (c.estimate IS NOT NULL OR c.actual IS NOT NULL OR (i.id IS NOT NULL AND m.cost IS NOT NULL))
			    UNION ALL
			    SELECT m.id, 0, p.id, p.name, m.work, NULL, m.cost, m.done_on, m.created_at, m.id, i.id,
			           NULL, NULL, NULL, NULL, NULL, NULL
			    FROM reg_maintenance m
			    JOIN reg_item i ON i.workspace_id = m.workspace_id AND i.id = m.item_id AND i.deleted_at IS NULL
			    LEFT JOIN reg_work_cost c ON c.workspace_id = m.workspace_id AND c.maintenance_id = m.id
			    LEFT JOIN reg_work_item w ON w.workspace_id = c.workspace_id AND w.id = c.work_id AND w.deleted_at IS NULL
			    JOIN reg_place p ON p.workspace_id = i.workspace_id AND p.id = COALESCE(c.place_id, i.place_id) AND p.deleted_at IS NULL
			    WHERE m.workspace_id = :ws AND m.deleted_at IS NULL AND m.cost IS NOT NULL AND w.id IS NULL
			      AND p.path LIKE CONCAT(:path, '%') AND (:category IS NULL OR i.category_id = :category)
			), scoped AS (
			    SELECT *, COALESCE(CAST(spent_on AS DATETIME), changed_at) AS sort_at,
			           CASE WHEN actual <=> reviewed_amount AND spent_on <=> reviewed_day THEN review_action END AS current_review
			    FROM entries
			    WHERE (spent_on IS NOT NULL AND (:first IS NULL OR spent_on >= :first) AND (:last IS NULL OR spent_on <= :last))
			       OR (spent_on IS NULL AND (:firstUtc IS NULL OR changed_at >= :firstUtc) AND (:endUtc IS NULL OR changed_at < :endUtc))
			)
			""";

	private final JdbcClient jdbc;

	CostReconciliationRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	CostReconciliation report(long ws, CostFilter filter, CursorRequest request, ZoneId zone) {
		CursorPage<ReconciliationRow> page = page(ws, filter, request, zone);
		return new CostReconciliation(page.items(), page.nextCursor(), totals(ws, filter, zone));
	}

	ReconciliationTotals totals(long ws, CostFilter filter, ZoneId zone) {
		return scoped("SELECT COALESCE(SUM(estimate), 0), COALESCE(SUM(actual), 0), COUNT(*) FROM scoped", ws, filter, zone)
			.query((row, index) -> new ReconciliationTotals(row.getString(1), row.getString(2), row.getInt(3))).single();
	}

	CursorPage<ReconciliationRow> page(long ws, CostFilter filter, CursorRequest request, ZoneId zone) {
		Position after = parse(request.cursor());
		String position = after == null ? "" : " WHERE (sort_at, id, work_cost) < (:at, :id, :work)";
		var query = scoped("SELECT * FROM scoped" + position + " ORDER BY sort_at DESC, id DESC, work_cost DESC LIMIT :limit", ws, filter, zone);
		if (after != null) query.param("at", after.at()).param("id", after.id()).param("work", after.workCost());
		var rows = query.param("limit", request.limit() + 1).query((row, index) -> {
			long id = row.getLong("id");
			int work = row.getInt("work_cost");
			Long actual = row.getObject("actual", Long.class);
			Long approved = row.getObject("approved_amount", Long.class);
			var review = row.getObject("repair_id", Long.class) == null ? null
					: RepairCostReviewStatus.assess(actual, approved, row.getString("reference_note"), row.getString("current_review"));
			LocalDate day = row.getObject("spent_on", LocalDate.class);
			if (day == null) day = row.getObject("changed_at", LocalDateTime.class).atOffset(ZoneOffset.UTC).atZoneSameInstant(zone).toLocalDate();
			return new Entry(new ReconciliationRow(id, work == 1 ? id : null, row.getLong("place_id"), row.getString("place_name"),
					row.getString("title"), row.getObject("estimate", Long.class), actual, day,
					row.getObject("maintenance_id", Long.class), row.getObject("item_id", Long.class), approved,
					actual == null || approved == null ? null : actual - approved, review),
					new Position(row.getObject("sort_at", LocalDateTime.class), id, work));
		}).list();
		return CursorPage.of(rows, request.limit(), entry -> entry.position().parts()).map(Entry::row);
	}

	private JdbcClient.StatementSpec scoped(String sql, long ws, CostFilter filter, ZoneId zone) {
		LocalDate first = filter.period().firstDay();
		LocalDate last = filter.period().lastDay();
		return this.jdbc.sql(COSTS + sql).param("ws", ws).param("path", filter.rootPath()).param("category", filter.categoryId())
			.param("first", first).param("last", last)
			.param("firstUtc", utcMidnight(first, zone)).param("endUtc", utcMidnight(last == null ? null : last.plusDays(1), zone));
	}

	private static LocalDateTime utcMidnight(LocalDate day, ZoneId zone) {
		return day == null ? null : day.atStartOfDay(zone).withZoneSameInstant(ZoneOffset.UTC).toLocalDateTime();
	}

	private static Position parse(String cursor) {
		if (cursor == null) return null;
		List<String> parts = CursorCodec.decode(cursor);
		try {
			if (parts.size() != 3 || !("0".equals(parts.get(2)) || "1".equals(parts.get(2)))) throw new IllegalArgumentException();
			return new Position(LocalDateTime.parse(parts.get(0)), Long.parseLong(parts.get(1)), Integer.parseInt(parts.get(2)));
		}
		catch (IllegalArgumentException | java.time.DateTimeException ex) {
			throw new BadRequestException("Invalid cost reconciliation cursor");
		}
	}

	private record Entry(ReconciliationRow row, Position position) { }
	private record Position(LocalDateTime at, long id, int workCost) {
		List<String> parts() { return List.of(this.at.toString(), Long.toString(this.id), Integer.toString(this.workCost)); }
	}
}
