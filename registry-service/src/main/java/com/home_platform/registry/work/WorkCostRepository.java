package com.home_platform.registry.work;

import java.time.LocalDate;
import java.util.Optional;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.registry.work.WorkCostService.Cost;
import com.home_platform.registry.work.WorkCostService.CostInput;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class WorkCostRepository {

	private final JdbcClient jdbc;

	WorkCostRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	Optional<Cost> find(long ws, long workId) {
		return this.jdbc.sql("""
				SELECT c.version_no, c.place_id, c.estimate, c.maintenance_id, c.reference_note,
				    CASE WHEN c.maintenance_id IS NULL THEN c.actual ELSE m.cost END AS actual,
				    CASE WHEN c.maintenance_id IS NULL THEN c.spent_on ELSE m.done_on END AS spent_on,
				    m.item_id, m.work AS maintenance_title
				FROM reg_work_cost c LEFT JOIN reg_maintenance m ON m.workspace_id = c.workspace_id
				    AND m.id = c.maintenance_id AND m.deleted_at IS NULL
				WHERE c.workspace_id = :ws AND c.work_id = :work
				""").param("ws", ws).param("work", workId).query((row, index) -> new Cost(row.getInt("version_no"),
				row.getLong("place_id"), row.getObject("estimate", Long.class), row.getObject("actual", Long.class),
				row.getObject("spent_on", LocalDate.class), row.getObject("maintenance_id", Long.class),
				row.getObject("item_id", Long.class), row.getString("maintenance_title"), row.getString("reference_note"))).optional();
	}

	void save(WorkspaceContext ctx, long work, long place, CostInput input, String reference) {
		var sql = input.version() == 0 ? """
				INSERT INTO reg_work_cost (workspace_id, work_id, place_id, version_no, estimate, actual, spent_on, maintenance_id, reference_note, changed_by)
				VALUES (:ws, :work, :place, 1, :estimate, :actual, :day, :maintenance, :reference, :actor)
				""" : """
				UPDATE reg_work_cost SET place_id = :place, version_no = version_no + 1, estimate = :estimate, actual = :actual,
				    spent_on = :day, maintenance_id = :maintenance, reference_note = :reference, changed_by = :actor, changed_at = UTC_TIMESTAMP(3)
				WHERE workspace_id = :ws AND work_id = :work
				""";
		this.jdbc.sql(sql).param("ws", ctx.workspaceId()).param("work", work).param("place", place)
			.param("estimate", input.estimate()).param("actual", input.actual()).param("day", input.spentOn())
			.param("maintenance", input.maintenanceId()).param("reference", reference).param("actor", ctx.userId()).update();
	}
}
