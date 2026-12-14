package com.home_platform.registry.work;

import java.util.List;
import java.util.Collection;
import java.util.Optional;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import org.springframework.stereotype.Repository;

@Repository
class WorkRepository extends WorkspaceRepository<WorkItem> {

	WorkRepository(RepositorySupport support) {
		super(support, "reg_work_item", WorkItem.class);
	}

	/** Serialize projection, incident deduplication and work actions within a workspace. */
	void lockScope(long workspaceId) {
		jdbc().sql("INSERT INTO reg_work_scope (workspace_id) VALUES (:ws) ON DUPLICATE KEY UPDATE workspace_id = :ws")
			.param("ws", workspaceId)
			.update();
	}

	List<WorkItem> rows(long workspaceId) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_work_item WHERE workspace_id = :ws AND deleted_at IS NULL")
			.param("ws", workspaceId)
			.query(rowMapper())
			.list();
	}

	Optional<WorkItem> byIncident(long workspaceId, String key) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_work_item "
				+ "WHERE workspace_id = :ws AND incident_key = :key AND deleted_at IS NULL")
			.param("ws", workspaceId)
			.param("key", key)
			.query(rowMapper())
			.optional();
	}

	List<WorkItem> bySources(long ws, Collection<String> keys) {
		if (keys.isEmpty()) return List.of();
		return jdbc().sql("SELECT " + columns() + " FROM reg_work_item "
				+ "WHERE workspace_id = :ws AND source_key IN (:keys) AND deleted_at IS NULL")
			.param("ws", ws).param("keys", keys).query(rowMapper()).list();
	}

}
