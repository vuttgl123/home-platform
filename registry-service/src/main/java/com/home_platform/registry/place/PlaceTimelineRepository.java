package com.home_platform.registry.place;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class PlaceTimelineRepository {

	private final JdbcClient jdbc;

	PlaceTimelineRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	List<PlaceTimelineController.TimelineEntry> list(long ws, long place, PlaceTimelineController.Group group,
			PlaceTimelineController.Position before, int limit) {
		var query = this.jdbc.sql("""
				WITH events AS (
				    SELECT e.id, e.created_at AS logged_at, 'STAY' AS category, e.kind,
				        e.occupancy_id AS record_id, e.handover_id AS detail_id, p.full_name AS title, e.reason AS note,
				        COALESCE(h.handed_on, e.to_start) AS event_on
				    FROM reg_stay_event e JOIN reg_occupancy s ON s.workspace_id = e.workspace_id AND s.id = e.occupancy_id
				    JOIN reg_person p ON p.workspace_id = s.workspace_id AND p.id = s.person_id
				    LEFT JOIN reg_handover h ON h.workspace_id = e.workspace_id AND h.id = e.handover_id AND h.deleted_at IS NULL
				    WHERE e.workspace_id = :ws AND (e.place_id = :place OR e.from_place_id = :place) AND e.deleted_at IS NULL
				        AND s.deleted_at IS NULL AND e.kind <> 'CONTACT'
				    UNION ALL
				    SELECT o.id, o.observed_at, 'INVENTORY', o.condition_state, o.inventory_id, o.id,
				        COALESCE(o.item_name, i.name), o.note, NULL
				    FROM reg_inventory_observation o JOIN reg_inventory i ON i.workspace_id = o.workspace_id AND i.id = o.inventory_id
				    WHERE o.workspace_id = :ws AND o.place_id = :place AND o.deleted_at IS NULL AND i.deleted_at IS NULL
				    UNION ALL
				    SELECT m.id, m.created_at, 'MAINTENANCE', m.kind, i.id, m.id, i.name, m.work, m.done_on
				    FROM reg_maintenance m JOIN reg_item i ON i.workspace_id = m.workspace_id AND i.id = m.item_id
				    WHERE m.workspace_id = :ws AND m.deleted_at IS NULL AND i.deleted_at IS NULL
				       AND COALESCE((SELECT CAST(JSON_UNQUOTE(JSON_EXTRACT(v.snapshot, '$.placeId')) AS UNSIGNED)
				           FROM reg_entity_version v WHERE v.workspace_id = m.workspace_id AND v.entity_type = 'ITEM'
				             AND v.entity_id = m.item_id AND v.changed_at <= m.created_at ORDER BY v.version_no DESC LIMIT 1), i.place_id) = :place
				    UNION ALL
				    SELECT b.id, b.created_at, 'PREPARATION', 'OPENED', b.id, NULL, b.reason, NULL, b.due_on
				    FROM reg_place_prep b WHERE b.workspace_id = :ws AND b.place_id = :place AND b.deleted_at IS NULL
				    UNION ALL
				    SELECT b.id, b.cleared_at, 'PREPARATION', 'CLEARED', b.id, NULL, b.reason, b.clear_note, b.cleared_on
				    FROM reg_place_prep b WHERE b.workspace_id = :ws AND b.place_id = :place AND b.deleted_at IS NULL AND b.cleared_at IS NOT NULL
				)
				SELECT * FROM events WHERE (:group IS NULL OR category = :group)
				    AND (:before IS NULL OR (logged_at, id, category, kind) < (:before, :beforeId, :beforeGroup, :beforeKind))
				ORDER BY logged_at DESC, id DESC, category DESC, kind DESC LIMIT :limit
				""").param("ws", ws).param("place", place).param("group", group == null ? null : group.name())
			.param("before", before == null ? null : LocalDateTime.ofInstant(before.at(), ZoneOffset.UTC))
			.param("beforeId", before == null ? null : before.id()).param("beforeGroup", before == null ? null : before.group())
			.param("beforeKind", before == null ? null : before.kind()).param("limit", limit);
		return query.query((row, index) -> new PlaceTimelineController.TimelineEntry(row.getLong("id"),
				row.getObject("logged_at", LocalDateTime.class).toInstant(ZoneOffset.UTC),
				PlaceTimelineController.Group.valueOf(row.getString("category")), row.getString("kind"),
				row.getLong("record_id"), row.getObject("detail_id", Long.class), row.getString("title"), row.getString("note"),
				row.getObject("event_on", LocalDate.class))).list();
	}
}
