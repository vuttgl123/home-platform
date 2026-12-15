package com.home_platform.registry.work;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.registry.work.RepairWarranty.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepairWarrantyRepository {
	private final JdbcClient jdbc;

	RepairWarrantyRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	List<Terms> terms(long ws, long work) {
		return this.jdbc.sql("""
				SELECT * FROM reg_repair_warranty_terms WHERE workspace_id = :ws AND work_id = :work ORDER BY revision DESC
				""").param("ws", ws).param("work", work).query(RepairWarrantyRepository::terms).list();
	}

	Optional<Terms> terms(long ws, long work, Integer revision) {
		if (revision == null) return Optional.empty();
		return this.jdbc.sql("""
				SELECT * FROM reg_repair_warranty_terms WHERE workspace_id = :ws AND work_id = :work AND revision = :revision
				""").param("ws", ws).param("work", work).param("revision", revision).query(RepairWarrantyRepository::terms).optional();
	}

	private static Terms terms(ResultSet r, int index) throws SQLException {
		return new Terms(r.getInt("revision"), r.getInt("inspection_sequence"), TermsStatus.valueOf(r.getString("status")),
				r.getString("vendor"), r.getString("contact"), r.getString("scope_note"), r.getObject("starts_on", LocalDate.class),
				r.getObject("ends_on", LocalDate.class), value(DeadlineBasis.class, r.getString("deadline_basis")),
				r.getString("reference_note"), r.getLong("actor_id"), r.getString("actor_name"), r.getLong("recorded_by"),
				instant(r, "recorded_at"));
	}

	void addTerms(long ws, long work, Terms terms) {
		this.jdbc.sql("""
				INSERT INTO reg_repair_warranty_terms (workspace_id, work_id, revision, inspection_sequence, status, vendor,
				    contact, scope_note, starts_on, ends_on, deadline_basis, reference_note, actor_id, actor_name, recorded_by, recorded_at)
				VALUES (:ws, :work, :revision, :inspection, :status, :vendor, :contact, :scope, :starts, :ends, :basis,
				    :reference, :actor, :name, :user, :at)
				""").param("ws", ws).param("work", work).param("revision", terms.revision()).param("inspection", terms.inspectionSequence())
			.param("status", terms.status().name()).param("vendor", terms.vendor()).param("contact", terms.contact())
			.param("scope", terms.scope()).param("starts", terms.startsOn()).param("ends", terms.endsOn())
			.param("basis", name(terms.deadlineBasis())).param("reference", terms.reference()).param("actor", terms.actorId())
			.param("name", terms.actorName()).param("user", terms.recordedBy()).param("at", utc(terms.recordedAt())).update();
	}

	List<Case> related(long ws, long work) {
		return this.jdbc.sql("""
				SELECT * FROM reg_repair_warranty_case WHERE workspace_id = :ws
				    AND (source_work_id = :work OR work_id = :work OR spend_work_id = :work) ORDER BY id DESC
				""").param("ws", ws).param("work", work).query(RepairWarrantyRepository::incident).list();
	}

	List<Source> sources(long ws, long place) {
		return this.jdbc.sql("""
				SELECT w.id, w.title, w.resolved_on FROM reg_outsourced_repair repair
				JOIN reg_work_item w ON w.workspace_id = repair.workspace_id AND w.id = repair.work_id AND w.deleted_at IS NULL
				LEFT JOIN reg_item i ON w.subject_type = 'ITEM' AND i.workspace_id = w.workspace_id
				    AND i.id = w.subject_id AND i.deleted_at IS NULL
				WHERE repair.workspace_id = :ws AND (
				    (w.subject_type = 'PLACE' AND w.subject_id = :place) OR i.place_id = :place)
				    AND EXISTS (SELECT 1 FROM reg_outsourced_event e WHERE e.workspace_id = repair.workspace_id
				        AND e.work_id = repair.work_id AND e.action = 'INSPECT_PASS')
				ORDER BY w.updated_at DESC, w.id DESC LIMIT 50
				""").param("ws", ws).param("place", place)
			.query((r, i) -> new Source(r.getLong("id"), r.getString("title"), r.getObject("resolved_on", LocalDate.class))).list();
	}

	Optional<Case> find(long ws, long id) {
		return this.jdbc.sql("SELECT * FROM reg_repair_warranty_case WHERE workspace_id = :ws AND id = :id")
			.param("ws", ws).param("id", id).query(RepairWarrantyRepository::incident).optional();
	}

	Optional<Case> forHandlingWork(long ws, long work, boolean activeOnly) {
		String filter = activeOnly ? " AND stage NOT IN ('CLOSED', 'DISMISSED')" : "";
		return this.jdbc.sql("""
				SELECT * FROM reg_repair_warranty_case WHERE workspace_id = :ws AND (work_id = :work OR spend_work_id = :work)
				""" + filter + " ORDER BY id DESC LIMIT 1").param("ws", ws).param("work", work)
			.query(RepairWarrantyRepository::incident).optional();
	}

	boolean hasActiveFault(long ws, long source, String fault) {
		return this.jdbc.sql("""
				SELECT EXISTS(SELECT 1 FROM reg_repair_warranty_case
				    WHERE workspace_id = :ws AND source_work_id = :source AND active_fault = :fault)
				""").param("ws", ws).param("source", source).param("fault", fault).query(Boolean.class).single();
	}

	private static Case incident(ResultSet r, int index) throws SQLException {
		return new Case(r.getLong("id"), r.getLong("source_work_id"), r.getInt("inspection_sequence"),
				r.getObject("terms_revision", Integer.class), r.getLong("place_id"), r.getObject("work_id", Long.class),
				r.getObject("spend_work_id", Long.class), r.getInt("version_no"), Stage.valueOf(r.getString("stage")),
				value(Classification.class, r.getString("classification")), value(Coverage.class, r.getString("coverage")),
				r.getString("fault"), r.getLong("reporter_id"), r.getLong("owner_id"), instant(r, "detected_at"),
				instant(r, "review_at"), instant(r, "notified_at"), instant(r, "appointment_at"),
				r.getObject("booked_quote", Integer.class), r.getBoolean("blocks_handover"));
	}

	void add(long ws, Case incident) {
		this.jdbc.sql("""
				INSERT INTO reg_repair_warranty_case (workspace_id, id, source_work_id, inspection_sequence, terms_revision, place_id,
				    version_no, stage, fault, active_fault, reporter_id, owner_id, detected_at, review_at, blocks_handover)
				VALUES (:ws, :id, :source, :inspection, :terms, :place, :version, :stage, :fault, :fault, :reporter, :owner,
				    :detected, :review, :blocks)
				""").param("ws", ws).param("id", incident.id()).param("source", incident.sourceWorkId())
			.param("inspection", incident.inspectionSequence()).param("terms", incident.termsRevision()).param("place", incident.placeId())
			.param("version", incident.version()).param("stage", incident.stage().name()).param("fault", incident.fault())
			.param("reporter", incident.reporterId()).param("owner", incident.ownerId()).param("detected", utc(incident.detectedAt()))
			.param("review", utc(incident.reviewAt())).param("blocks", incident.blocksHandover()).update();
	}

	void save(long ws, Case incident) {
		this.jdbc.sql("""
				UPDATE reg_repair_warranty_case SET stage = :stage, version_no = :version, classification = :classification,
				    coverage = :coverage, work_id = :work, spend_work_id = :spend, owner_id = :owner, review_at = :review,
				    notified_at = :notified, appointment_at = :appointment, booked_quote = :quote, active_fault = :active
				WHERE workspace_id = :ws AND id = :id
				""").param("ws", ws).param("id", incident.id()).param("stage", incident.stage().name()).param("version", incident.version())
			.param("classification", name(incident.classification())).param("coverage", name(incident.coverage()))
			.param("work", incident.workId()).param("spend", incident.spendWorkId()).param("owner", incident.ownerId())
			.param("review", utc(incident.reviewAt())).param("notified", utc(incident.notifiedAt()))
			.param("appointment", utc(incident.appointmentAt())).param("quote", incident.bookedQuote())
			.param("active", incident.open() ? incident.fault() : null).update();
	}

	void linkReport(long ws, long incident, long report) {
		this.jdbc.sql("""
				INSERT INTO reg_repair_warranty_case_report (workspace_id, case_id, report_id)
				VALUES (:ws, :case, :report) ON DUPLICATE KEY UPDATE report_id = report_id
				""").param("ws", ws).param("case", incident).param("report", report).update();
	}

	List<Long> reports(long ws, long incident) {
		return this.jdbc.sql("""
				SELECT report_id FROM reg_repair_warranty_case_report WHERE workspace_id = :ws AND case_id = :case ORDER BY report_id
				""").param("ws", ws).param("case", incident).query(Long.class).list();
	}

	List<Event> events(long ws, long incident) {
		return this.jdbc.sql("""
				SELECT * FROM reg_repair_warranty_event WHERE workspace_id = :ws AND case_id = :case ORDER BY sequence_no DESC
				""").param("ws", ws).param("case", incident).query((r, i) -> new Event(r.getInt("sequence_no"),
				Action.valueOf(r.getString("action")), r.getLong("actor_id"), r.getString("actor_name"), r.getLong("recorded_by"),
				instant(r, "occurred_at"), r.getString("note"), value(Coverage.class, r.getString("coverage")),
				r.getObject("report_id", Long.class), instant(r, "notified_at"), instant(r, "appointment_at"), instant(r, "review_at"),
				r.getLong("owner_id"), r.getObject("booked_quote", Integer.class))).list();
	}

	void addEvent(WorkspaceContext ctx, Case incident, Action action, long actor, String actorName, String note, Long report,
			Instant contact, Instant now) {
		this.jdbc.sql("""
				INSERT INTO reg_repair_warranty_event (workspace_id, case_id, sequence_no, action, actor_id, actor_name, recorded_by,
				    occurred_at, note, coverage, report_id, notified_at, appointment_at, review_at, owner_id, booked_quote)
				VALUES (:ws, :case, :sequence, :action, :actor, :name, :user, :at, :note, :coverage,
				    :report, :notified, :appointment, :review, :owner, :quote)
				""").param("ws", ctx.workspaceId()).param("case", incident.id()).param("sequence", incident.version())
			.param("action", action.name()).param("actor", actor).param("name", actorName).param("user", ctx.userId())
			.param("at", utc(now)).param("note", note).param("coverage", name(incident.coverage())).param("report", report)
			.param("notified", utc(contact)).param("appointment", utc(incident.appointmentAt())).param("review", utc(incident.reviewAt()))
			.param("owner", incident.ownerId()).param("quote", incident.bookedQuote()).update();
	}

	private static String name(Enum<?> value) { return value == null ? null : value.name(); }

	private static <T extends Enum<T>> T value(Class<T> type, String value) {
		return value == null ? null : Enum.valueOf(type, value);
	}

	private static Instant instant(ResultSet row, String column) throws SQLException {
		var value = row.getObject(column, LocalDateTime.class);
		return value == null ? null : value.toInstant(ZoneOffset.UTC);
	}

	private static LocalDateTime utc(Instant instant) {
		return instant == null ? null : LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
	}
}
