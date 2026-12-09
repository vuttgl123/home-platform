package com.home_platform.registry.occupancy;

import java.time.LocalDate;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import org.springframework.stereotype.Repository;

@Repository
public class OccupancyRepository extends WorkspaceRepository<Occupancy> {

	OccupancyRepository(RepositorySupport support) {
		super(support, "reg_occupancy", Occupancy.class);
	}

	/** Đang ở hôm nay (spec Đợt 13, H4). */
	private static final String CURRENT = StaySql.living("");

	/**
	 * Cư trú ở một địa điểm theo trạng thái. Đang ở và sắp đến: theo ngày bắt đầu; đã rời: ngày
	 * kết thúc gần nhất trước. Index (workspace_id, place_id, end_date, start_date).
	 */
	public CursorPage<Occupancy> atPlace(long workspaceId, long placeId, OccupancyStatus status, LocalDate today,
			CursorRequest page) {
		Map<String, Object> params = Map.of("placeId", placeId, "today", today);
		return switch (status) {
			case CURRENT -> keyset().where("place_id = :placeId AND " + CURRENT, params)
				.orderBy("start_date")
				.fetch(workspaceId, page);
			case UPCOMING -> keyset()
				.where("place_id = :placeId AND (stage = 'PLANNED' OR (stage = 'RECORDED' AND start_date > :today))",
						params)
				.orderBy("start_date")
				.fetch(workspaceId, page);
			case PAST -> keyset()
				.where("place_id = :placeId AND stage IN ('RECORDED', 'ENDED') AND end_date < :today", params)
				.orderByDesc("end_date")
				.fetch(workspaceId, page);
			case CANCELLED -> keyset().where("place_id = :placeId AND stage = 'CANCELLED'", params)
				.orderByDesc("start_date")
				.fetch(workspaceId, page);
		};
	}

	/** Người đang ở tại địa điểm có {@code path} này hoặc bất kỳ hậu duệ chưa xoá nào của nó; theo ngày bắt đầu. */
	public CursorPage<Occupancy> currentInSubtree(long workspaceId, String rootPath, LocalDate today,
			CursorRequest page) {
		return keyset()
			.where("place_id IN (SELECT p.id FROM reg_place p WHERE p.workspace_id = :workspaceId "
					+ "AND p.path LIKE :subtreePrefix AND p.deleted_at IS NULL) AND " + CURRENT,
					Map.of("subtreePrefix", rootPath + "%", "today", today))
			.orderBy("start_date")
			.fetch(workspaceId, page);
	}

	/** Mọi dòng chưa xoá của một người, mới nhất trước. Index (workspace_id, person_id, start_date). */
	public CursorPage<Occupancy> ofPerson(long workspaceId, long personId, CursorRequest page) {
		return keyset().where("person_id = :personId", Map.of("personId", personId))
			.orderByDesc("start_date")
			.fetch(workspaceId, page);
	}

	/**
	 * Tối đa {@code limit} lần ở chưa xoá của người chưa xoá tại một địa điểm, mọi trạng thái, ngày bắt
	 * đầu mới nhất trước. Index (workspace_id, place_id, end_date, start_date).
	 */
	public List<Occupancy> latestAtPlace(long workspaceId, long placeId, int limit) {
		return latest("place_id = :ownerId AND EXISTS (SELECT 1 FROM reg_person pe WHERE pe.workspace_id = "
				+ "reg_occupancy.workspace_id AND pe.id = reg_occupancy.person_id AND pe.deleted_at IS NULL)",
				workspaceId, placeId, limit);
	}

	/**
	 * Tối đa {@code limit} lần ở chưa xoá của một người tại địa điểm chưa xoá, mọi trạng thái, ngày bắt
	 * đầu mới nhất trước. Index (workspace_id, person_id, start_date).
	 */
	public List<Occupancy> latestOfPerson(long workspaceId, long personId, int limit) {
		return latest("person_id = :ownerId AND EXISTS (SELECT 1 FROM reg_place p WHERE p.workspace_id = "
				+ "reg_occupancy.workspace_id AND p.id = reg_occupancy.place_id AND p.deleted_at IS NULL)",
				workspaceId, personId, limit);
	}

