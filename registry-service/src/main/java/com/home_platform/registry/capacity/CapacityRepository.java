package com.home_platform.registry.capacity;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.registry.occupancy.StaySql;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Các câu đọc về sức chứa và chỗ trống. Chỉ đọc; không ghi gì. */
@Repository
public class CapacityRepository {

	private final JdbcClient jdbc;

	CapacityRepository(RepositorySupport support) {
		this.jdbc = support.jdbc();
	}

	/**
	 * Các lượt chưa xoá, của người chưa xoá, tại một địa điểm, giữ chỗ ở ít nhất một ngày trong khoảng
	 * {@code from} tới {@code to} ({@link StaySql#holdingBetween}). Lượt đã nhận mà quá hạn trả
	 * thành lượt không có ngày cuối. Index {@code (workspace_id, place_id, end_date, start_date)}.
	 * @param to {@code null} là không có ngày cuối
	 * @param excludeId dòng cư trú bỏ qua (dòng đang sửa); {@code null} là không bỏ dòng nào
	 */
	List<Stay> stays(long workspaceId, long placeId, LocalDate from, LocalDate to, Long excludeId, LocalDate today) {
		return this.jdbc.sql("SELECT o.person_id, o.stage, o.start_date, o.end_date FROM reg_occupancy o "
				+ "JOIN reg_person pe ON pe.workspace_id = o.workspace_id AND pe.id = o.person_id "
				+ "WHERE o.workspace_id = :workspaceId AND o.place_id = :placeId AND o.deleted_at IS NULL "
				+ "AND pe.deleted_at IS NULL AND " + StaySql.holdingBetween("o")
				+ " AND (:excludeId IS NULL OR o.id <> :excludeId)")
			.param("workspaceId", workspaceId)
			.param("placeId", placeId)
			.param("from", from)
			.param("to", to)
			.param("today", today)
			.param("excludeId", excludeId)
			.query((rs, rowNum) -> stay(rs, today))
			.list();
	}

	/** Một dòng thành {@link Stay}; lượt đã nhận quá hạn trả giữ chỗ không giới hạn (spec Đợt 13, H4). */
	private static Stay stay(ResultSet rs, LocalDate today) throws SQLException {
		LocalDate end = rs.getObject("end_date", LocalDate.class);
		if ("ACTIVE".equals(rs.getString("stage")) && end != null && end.isBefore(today)) {
			end = null;
		}
		return new Stay(rs.getLong("person_id"), rs.getObject("start_date", LocalDate.class), end);
	}

	/**
	 * Các lượt giữ chỗ trong khoảng {@code from} tới {@code to} tại từng địa điểm trong {@code placeIds}, như
	 * {@link #stays} nhưng cho nhiều địa điểm một lần.
	 */
	Map<Long, List<Stay>> holdingStays(long workspaceId, Collection<Long> placeIds, LocalDate from, LocalDate to,
			LocalDate today) {
		Map<Long, List<Stay>> byPlace = new HashMap<>();
		if (placeIds.isEmpty()) {
			return byPlace;
		}
		this.jdbc.sql("SELECT o.place_id, o.person_id, o.stage, o.start_date, o.end_date FROM reg_occupancy o "
				+ "JOIN reg_person pe ON pe.workspace_id = o.workspace_id AND pe.id = o.person_id "
				+ "WHERE o.workspace_id = :workspaceId AND o.place_id IN (:ids) AND o.deleted_at IS NULL "
				+ "AND pe.deleted_at IS NULL AND " + StaySql.holdingBetween("o"))
			.param("workspaceId", workspaceId)
			.param("ids", placeIds)
			.param("from", from)
			.param("to", to)
			.param("today", today)
			.query((rs, rowNum) -> byPlace.computeIfAbsent(rs.getLong("place_id"), id -> new ArrayList<>())
				.add(stay(rs, today)))
			.list();
		return byPlace;
	}

}
