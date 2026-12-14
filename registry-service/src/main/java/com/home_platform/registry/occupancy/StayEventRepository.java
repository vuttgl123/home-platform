package com.home_platform.registry.occupancy;

import java.util.List;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import org.springframework.stereotype.Repository;

/** Nhật ký lượt (spec Đợt 13, H11): chỉ thêm và đọc. */
@Repository
public class StayEventRepository extends WorkspaceRepository<StayEvent> {

	StayEventRepository(RepositorySupport support) {
		super(support, "reg_stay_event", StayEvent.class);
	}

	/** Mọi dòng của một lượt, cũ nhất trước ({@code id} tăng theo thời gian). */
	public List<StayEvent> ofStay(long workspaceId, long occupancyId) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_stay_event WHERE workspace_id = :workspaceId "
				+ "AND occupancy_id = :occupancyId AND deleted_at IS NULL ORDER BY id")
			.param("workspaceId", workspaceId)
			.param("occupancyId", occupancyId)
			.query(rowMapper())
			.list();
	}

}
