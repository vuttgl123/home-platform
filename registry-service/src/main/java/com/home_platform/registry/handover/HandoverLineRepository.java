package com.home_platform.registry.handover;

import java.util.Collection;
import java.util.List;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import org.springframework.stereotype.Repository;

@Repository
public class HandoverLineRepository extends WorkspaceRepository<HandoverLine> {

	HandoverLineRepository(RepositorySupport support) {
		super(support, "reg_handover_line", HandoverLine.class);
	}

	/** Mục chưa xoá của các biên bản, theo biên bản rồi theo thứ tự trong biên bản. */
	public List<HandoverLine> ofHandovers(long workspaceId, Collection<Long> handoverIds) {
		if (handoverIds.isEmpty()) {
			return List.of();
		}
		return jdbc().sql("SELECT " + columns() + " FROM reg_handover_line WHERE workspace_id = :workspaceId "
				+ "AND handover_id IN (:ids) AND deleted_at IS NULL ORDER BY handover_id, position")
			.param("workspaceId", workspaceId)
			.param("ids", handoverIds)
			.query(rowMapper())
			.list();
	}

	/** Xoá hẳn mọi mục của một nháp, trước khi ghi lại nháp; mục của nháp không có lịch sử. */
	public void deleteOfDraft(long workspaceId, long handoverId) {
		jdbc().sql("DELETE FROM reg_handover_line WHERE workspace_id = :workspaceId AND handover_id = :handoverId")
			.param("workspaceId", workspaceId)
			.param("handoverId", handoverId)
			.update();
	}

}
