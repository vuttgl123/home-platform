package com.home_platform.registry.handover;

import java.util.Optional;

import com.home_platform.common.json.StorageJson;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class HandoverRevisionRepository {

	private final JdbcClient jdbc;
	private final StorageJson json;

	HandoverRevisionRepository(JdbcClient jdbc, StorageJson json) {
		this.jdbc = jdbc;
		this.json = json;
	}

	void archive(long workspaceId, HandoverResponse handover) {
		this.jdbc.sql("""
				INSERT INTO reg_handover_revision (workspace_id, handover_id, version_no, snapshot)
				VALUES (:ws, :id, :version, :snapshot)
				""").param("ws", workspaceId).param("id", handover.id()).param("version", handover.version())
			.param("snapshot", this.json.write(handover)).update();
	}

	Optional<HandoverResponse> find(long ws, long handover, int version) {
		return this.jdbc.sql("""
				SELECT snapshot FROM reg_handover_revision
				WHERE workspace_id = :ws AND handover_id = :id AND version_no = :version
				""").param("ws", ws).param("id", handover).param("version", version)
			.query((row, ignored) -> this.json.<HandoverResponse>read(row.getString("snapshot"), HandoverResponse.class)).optional();
	}
}
