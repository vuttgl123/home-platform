package com.home_platform.registry.shift;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class HandoverScheduleRepository {

	private final JdbcClient jdbc;

	HandoverScheduleRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	List<StayMilestones> milestones(long ws, String scope, LocalDate from, LocalDate to) {
		String placeScope = scope == null ? "" : " AND p.path LIKE CONCAT(:path, '%')";
		var query = this.jdbc.sql("""
				WITH scoped AS (
				    SELECT s.*, p.name AS place_name, p.capacity, pe.full_name,
				           (SELECT successor.id FROM reg_occupancy successor WHERE successor.workspace_id = s.workspace_id
				             AND successor.previous_id = s.id AND successor.stage <> 'CANCELLED' AND successor.deleted_at IS NULL
				             ORDER BY successor.id DESC LIMIT 1) AS next_stay
				    FROM reg_occupancy s
				    JOIN reg_place p ON p.workspace_id = s.workspace_id AND p.id = s.place_id AND p.deleted_at IS NULL
				    JOIN reg_person pe ON pe.workspace_id = s.workspace_id AND pe.id = s.person_id AND pe.deleted_at IS NULL
				    WHERE s.workspace_id = :ws AND s.stage <> 'CANCELLED' AND s.deleted_at IS NULL
				""" + placeScope + """
				),
				milestones AS (
				    SELECT s.id, s.place_id, s.place_name, s.capacity, s.full_name,
				           CASE WHEN s.previous_id IS NULL THEN 'ARRIVAL' ELSE 'TRANSFER_IN' END AS kind, s.stage,
				           COALESCE(h.handed_on, s.planned_start, s.start_date) AS event_on,
				           COALESCE(s.planned_start, s.start_date) AS planned, h.handed_on, h.handed_time, h.confirmed_at,
				           NULL AS reported_at, s.previous_id AS related_id, s.end_date AS stay_end
				    FROM scoped s LEFT JOIN reg_handover h ON h.workspace_id = s.workspace_id AND h.id = (
				        SELECT r.id FROM reg_handover r WHERE r.workspace_id = s.workspace_id AND r.occupancy_id = s.id
				            AND r.kind = 'CHECK_IN' AND r.status = 'CONFIRMED' AND r.deleted_at IS NULL ORDER BY r.id DESC LIMIT 1)
				    UNION ALL
				    SELECT s.id, s.place_id, s.place_name, s.capacity, s.full_name,
				           CASE WHEN s.next_stay IS NULL THEN 'RETURN' ELSE 'TRANSFER_OUT' END, s.stage,
				           COALESCE(h.handed_on, s.planned_end, s.end_date), COALESCE(s.planned_end, s.end_date),
				           h.handed_on, h.handed_time, h.confirmed_at, s.return_reported_at, s.next_stay, s.end_date
				    FROM scoped s LEFT JOIN reg_handover h ON h.workspace_id = s.workspace_id AND h.id = (
				        SELECT r.id FROM reg_handover r WHERE r.workspace_id = s.workspace_id AND r.occupancy_id = s.id
				            AND r.kind = 'CHECK_OUT' AND r.status = 'CONFIRMED' AND r.deleted_at IS NULL ORDER BY r.id DESC LIMIT 1)
				)
				SELECT * FROM milestones WHERE event_on BETWEEN :first AND :last ORDER BY event_on, place_name, kind, id
				""").param("ws", ws).param("first", from).param("last", to);
		if (scope != null) query.param("path", scope);
		return query.query((row, ignored) -> new StayMilestones(row.getLong("id"), row.getLong("place_id"), row.getString("place_name"),
				row.getString("full_name"), row.getObject("capacity", Integer.class), row.getString("kind"), row.getString("stage"),
				row.getObject("event_on", LocalDate.class), row.getObject("planned", LocalDate.class), row.getObject("handed_on", LocalDate.class),
				row.getString("handed_time"), instant(row, "confirmed_at"), instant(row, "reported_at"), row.getObject("related_id", Long.class),
				row.getObject("stay_end", LocalDate.class))).list();
	}

	Map<Long, PrepWork> workForPreps(long ws, Collection<Long> ids) {
		if (ids.isEmpty()) return Map.of();
		return this.jdbc.sql("""
				SELECT p.id AS prep_id, w.id, w.due_on, w.updated_at, pe.full_name
				FROM reg_place_prep p JOIN reg_work_item w ON w.workspace_id = p.workspace_id
				    AND (w.blocking_prep_id = p.id OR w.source_key = CONCAT('PLACE_PREP:', p.id))
				LEFT JOIN reg_person pe ON pe.workspace_id = w.workspace_id AND pe.id = w.assignee_id AND pe.deleted_at IS NULL
				WHERE p.workspace_id = :ws AND p.id IN (:ids) AND w.deleted_at IS NULL
				    AND w.status NOT IN ('DONE', 'NOT_APPLICABLE')
				ORDER BY (w.blocking_prep_id = p.id) DESC, w.updated_at DESC, w.id DESC
				""").param("ws", ws).param("ids", ids).query(row -> {
			Map<Long, PrepWork> work = new HashMap<>();
			while (row.next()) {
				work.putIfAbsent(row.getLong("prep_id"), new PrepWork(row.getLong("id"), row.getString("full_name"),
						row.getObject("due_on", LocalDate.class), instant(row, "updated_at")));
			}
			return work;
		});
	}

	record PrepWork(long id, String assigneeName, LocalDate dueOn, Instant updatedAt) { }

	private static Instant instant(ResultSet row, String name) throws SQLException {
		var value = row.getObject(name, LocalDateTime.class);
		return value == null ? null : value.toInstant(ZoneOffset.UTC);
	}

	record StayMilestones(long stayId, long placeId, String placeName, String name, Integer capacity, String kind, String stage,
			LocalDate day, LocalDate planned, LocalDate handedOn, String handedTime, Instant confirmedAt, Instant reportedAt,
			Long relatedStayId, LocalDate stayEnd) {
	}

}
