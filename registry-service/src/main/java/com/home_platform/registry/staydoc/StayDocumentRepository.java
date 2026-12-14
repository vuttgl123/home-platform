package com.home_platform.registry.staydoc;

import java.util.List;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import org.springframework.stereotype.Repository;

@Repository
public class StayDocumentRepository extends WorkspaceRepository<StayDocument> {

	StayDocumentRepository(RepositorySupport support) {
		super(support, "reg_stay_document", StayDocument.class);
	}

	/** Giấy tờ chưa xoá của một lượt, mới nhất trước. */
	public List<StayDocument> ofStay(long workspaceId, long occupancyId) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_stay_document WHERE workspace_id = :workspaceId "
				+ "AND occupancy_id = :occupancyId AND deleted_at IS NULL ORDER BY id DESC")
			.param("workspaceId", workspaceId)
			.param("occupancyId", occupancyId)
			.query(rowMapper())
			.list();
	}

	/** Giấy tờ chưa xoá được thay bằng dòng {@code id}. */
	public List<StayDocument> replacedBy(long workspaceId, long id) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_stay_document WHERE workspace_id = :workspaceId "
				+ "AND replaced_by = :id AND deleted_at IS NULL FOR UPDATE")
			.param("workspaceId", workspaceId)
			.param("id", id)
			.query(rowMapper())
			.list();
	}

}
