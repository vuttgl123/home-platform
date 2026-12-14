package com.home_platform.registry.work;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class WorkSourceRepository {

	private final JdbcClient jdbc;

	WorkSourceRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	Optional<FollowSource> follow(long workspaceId, String source, long id) {
		String query = switch (source) {
			case "HANDOVER_ISSUE" -> """
					SELECT l.assignee_id, h.place_id, l.version, l.resolved_on AS finished_on, l.resolution AS result
					FROM reg_handover_line l JOIN reg_handover h ON h.workspace_id = l.workspace_id AND h.id = l.handover_id
					WHERE l.workspace_id = :ws AND l.id = :id AND l.deleted_at IS NULL AND h.deleted_at IS NULL
					""";
			case "PLACE_PREP" -> """
					SELECT assignee_id, place_id, version, cleared_on AS finished_on, clear_note AS result
					FROM reg_place_prep WHERE workspace_id = :ws AND id = :id AND deleted_at IS NULL
					""";
			default -> throw new IllegalArgumentException("Unknown follow-up source: " + source);
		};
		return this.jdbc.sql(query).param("ws", workspaceId).param("id", id)
			.query((row, index) -> new FollowSource(row.getObject("assignee_id", Long.class), row.getLong("place_id"),
					row.getInt("version"), row.getObject("finished_on", LocalDate.class), row.getString("result")))
			.optional();
	}

	Optional<StaySource> stay(long workspaceId, long id, String kind) {
		String handover = "ARRIVAL".equals(kind) ? "CHECK_IN" : "CHECK_OUT";
		return this.jdbc.sql("""
				SELECT o.stage, o.place_id, o.start_date, o.end_date, h.staff_id, h.handed_on
				FROM reg_occupancy o LEFT JOIN reg_handover h ON h.workspace_id = o.workspace_id
				    AND h.occupancy_id = o.id AND h.kind = :kind AND h.status = 'CONFIRMED' AND h.deleted_at IS NULL
				WHERE o.workspace_id = :ws AND o.id = :id AND o.deleted_at IS NULL ORDER BY h.id DESC LIMIT 1
				""").param("ws", workspaceId).param("id", id).param("kind", handover)
			.query((row, index) -> new StaySource(row.getString("stage"), row.getLong("place_id"),
					row.getObject("start_date", LocalDate.class), row.getObject("end_date", LocalDate.class),
					row.getObject("staff_id", Long.class), row.getObject("handed_on", LocalDate.class)))
			.optional();
	}

	boolean documentReplaced(long workspaceId, long id) {
		return this.jdbc.sql("""
				SELECT EXISTS(SELECT 1 FROM reg_stay_document WHERE workspace_id = :ws AND id = :id
				    AND deleted_at IS NULL AND replaced_by IS NOT NULL)
				""").param("ws", workspaceId).param("id", id).query(Boolean.class).single();
	}

	List<Responsibility> responsibilities(long ws) {
		return this.jdbc.sql("""
				SELECT r.place_id, p.name, r.coordinator_id, m.full_name AS coordinator_name,
				       a.id AS assignee_id, a.full_name AS assignee_name
				FROM reg_work_responsibility r JOIN reg_place p ON p.workspace_id = r.workspace_id AND p.id = r.place_id
				JOIN reg_person m ON m.workspace_id = r.workspace_id AND m.id = r.coordinator_id AND m.deleted_at IS NULL
				LEFT JOIN reg_person a ON a.workspace_id = r.workspace_id AND a.id = r.assignee_id AND a.deleted_at IS NULL
				WHERE r.workspace_id = :ws AND p.deleted_at IS NULL ORDER BY p.name, p.id
				""").param("ws", ws).query(Responsibility.class).list();
	}

	void assign(long ws, long place, long coordinator, Long assignee) {
		this.jdbc.sql("""
				INSERT INTO reg_work_responsibility (workspace_id, place_id, coordinator_id, assignee_id)
				VALUES (:ws, :place, :coordinator, :assignee)
				ON DUPLICATE KEY UPDATE coordinator_id = :coordinator, assignee_id = :assignee
				""").param("ws", ws).param("place", place).param("coordinator", coordinator).param("assignee", assignee).update();
	}

	List<String> openHandoverKeys(long ws, long item, String outcome) {
		return this.jdbc.sql("""
				SELECT CONCAT('HANDOVER_ISSUE:', l.id)
				FROM reg_handover_line l JOIN reg_handover h ON h.workspace_id = l.workspace_id AND h.id = l.handover_id
				WHERE l.workspace_id = :ws AND l.item_id = :item AND l.outcome = :outcome AND l.follow_status = 'OPEN'
				AND l.deleted_at IS NULL AND h.deleted_at IS NULL AND h.status = 'CONFIRMED'
				""").param("ws", ws).param("item", item).param("outcome", outcome).query(String.class).list();
	}

	Map<Long, Subject> subjects(long ws, List<Long> ids) {
		if (ids.isEmpty()) return Map.of();
		return this.jdbc.sql("""
				SELECT w.id,
				       COALESCE(direct.name, i.name, pe.full_name, resident.full_name) AS subject_name,
				       COALESCE(direct.code, i.code) AS subject_code,
				       p.id AS place_id, p.name AS place_name, p.path AS place_path,
				       ev.reason AS evidence_note, ev.created_at AS evidence_at, decision.inventory_id AS evidence_inventory_id,
				       actor.full_name AS evidence_actor, decision.place_id AS evidence_place_id,
				       decision.id AS evidence_decision_id
				FROM reg_work_item w
				LEFT JOIN reg_place direct ON w.subject_type = 'PLACE' AND direct.workspace_id = w.workspace_id
				    AND direct.id = w.subject_id AND direct.deleted_at IS NULL
				LEFT JOIN reg_item i ON w.subject_type = 'ITEM' AND i.workspace_id = w.workspace_id
				    AND i.id = w.subject_id AND i.deleted_at IS NULL
				LEFT JOIN reg_person pe ON w.subject_type = 'PERSON' AND pe.workspace_id = w.workspace_id
				    AND pe.id = w.subject_id AND pe.deleted_at IS NULL
				LEFT JOIN reg_occupancy o ON w.subject_type = 'STAY' AND o.workspace_id = w.workspace_id
				    AND o.id = w.subject_id AND o.deleted_at IS NULL
				LEFT JOIN reg_person resident ON resident.workspace_id = o.workspace_id AND resident.id = o.person_id
				    AND resident.deleted_at IS NULL
				LEFT JOIN reg_place_prep prep ON prep.workspace_id = w.workspace_id AND prep.id = w.blocking_prep_id
				    AND prep.deleted_at IS NULL
				LEFT JOIN reg_work_event ev ON ev.workspace_id = w.workspace_id AND ev.id = (
				    SELECT e.id FROM reg_work_event e WHERE e.workspace_id = w.workspace_id AND e.work_id = w.id
				        AND e.deleted_at IS NULL AND e.action IN ('NOTE', 'SUBMIT', 'COMPLETE', 'INVENTORY_EVIDENCE', 'SOURCE_COMPLETED')
				    ORDER BY e.id DESC LIMIT 1
				)
				LEFT JOIN reg_person actor ON actor.workspace_id = ev.workspace_id AND actor.id = ev.actor_id
				    AND actor.deleted_at IS NULL
				LEFT JOIN reg_inventory_decision decision ON decision.workspace_id = w.workspace_id AND decision.id = (
				    SELECT d.id FROM reg_inventory_decision d WHERE d.workspace_id = w.workspace_id
				        AND d.work_id = w.id AND d.deleted_at IS NULL
				    ORDER BY d.id DESC LIMIT 1
				)
				LEFT JOIN reg_place p ON p.workspace_id = w.workspace_id
				    AND p.id = COALESCE(prep.place_id, direct.id, o.place_id, decision.place_id, i.place_id) AND p.deleted_at IS NULL
				WHERE w.workspace_id = :ws AND w.id IN (:ids)
				""").param("ws", ws).param("ids", ids).query((row, index) -> {
					LocalDateTime evidenceAt = row.getObject("evidence_at", LocalDateTime.class);
					return Map.entry(row.getLong("id"), new Subject(row.getString("subject_name"),
							row.getString("subject_code"), row.getObject("place_id", Long.class),
							row.getString("place_name"), row.getString("place_path"), row.getString("evidence_note"),
							evidenceAt == null ? null : evidenceAt.toInstant(ZoneOffset.UTC),
							row.getObject("evidence_inventory_id", Long.class), row.getString("evidence_actor"),
							row.getObject("evidence_place_id", Long.class), row.getObject("evidence_decision_id", Long.class)));
				})
			.list().stream().collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
	}

	record Subject(String name, String code, Long placeId, String placeName, String placePath,
			String evidenceNote, Instant evidenceAt, Long evidenceInventoryId, String evidenceActor,
			Long evidencePlaceId, Long evidenceDecisionId) {
	}

	record Responsibility(long placeId, String name, long coordinatorId, String coordinatorName, Long assigneeId,
			String assigneeName) {
	}

	record FollowSource(Long assigneeId, long placeId, int version, LocalDate finishedOn, String result) {
	}

	record StaySource(String stage, long placeId, LocalDate startOn, LocalDate endOn, Long staffId, LocalDate handedOn) {
	}

}
