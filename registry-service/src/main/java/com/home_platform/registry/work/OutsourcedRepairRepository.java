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
import com.home_platform.registry.support.Text;
import com.home_platform.registry.work.OutsourcedRepair.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class OutsourcedRepairRepository {
	private final JdbcClient jdbc;

	OutsourcedRepairRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	Optional<State> find(long ws, long work) {
		return forWork("SELECT * FROM reg_outsourced_repair WHERE workspace_id = :ws AND work_id = :work", ws, work)
			.query((r, i) -> new State(r.getInt("version_no"), Stage.valueOf(r.getString("stage")), r.getLong("approver_id"),
					r.getObject("selected_quote", Integer.class), r.getObject("approved_quote", Integer.class),
					instant(r, "appointment_at"))).optional();
	}

	void start(long ws, long work, State state) {
		forWork("""
				INSERT INTO reg_outsourced_repair (workspace_id, work_id, version_no, stage, approver_id)
				VALUES (:ws, :work, :version, :stage, :approver)
				""", ws, work).param("version", state.version()).param("stage", state.stage().name())
			.param("approver", state.approverId()).update();
	}

	void save(long ws, long work, State state) {
		forWork("""
				UPDATE reg_outsourced_repair SET version_no = :version, stage = :stage, selected_quote = :selected,
				    approved_quote = :approved, appointment_at = :appointment
				WHERE workspace_id = :ws AND work_id = :work
				""", ws, work).param("version", state.version()).param("stage", state.stage().name())
			.param("selected", state.selectedQuote()).param("approved", state.approvedQuote())
			.param("appointment", utc(state.appointmentAt())).update();
	}

	List<Quote> quotes(long ws, long work) {
		return forWork("SELECT * FROM reg_outsourced_quote WHERE workspace_id = :ws AND work_id = :work ORDER BY revision DESC", ws, work)
			.query((r, i) -> new Quote(r.getInt("revision"), r.getString("vendor"), r.getString("contact"),
					r.getString("reference_note"), r.getString("scope_note"), r.getString("price_basis"), r.getLong("amount"),
					r.getObject("valid_through", LocalDate.class), instant(r, "proposed_at"))).list();
	}

	void addQuote(long ws, long work, int revision, QuoteInput quote) {
		forWork("""
				INSERT INTO reg_outsourced_quote (workspace_id, work_id, revision, vendor, contact, reference_note,
				    scope_note, price_basis, amount, valid_through, proposed_at)
				VALUES (:ws, :work, :revision, :vendor, :contact, :reference, :scope, :basis, :amount, :through, :proposed)
				""", ws, work).param("revision", revision).param("vendor", quote.vendor().strip())
			.param("contact", quote.contact().strip()).param("reference", Text.trimToNull(quote.reference()))
			.param("scope", quote.scope().strip()).param("basis", quote.priceBasis().strip())
			.param("amount", quote.amount()).param("through", quote.validThrough())
			.param("proposed", utc(quote.proposedAt())).update();
	}

	List<Event> events(long ws, long work) {
		return forWork("SELECT * FROM reg_outsourced_event WHERE workspace_id = :ws AND work_id = :work ORDER BY sequence_no DESC", ws, work)
			.query((r, i) -> new Event(r.getInt("sequence_no"), Action.valueOf(r.getString("action")), r.getLong("actor_id"),
					r.getString("actor_name"), r.getLong("recorded_by"), instant(r, "occurred_at"), r.getString("note"),
					r.getObject("quote_revision", Integer.class), instant(r, "appointment_at"), r.getObject("review_on", LocalDate.class),
					r.getObject("cost_version", Integer.class), r.getObject("actual", Long.class), r.getObject("spent_on", LocalDate.class),
					r.getString("receipt"))).list();
	}

	boolean awaitingEmergencyInspection(long ws, long work) {
		return forWork("""
				SELECT action FROM reg_outsourced_event WHERE workspace_id = :ws AND work_id = :work
				    AND action IN ('FINISHED', 'EMERGENCY_FINISHED') ORDER BY sequence_no DESC LIMIT 1
				""", ws, work).query(String.class).optional().filter(Action.EMERGENCY_FINISHED.name()::equals).isPresent();
	}

	void addEvent(WorkspaceContext ctx, long work, Event event) {
		forWork("""
				INSERT INTO reg_outsourced_event (workspace_id, work_id, sequence_no, action, actor_id, actor_name,
				    recorded_by, occurred_at, note, quote_revision, appointment_at, review_on, cost_version, actual, spent_on, receipt)
				VALUES (:ws, :work, :sequence, :action, :actor, :name, :user, :at, :note, :quote,
				    :appointment, :review, :costVersion, :actual, :spent, :receipt)
				""", ctx.workspaceId(), work).param("sequence", event.sequence()).param("action", event.action().name())
			.param("actor", event.actorId()).param("name", event.actorName()).param("user", ctx.userId())
			.param("at", utc(event.occurredAt())).param("note", event.note()).param("quote", event.quoteRevision())
			.param("appointment", utc(event.appointmentAt())).param("review", event.reviewOn()).param("costVersion", event.costVersion())
			.param("actual", event.actual()).param("spent", event.spentOn()).param("receipt", event.receipt()).update();
	}

	private JdbcClient.StatementSpec forWork(String sql, long ws, long work) {
		return this.jdbc.sql(sql).param("ws", ws).param("work", work);
	}

	private static Instant instant(ResultSet row, String column) throws SQLException {
		var value = row.getObject(column, LocalDateTime.class);
		return value == null ? null : value.toInstant(ZoneOffset.UTC);
	}

	private static LocalDateTime utc(Instant instant) {
		return instant == null ? null : LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
	}
}
