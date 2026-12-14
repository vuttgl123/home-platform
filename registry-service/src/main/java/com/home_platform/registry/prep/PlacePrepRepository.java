package com.home_platform.registry.prep;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import org.springframework.stereotype.Repository;

@Repository
public class PlacePrepRepository extends WorkspaceRepository<PlacePrep> {

	PlacePrepRepository(RepositorySupport support) {
		super(support, "reg_place_prep", PlacePrep.class);
	}

	/** Điều kiện của một địa điểm: điều kiện mở trước, rồi theo lúc tạo. */
	public List<PlacePrep> ofPlace(long workspaceId, long placeId, boolean all) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_place_prep WHERE workspace_id = :workspaceId "
				+ "AND place_id = :placeId AND deleted_at IS NULL" + (all ? "" : " AND cleared_on IS NULL")
				+ " ORDER BY cleared_on IS NOT NULL, id")
			.param("workspaceId", workspaceId)
			.param("placeId", placeId)
			.query(rowMapper())
			.list();
	}

	/** Trong {@code placeIds}, những địa điểm còn điều kiện chưa xong. */
	public Set<Long> openAmong(long workspaceId, Collection<Long> placeIds) {
		if (placeIds.isEmpty()) {
			return Set.of();
		}
		return new HashSet<>(jdbc().sql("SELECT DISTINCT place_id FROM reg_place_prep WHERE workspace_id = :workspaceId "
				+ "AND place_id IN (:ids) AND cleared_on IS NULL AND deleted_at IS NULL")
			.param("workspaceId", workspaceId)
			.param("ids", placeIds)
			.query(Long.class)
			.list());
	}

	List<PlacePrep> openConditions(long workspaceId, Collection<Long> placeIds) {
		if (placeIds.isEmpty()) return List.of();
		return jdbc().sql("SELECT " + columns() + " FROM reg_place_prep WHERE workspace_id = :workspaceId"
				+ " AND place_id IN (:ids) AND cleared_on IS NULL AND deleted_at IS NULL"
				+ " ORDER BY due_on IS NULL, due_on, id")
			.param("workspaceId", workspaceId).param("ids", placeIds).query(rowMapper()).list();
	}

	/** Địa điểm còn điều kiện chưa xong. Index {@code (workspace_id, place_id, cleared_on)}. */
	public boolean hasOpen(long workspaceId, long placeId) {
		return jdbc().sql("SELECT EXISTS (SELECT 1 FROM reg_place_prep WHERE workspace_id = :workspaceId "
				+ "AND place_id = :placeId AND cleared_on IS NULL AND deleted_at IS NULL)")
			.param("workspaceId", workspaceId)
			.param("placeId", placeId)
			.query(Integer.class)
			.single() == 1;
	}

}
