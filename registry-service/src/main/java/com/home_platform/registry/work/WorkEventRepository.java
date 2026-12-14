package com.home_platform.registry.work;

import java.util.List;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import org.springframework.stereotype.Repository;

@Repository
class WorkEventRepository extends WorkspaceRepository<WorkEvent> {

	WorkEventRepository(RepositorySupport support) {
		super(support, "reg_work_event", WorkEvent.class);
	}

	List<WorkEvent> history(long workspaceId, long workId) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_work_event "
				+ "WHERE workspace_id = :ws AND work_id = :id ORDER BY id")
			.param("ws", workspaceId)
			.param("id", workId)
			.query(rowMapper())
			.list();
	}

}
