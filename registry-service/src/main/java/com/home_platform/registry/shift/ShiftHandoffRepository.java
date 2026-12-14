package com.home_platform.registry.shift;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.json.StorageJson;
import com.home_platform.registry.shift.ShiftHandoffService.CloseRequest;
import com.home_platform.registry.shift.ShiftHandoffService.Note;
import com.home_platform.registry.shift.ShiftHandoffService.Packet;
import com.home_platform.registry.shift.ShiftHandoffService.PacketSummary;
import com.home_platform.registry.shift.ShiftHandoffService.Snapshot;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class ShiftHandoffRepository {

	private static final String SUMMARY_COLUMNS = "id, shift_on, place_id, place_name, outgoing_name, incoming_name, note, created_at";
	private final JdbcClient jdbc;
	private final StorageJson json;

	ShiftHandoffRepository(JdbcClient jdbc, StorageJson json) {
		this.jdbc = jdbc;
		this.json = json;
	}

	List<PacketSummary> list(long ws, LocalDate day, Long placeId, long before, int limit) {
		String scope = (day == null ? "" : " AND shift_on = :day") + (placeId == null ? "" : " AND place_id = :place");
		var query = this.jdbc.sql("SELECT " + SUMMARY_COLUMNS + " FROM reg_shift_handoff WHERE workspace_id = :ws AND id < :before"
				+ scope + " ORDER BY id DESC LIMIT :limit").param("ws", ws).param("before", before).param("limit", limit);
		if (day != null) query.param("day", day);
		if (placeId != null) query.param("place", placeId);
		return query.query((row, ignored) -> summary(row)).list();
	}

	Optional<Long> findByRequest(long ws, String requestId) {
		return this.jdbc.sql("SELECT id FROM reg_shift_handoff WHERE workspace_id = :ws AND request_id = :key")
			.param("ws", ws).param("key", requestId).query(Long.class).optional();
	}

	void insert(WorkspaceContext ctx, long id, CloseRequest request, String place, String outgoing, String incoming, String note, Snapshot snapshot) {
		this.jdbc.sql("""
				INSERT INTO reg_shift_handoff (workspace_id, id, shift_on, place_id, place_name, outgoing_id, outgoing_name,
				    incoming_id, incoming_name, note, snapshot, request_id, created_by)
				VALUES (:ws, :id, :day, :placeId, :placeName, :outgoing, :outgoingName, :incoming, :incomingName,
				    :note, :snapshot, :requestId, :actor)
				""").param("ws", ctx.workspaceId()).param("id", id).param("day", request.shiftOn()).param("placeId", request.placeId())
			.param("placeName", place).param("outgoing", request.outgoingId()).param("outgoingName", outgoing)
			.param("incoming", request.incomingId()).param("incomingName", incoming).param("note", note)
			.param("snapshot", this.json.write(snapshot)).param("requestId", request.requestId()).param("actor", ctx.userId()).update();
	}

	Optional<Packet> find(long ws, long id) {
		return this.jdbc.sql("SELECT " + SUMMARY_COLUMNS + ", snapshot FROM reg_shift_handoff WHERE workspace_id = :ws AND id = :id")
			.param("ws", ws).param("id", id).query((row, ignored) -> new Packet(summary(row),
				this.json.read(row.getString("snapshot"), Snapshot.class), List.of())).optional();
	}

	List<Note> notes(long ws, long id) {
		return this.jdbc.sql("""
				SELECT id, actor_name, note, created_at FROM reg_shift_handoff_note
				WHERE workspace_id = :ws AND handoff_id = :id ORDER BY id
				""").param("ws", ws).param("id", id)
			.query((row, ignored) -> new Note(row.getLong("id"), row.getString("actor_name"), row.getString("note"),
				row.getObject("created_at", LocalDateTime.class).toInstant(ZoneOffset.UTC))).list();
	}

	void addNote(WorkspaceContext ctx, long handoffId, long id, long actorId, String actorName, String note) {
		this.jdbc.sql("""
				INSERT INTO reg_shift_handoff_note (workspace_id, handoff_id, id, actor_id, actor_name, note, created_by)
				VALUES (:ws, :handoff, :id, :actor, :name, :note, :author)
				""").param("ws", ctx.workspaceId()).param("handoff", handoffId).param("id", id).param("actor", actorId)
			.param("name", actorName).param("note", note).param("author", ctx.userId()).update();
	}

	private static PacketSummary summary(ResultSet row) throws SQLException {
		return new PacketSummary(row.getLong("id"), row.getObject("shift_on", LocalDate.class),
				row.getObject("place_id", Long.class), row.getString("place_name"), row.getString("outgoing_name"),
				row.getString("incoming_name"), row.getString("note"), row.getObject("created_at", LocalDateTime.class).toInstant(ZoneOffset.UTC));
	}

}