	private List<Occupancy> latest(String condition, long workspaceId, long ownerId, int limit) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_occupancy WHERE workspace_id = :workspaceId "
				+ "AND deleted_at IS NULL AND stage <> 'CANCELLED' AND " + condition
				+ " ORDER BY start_date DESC, id DESC LIMIT :limit")
			.param("workspaceId", workspaceId)
			.param("ownerId", ownerId)
			.param("limit", limit)
			.query(rowMapper())
			.list();
	}

	/** Những nơi một người đang ở, theo ngày bắt đầu. */
	public List<Occupancy> currentOfPerson(long workspaceId, long personId, LocalDate today) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_occupancy WHERE workspace_id = :workspaceId "
				+ "AND person_id = :personId AND deleted_at IS NULL AND " + CURRENT + " ORDER BY start_date, id")
			.param("workspaceId", workspaceId)
			.param("personId", personId)
			.param("today", today)
			.query(rowMapper())
			.list();
	}

	/**
	 * Người này đã có lượt chưa xoá nào ở địa điểm này giữ chỗ giao với {@code [start, end]} chưa
	 * ({@code end} trống là vô hạn; giữ chỗ theo {@link StaySql#holdingBetween}, lượt đã hủy không
	 * tính), không kể dòng {@code excludeId}. Index (workspace_id, person_id, start_date).
	 */
	public boolean overlaps(long workspaceId, long personId, long placeId, LocalDate start, LocalDate end,
			long excludeId, LocalDate today) {
		return jdbc().sql("SELECT EXISTS (SELECT 1 FROM reg_occupancy WHERE workspace_id = :workspaceId "
				+ "AND person_id = :personId AND place_id = :placeId AND deleted_at IS NULL AND id <> :excludeId "
				+ "AND " + StaySql.holdingBetween("") + ")")
			.param("workspaceId", workspaceId)
			.param("personId", personId)
			.param("placeId", placeId)
			.param("excludeId", excludeId)
			.param("from", start)
			.param("to", end)
			.param("today", today)
			.query(Integer.class)
			.single() == 1;
	}

	/** Lượt sau của từng dòng trong {@code ids}: lượt chưa xoá có {@code previous_id} trỏ về dòng đó. */
	public Map<Long, Long> nextIds(long workspaceId, Collection<Long> ids) {
		Map<Long, Long> next = new HashMap<>();
		if (ids.isEmpty()) {
			return next;
		}
		jdbc().sql("SELECT previous_id, id FROM reg_occupancy WHERE workspace_id = :workspaceId "
				+ "AND previous_id IN (:ids) AND deleted_at IS NULL")
			.param("workspaceId", workspaceId)
			.param("ids", ids)
			.query((rs, rowNum) -> next.put(rs.getLong("previous_id"), rs.getLong("id")))
			.list();
		return next;
	}

	/** Lượt có biên bản đã xác nhận: không xoá được, phải đính chính (spec Đợt 13, H8). */
	public boolean hasConfirmedHandover(long workspaceId, long id) {
		return jdbc().sql("SELECT EXISTS (SELECT 1 FROM reg_handover WHERE workspace_id = :workspaceId "
				+ "AND occupancy_id = :id AND status = 'CONFIRMED' AND deleted_at IS NULL)")
			.param("workspaceId", workspaceId)
			.param("id", id)
			.query(Integer.class)
			.single() == 1;
	}

	/** Trong {@code ids}, những lượt đang có biên bản trả nháp (cảnh báo chờ xác minh trả, H6). */
	public Set<Long> withDraftCheckOut(long workspaceId, Collection<Long> ids) {
		if (ids.isEmpty()) {
			return Set.of();
		}
		return new HashSet<>(jdbc().sql("SELECT DISTINCT occupancy_id FROM reg_handover WHERE "
				+ "workspace_id = :workspaceId AND occupancy_id IN (:ids) AND kind = 'CHECK_OUT' "
				+ "AND status = 'DRAFT' AND deleted_at IS NULL")
			.param("workspaceId", workspaceId)
			.param("ids", ids)
			.query(Long.class)
			.list());
	}

}
