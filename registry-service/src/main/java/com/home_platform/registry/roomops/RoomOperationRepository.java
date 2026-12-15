package com.home_platform.registry.roomops;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import com.home_platform.registry.roomops.RoomOperations.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RoomOperationRepository {

	private final JdbcClient jdbc;

	RoomOperationRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	private static final String REPORTS = """
			SELECT r.*, p.name AS place_name, person.full_name AS reporter_name, owner.full_name AS owner_name,
			       proposed.full_name AS proposed_name
			FROM reg_resident_report r
			LEFT JOIN reg_place p ON p.workspace_id = r.workspace_id AND p.id = r.place_id
			JOIN reg_person person ON person.workspace_id = r.workspace_id AND person.id = r.reporter_id
			JOIN reg_person owner ON owner.workspace_id = r.workspace_id AND owner.id = r.owner_id
			LEFT JOIN reg_person proposed ON proposed.workspace_id = r.workspace_id AND proposed.id = r.proposed_owner_id
			WHERE r.workspace_id = :ws
			""";

	List<Report> reports(long ws, Long placeId, boolean includeClosed, long before, int limit) {
		return this.jdbc.sql(REPORTS + (placeId == null ? "" : " AND r.place_id = :place")
				+ (includeClosed ? "" : " AND r.status <> 'CLOSED'") + " AND r.id < :before ORDER BY r.id DESC LIMIT :limit")
			.param("ws", ws).param("place", placeId).param("before", before).param("limit", limit)
			.query(RoomOperationRepository::report).list();
	}

	Optional<Report> report(long ws, long id) {
		return this.jdbc.sql(REPORTS + " AND r.id = :id").param("ws", ws).param("id", id)
			.query(RoomOperationRepository::report).optional();
	}

	boolean lockReport(long ws, long id) {
		return this.jdbc.sql("SELECT id FROM reg_resident_report WHERE workspace_id = :ws AND id = :id FOR UPDATE")
			.param("ws", ws).param("id", id).query(Long.class).optional().isPresent();
	}

	Report insertReport(long ws, long id, CreateReport request) {
		this.jdbc.sql("""
				INSERT INTO reg_resident_report (workspace_id, id, request_key, place_id, occupancy_id, reporter_id,
				    owner_id, channel, description, received_at, observed_at, next_update_at, severity, status)
				VALUES (:ws, :id, :key, :place, :stay, :reporter, :owner, :channel, :description,
				    :received, :observed, :next, 'UNASSESSED', 'RECEIVED') ON DUPLICATE KEY UPDATE id = id
				""").param("ws", ws).param("id", id).param("key", request.requestKey()).param("place", request.placeId())
			.param("stay", request.occupancyId()).param("reporter", request.reporterId()).param("owner", request.ownerId())
			.param("channel", request.channel().name()).param("description", request.description().strip())
			.param("received", utc(request.receivedAt())).param("observed", utc(request.observedAt()))
			.param("next", utc(request.nextUpdateAt())).update();
		long savedId = this.jdbc.sql("""
				SELECT id FROM reg_resident_report WHERE workspace_id = :ws AND request_key = :key FOR UPDATE
				""").param("ws", ws).param("key", request.requestKey()).query(Long.class).single();
		return report(ws, savedId).orElseThrow();
	}

	void saveReport(long ws, Report row) {
		this.jdbc.sql("""
				UPDATE reg_resident_report SET place_id = :place, occupancy_id = :stay, owner_id = :owner,
				    proposed_owner_id = :proposed, next_update_at = :next, severity = :severity, status = :status,
				    reply_outcome = :outcome, version_no = version_no + 1 WHERE workspace_id = :ws AND id = :id
				""").param("ws", ws).param("id", row.id()).param("place", row.placeId()).param("stay", row.occupancyId())
			.param("owner", row.ownerId()).param("proposed", row.proposedOwnerId()).param("next", utc(row.nextUpdateAt()))
			.param("severity", row.severity().name()).param("status", row.status().name())
			.param("outcome", row.replyOutcome() == null ? null : row.replyOutcome().name()).update();
	}

	void linkWork(long ws, long reportId, long workId) {
		this.jdbc.sql("""
				INSERT INTO reg_resident_report_work (workspace_id, report_id, work_id) VALUES (:ws, :report, :work)
				ON DUPLICATE KEY UPDATE work_id = work_id
				""").param("ws", ws).param("report", reportId).param("work", workId).update();
	}

	List<ReportWork> works(long ws, long reportId) {
		return this.jdbc.sql("""
				SELECT w.id, w.title, w.status, w.due_on, person.full_name AS assignee_name
				FROM (
				    SELECT work_id FROM reg_resident_report_work WHERE workspace_id = :ws AND report_id = :id
				    UNION
				    SELECT c.work_id FROM reg_repair_warranty_case_report r
				    JOIN reg_repair_warranty_case c ON c.workspace_id = r.workspace_id AND c.id = r.case_id
				    WHERE r.workspace_id = :ws AND r.report_id = :id
				) l JOIN reg_work_item w ON w.workspace_id = :ws AND w.id = l.work_id
				LEFT JOIN reg_person person ON person.workspace_id = w.workspace_id AND person.id = w.assignee_id
				WHERE w.deleted_at IS NULL ORDER BY w.id
				""").param("ws", ws).param("id", reportId).query(RoomOperationRepository::work).list();
	}

	boolean hasWarrantyReport(long ws, long report, boolean onlyActive) {
		String filter = onlyActive ? " AND c.stage NOT IN ('CLOSED', 'DISMISSED')" : "";
		return this.jdbc.sql("""
				SELECT EXISTS(SELECT 1 FROM reg_repair_warranty_case_report r
				    JOIN reg_repair_warranty_case c ON c.workspace_id = r.workspace_id AND c.id = r.case_id
				    WHERE r.workspace_id = :ws AND r.report_id = :report
				""" + filter + ")").param("ws", ws).param("report", report).query(Boolean.class).single();
	}

	boolean hasBlockingWarranty(long ws, long place) {
		return this.jdbc.sql("""
				SELECT EXISTS(SELECT 1 FROM reg_repair_warranty_case WHERE workspace_id = :ws AND place_id = :place
				    AND blocks_handover = TRUE AND stage NOT IN ('CLOSED', 'DISMISSED'))
				""").param("ws", ws).param("place", place).query(Boolean.class).single();
	}

	List<ReportWork> roomWorks(long ws, long placeId) {
		return this.jdbc.sql("""
				SELECT DISTINCT w.id, w.title, w.status, w.due_on, person.full_name AS assignee_name
				FROM reg_work_item w
				LEFT JOIN reg_person person ON person.workspace_id = w.workspace_id AND person.id = w.assignee_id
				WHERE w.workspace_id = :ws AND w.subject_type = 'PLACE' AND w.subject_id = :place
				    AND w.deleted_at IS NULL AND w.status NOT IN ('DONE', 'NOT_APPLICABLE') ORDER BY w.id DESC
				""").param("ws", ws).param("place", placeId).query(RoomOperationRepository::work).list();
	}

	private static ReportWork work(ResultSet row, int index) throws SQLException {
		return new ReportWork(row.getLong("id"), row.getString("title"), row.getString("status"),
			row.getObject("due_on", LocalDate.class), row.getString("assignee_name"));
	}

	private static Report report(ResultSet row, int index) throws SQLException {
		return new Report(row.getLong("id"), row.getObject("place_id", Long.class), row.getString("place_name"),
			row.getObject("occupancy_id", Long.class), row.getLong("reporter_id"), row.getString("reporter_name"),
			row.getLong("owner_id"), row.getString("owner_name"), row.getObject("proposed_owner_id", Long.class),
			row.getString("proposed_name"), Channel.valueOf(row.getString("channel")), row.getString("description"),
			instant(row, "received_at"), instant(row, "observed_at"), instant(row, "next_update_at"),
			Severity.valueOf(row.getString("severity")), ReportStatus.valueOf(row.getString("status")),
			Optional.ofNullable(row.getString("reply_outcome")).map(ReplyOutcome::valueOf).orElse(null), row.getInt("version_no"));
	}

	private static final String SUSPENSIONS = """
			SELECT s.*, p.name AS place_name, person.full_name AS owner_name
			FROM reg_room_suspension s JOIN reg_place p ON p.workspace_id = s.workspace_id AND p.id = s.place_id
			JOIN reg_person person ON person.workspace_id = s.workspace_id AND person.id = s.owner_id
			WHERE s.workspace_id = :ws
			""";

	List<Suspension> suspensions(long ws, Long placeId, Long reportId, boolean includeClosed, long before, int limit) {
		return this.jdbc.sql(SUSPENSIONS + (placeId == null ? "" : " AND s.place_id = :place")
				+ (reportId == null ? "" : " AND s.report_id = :report")
				+ (includeClosed ? "" : " AND s.state IN ('TEMPORARY', 'CONFIRMED')")
				+ " AND s.id < :before ORDER BY s.id DESC LIMIT :limit")
			.param("ws", ws).param("place", placeId).param("report", reportId).param("before", before)
			.param("limit", limit).query(RoomOperationRepository::suspension).list();
	}

	List<Suspension> openSuspensions(long ws, Collection<Long> places) {
		if (places.isEmpty()) return List.of();
		return this.jdbc.sql(SUSPENSIONS + " AND s.place_id IN (:places) AND s.state IN ('TEMPORARY', 'CONFIRMED') ORDER BY s.starts_on, s.id")
			.param("ws", ws).param("places", places).query(RoomOperationRepository::suspension).list();
	}

	List<Suspension> openSuspensionsForBooking(long ws, long place) {
		return this.jdbc.sql(SUSPENSIONS
				+ " AND s.place_id = :place AND s.state IN ('TEMPORARY', 'CONFIRMED') ORDER BY s.starts_on, s.id FOR SHARE OF s")
			.param("ws", ws).param("place", place).query(RoomOperationRepository::suspension).list();
	}

	Optional<Suspension> suspension(long ws, long id) {
		return this.jdbc.sql(SUSPENSIONS + " AND s.id = :id").param("ws", ws).param("id", id)
			.query(RoomOperationRepository::suspension).optional();
	}

	void insertSuspension(long ws, long id, CreateSuspension request, Instant now) {
		this.jdbc.sql("""
				INSERT INTO reg_room_suspension (workspace_id, id, place_id, report_id, owner_id, reason, starts_on,
				    expected_through, review_at, state, created_at)
				VALUES (:ws, :id, :place, :report, :owner, :reason, :starts, :through, :review, :state, :now)
				""").param("ws", ws).param("id", id).param("place", request.placeId()).param("report", request.reportId())
			.param("owner", request.ownerId()).param("reason", request.reason().strip()).param("starts", request.startsOn())
			.param("through", request.expectedThrough()).param("review", utc(request.reviewAt()))
			.param("state", request.temporaryBlock() ? "TEMPORARY" : "CONFIRMED").param("now", utc(now)).update();
	}

	void saveSuspension(long ws, Suspension row) {
		this.jdbc.sql("""
				UPDATE reg_room_suspension SET expected_through = :through, owner_id = :owner, review_at = :review,
				    state = :state, closed_at = :closed, version_no = version_no + 1 WHERE workspace_id = :ws AND id = :id
				""").param("ws", ws).param("id", row.id()).param("through", row.expectedThrough()).param("owner", row.ownerId())
			.param("review", utc(row.reviewAt())).param("state", row.state().name()).param("closed", utc(row.closedAt())).update();
	}

	private static Suspension suspension(ResultSet row, int index) throws SQLException {
		return new Suspension(row.getLong("id"), row.getLong("place_id"), row.getString("place_name"),
			row.getObject("report_id", Long.class), row.getLong("owner_id"), row.getString("owner_name"), row.getString("reason"),
			row.getObject("starts_on", LocalDate.class), row.getObject("expected_through", LocalDate.class),
			instant(row, "review_at"), SuspensionState.valueOf(row.getString("state")), instant(row, "created_at"),
			instant(row, "closed_at"), row.getInt("version_no"));
	}

	List<AffectedStay> stays(long ws, long place, LocalDate today) {
		return this.jdbc.sql("""
				SELECT o.id, o.stage, o.start_date, o.end_date, o.previous_id, person.full_name, o.place_id, p.name AS place_name,
				       NULL AS original_start, NULL AS original_end, NULL AS first_seen_at
				FROM reg_occupancy o JOIN reg_person person ON person.workspace_id = o.workspace_id AND person.id = o.person_id
				JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id
				WHERE o.workspace_id = :ws AND o.place_id = :place AND o.deleted_at IS NULL
				    AND (o.stage IN ('PLANNED', 'ACTIVE') OR (o.stage = 'RECORDED' AND o.start_date <= :today
				        AND (o.end_date IS NULL OR o.end_date >= :today)))
				ORDER BY o.start_date, o.id
				""").param("ws", ws).param("place", place).param("today", today).query(RoomOperationRepository::affectedStay).list();
	}

	List<AffectedStay> recordedStays(long ws, long id) {
		return this.jdbc.sql("""
				SELECT o.id, IF(o.deleted_at IS NULL, o.stage, 'DELETED') AS stage, o.start_date, o.end_date, o.previous_id,
				       person.full_name, o.place_id, p.name AS place_name, impact.original_start, impact.original_end, impact.first_seen_at
				FROM reg_room_suspension_stay impact
				JOIN reg_occupancy o ON o.workspace_id = impact.workspace_id AND o.id = impact.occupancy_id
				JOIN reg_person person ON person.workspace_id = o.workspace_id AND person.id = o.person_id
				JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id
				WHERE impact.workspace_id = :ws AND impact.suspension_id = :id ORDER BY impact.original_start, o.id
				""").param("ws", ws).param("id", id).query(RoomOperationRepository::affectedStay).list();
	}

	void rememberStay(long ws, long suspension, long occupancy, LocalDate from, LocalDate to, Instant now) {
		this.jdbc.sql("""
				INSERT INTO reg_room_suspension_stay (workspace_id, suspension_id, occupancy_id, original_start, original_end, first_seen_at)
				VALUES (:ws, :suspension, :stay, :start, :end, :now) ON DUPLICATE KEY UPDATE occupancy_id = occupancy_id
				""").param("ws", ws).param("suspension", suspension).param("stay", occupancy).param("start", from).param("end", to)
			.param("now", utc(now)).update();
	}

	private static AffectedStay affectedStay(ResultSet row, int index) throws SQLException {
		return new AffectedStay(row.getLong("id"), row.getString("full_name"), row.getString("stage"),
			row.getObject("start_date", LocalDate.class), row.getObject("end_date", LocalDate.class), row.getObject("previous_id", Long.class),
			null, row.getLong("place_id"), row.getString("place_name"), row.getObject("original_start", LocalDate.class),
			row.getObject("original_end", LocalDate.class), instant(row, "first_seen_at"));
	}

	void event(long ws, long user, Long reportId, Long suspensionId, Event event) {
		this.jdbc.sql("""
				INSERT INTO reg_room_operation_event (workspace_id, id, report_id, suspension_id, actor_id, actor_name,
				    action, note, old_expected_through, new_expected_through, occurred_at, recorded_by)
				VALUES (:ws, :id, :report, :suspension, :actor, :name, :action, :note, :old, :new, :at, :user)
				""").param("ws", ws).param("id", event.id()).param("report", reportId).param("suspension", suspensionId)
			.param("actor", event.actorId()).param("name", event.actorName()).param("action", event.action())
			.param("note", event.note()).param("old", event.oldExpectedThrough()).param("new", event.newExpectedThrough())
			.param("at", utc(event.at())).param("user", user).update();
	}

	List<Event> events(long ws, long id, boolean report) {
		return this.jdbc.sql("SELECT * FROM reg_room_operation_event WHERE workspace_id = :ws AND "
				+ (report ? "report_id" : "suspension_id") + " = :id ORDER BY id DESC")
			.param("ws", ws).param("id", id).query((row, index) -> new Event(row.getLong("id"), row.getLong("actor_id"),
				row.getString("actor_name"), row.getString("action"), row.getString("note"),
				row.getObject("old_expected_through", LocalDate.class), row.getObject("new_expected_through", LocalDate.class),
				instant(row, "occurred_at"))).list();
	}

	private static Instant instant(ResultSet row, String column) throws SQLException {
		LocalDateTime value = row.getObject(column, LocalDateTime.class);
		return value == null ? null : value.toInstant(ZoneOffset.UTC);
	}

	private static LocalDateTime utc(Instant value) {
		return value == null ? null : LocalDateTime.ofInstant(value, ZoneOffset.UTC);
	}
}
