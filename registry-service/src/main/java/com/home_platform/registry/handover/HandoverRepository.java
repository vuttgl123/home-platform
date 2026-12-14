package com.home_platform.registry.handover;

import java.util.List;
import java.util.Optional;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import org.springframework.stereotype.Repository;

@Repository
public class HandoverRepository extends WorkspaceRepository<Handover> {

	HandoverRepository(RepositorySupport support) {
		super(support, "reg_handover", Handover.class);
	}

	/** Biên bản chưa xoá của một lượt: nhận trước trả, bản đã xác nhận trước nháp. */
	public List<Handover> ofStay(long workspaceId, long occupancyId) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_handover WHERE workspace_id = :workspaceId "
				+ "AND occupancy_id = :occupancyId AND deleted_at IS NULL "
				+ "ORDER BY kind = 'CHECK_OUT', status = 'DRAFT', id")
			.param("workspaceId", workspaceId)
			.param("occupancyId", occupancyId)
			.query(rowMapper())
			.list();
	}

	/** Biên bản chưa xoá của một lượt theo loại và tình trạng; mỗi cặp có tối đa một bản (H9). */
	public Optional<Handover> find(long workspaceId, long occupancyId, HandoverKind kind, HandoverStatus status) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_handover WHERE workspace_id = :workspaceId "
				+ "AND occupancy_id = :occupancyId AND kind = :kind AND status = :status AND deleted_at IS NULL "
				+ "ORDER BY id DESC LIMIT 1")
			.param("workspaceId", workspaceId)
			.param("occupancyId", occupancyId)
			.param("kind", kind.name())
			.param("status", status.name())
			.query(rowMapper())
			.optional();
	}

}
