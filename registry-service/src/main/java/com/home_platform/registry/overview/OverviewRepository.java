package com.home_platform.registry.overview;

import java.sql.ResultSet;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import com.home_platform.common.history.ChangeAction;
import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.registry.item.ItemStatus;
import com.home_platform.registry.occupancy.StaySql;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * Các câu đếm của trang tổng quan. Mỗi câu chỉ tính bản ghi chưa xoá và đi theo một index bắt đầu
 * bằng {@code workspace_id}.
 */
@Repository
public class OverviewRepository {

	/**
	 * Dòng cư trú {@code o} còn hiệu lực hôm nay: chưa xoá, đã bắt đầu, chưa kết thúc (ngày kết thúc
	 * vẫn là ngày còn ở).
	 */
	private static final String CURRENT = "o.deleted_at IS NULL AND " + StaySql.living("o");

	private final JdbcClient jdbc;

	OverviewRepository(RepositorySupport support) {
		this.jdbc = support.jdbc();
	}

	public int countPlaces(long workspaceId) {
		return count("SELECT COUNT(*) FROM reg_place WHERE workspace_id = :workspaceId AND deleted_at IS NULL",
				workspaceId);
	}

	/**
	 * Mỗi loại có ít nhất một địa điểm: tổng số, và số địa điểm có người đang ở. Theo
	 * {@code sort_order} rồi tên của loại.
	 */
	public List<PlaceTypeCount> placeTypeCounts(long workspaceId, LocalDate today) {
		return this.jdbc.sql("SELECT t.id, t.name, COUNT(*) AS total, SUM(EXISTS (SELECT 1 FROM reg_occupancy o "
				+ "JOIN reg_person pe ON pe.workspace_id = o.workspace_id AND pe.id = o.person_id "
				+ "WHERE o.workspace_id = p.workspace_id AND o.place_id = p.id AND pe.deleted_at IS NULL AND "
				+ CURRENT + ")) AS occupied FROM reg_place p "
				+ "JOIN reg_place_type t ON t.workspace_id = p.workspace_id AND t.id = p.place_type_id "
				+ "WHERE p.workspace_id = :workspaceId AND p.deleted_at IS NULL "
				+ "GROUP BY t.id, t.name, t.sort_order ORDER BY t.sort_order, t.name, t.id")
			.param("workspaceId", workspaceId)
			.param("today", today)
			.query((rs, rowNum) -> new PlaceTypeCount(rs.getLong("id"), rs.getString("name"), rs.getInt("total"),
					rs.getInt("occupied")))
			.list();
	}

	public int countPeople(long workspaceId) {
		return count("SELECT COUNT(*) FROM reg_person WHERE workspace_id = :workspaceId AND deleted_at IS NULL",
				workspaceId);
	}

	/** Số người khác nhau đang ở một địa điểm chưa xoá; ở hai chỗ vẫn là một người. */
	public int countPeopleLiving(long workspaceId, LocalDate today) {
		return this.jdbc.sql("SELECT COUNT(DISTINCT o.person_id) FROM reg_occupancy o "
				+ "JOIN reg_person pe ON pe.workspace_id = o.workspace_id AND pe.id = o.person_id "
				+ "JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id "
				+ "WHERE o.workspace_id = :workspaceId AND pe.deleted_at IS NULL AND p.deleted_at IS NULL AND "
				+ CURRENT)
			.param("workspaceId", workspaceId)
			.param("today", today)
			.query(Integer.class)
			.single();
	}

	/** Số món chưa xoá theo trạng thái; trạng thái không có món nào vẫn có khoá, giá trị 0. */
	public Map<ItemStatus, Integer> countItemsByStatus(long workspaceId) {
		Map<ItemStatus, Integer> counts = new EnumMap<>(ItemStatus.class);
		for (ItemStatus status : ItemStatus.values()) {
			counts.put(status, 0);
		}
		this.jdbc.sql("SELECT status, COUNT(*) AS total FROM reg_item "
				+ "WHERE workspace_id = :workspaceId AND deleted_at IS NULL GROUP BY status")
			.param("workspaceId", workspaceId)
			.query((rs, rowNum) -> counts.put(ItemStatus.valueOf(rs.getString("status")), rs.getInt("total")))
			.list();
		return counts;
	}

	/** Dòng cư trú {@code o} đang ở, kết thúc từ {@code :today} tới {@code :last}, người và địa điểm chưa xoá. */
	private static final String ENDING_SOON = "FROM reg_occupancy o "
			+ "JOIN reg_person pe ON pe.workspace_id = o.workspace_id AND pe.id = o.person_id "
			+ "JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id "
			+ "WHERE o.workspace_id = :workspaceId AND pe.deleted_at IS NULL AND p.deleted_at IS NULL AND " + CURRENT
			+ " AND o.end_date BETWEEN :today AND :last";

	/** Số người sắp chuyển đi: đang ở, ngày kết thúc từ {@code today} tới {@code last}. */
	public int countEndingSoon(long workspaceId, LocalDate today, LocalDate last) {
		return this.jdbc.sql("SELECT COUNT(*) " + ENDING_SOON)
			.param("workspaceId", workspaceId)
			.param("today", today)
			.param("last", last)
			.query(Integer.class)
			.single();
	}

	/** Tối đa {@code limit} người sắp chuyển đi, ngày kết thúc gần nhất trước, rồi theo tên. */
	public List<EndingSoonRow> endingSoon(long workspaceId, LocalDate today, LocalDate last, int limit) {
		return this.jdbc.sql("SELECT o.id, o.person_id, pe.full_name, o.place_id, p.name, o.end_date " + ENDING_SOON
				+ " ORDER BY o.end_date, pe.full_name, o.id LIMIT :limit")
			.param("workspaceId", workspaceId)
			.param("today", today)
			.param("last", last)
			.param("limit", limit)
			.query((rs, rowNum) -> new EndingSoonRow(rs.getLong("id"), rs.getLong("person_id"),
					rs.getString("full_name"), rs.getLong("place_id"), rs.getString("name"),
					rs.getObject("end_date", LocalDate.class)))
			.list();
	}

	private int count(String sql, long workspaceId) {
		return this.jdbc.sql(sql).param("workspaceId", workspaceId).query(Integer.class).single();
	}


	/** Năm hàng đợi của vận hành cư trú trong một câu (spec Đợt 13, H15). */
	public StayOpsResponse stayOps(long workspaceId, LocalDate today, LocalDate soon) {
		String stays = "SELECT COUNT(*) FROM reg_occupancy o JOIN reg_person pe ON pe.workspace_id = o.workspace_id "
				+ "AND pe.id = o.person_id JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id "
				+ "WHERE o.workspace_id = :workspaceId AND o.deleted_at IS NULL AND pe.deleted_at IS NULL "
				+ "AND p.deleted_at IS NULL AND ";
		return this.jdbc.sql("SELECT (" + stays + "o.stage = 'PLANNED' AND o.start_date BETWEEN :today AND :soon) "
				+ "AS arriving_soon, (" + stays + "o.stage = 'PLANNED' AND o.start_date < :today) AS overdue_arrivals, ("
				+ stays + "o.stage = 'ACTIVE' AND o.end_date < :today) AS overdue_returns, "
				+ "(SELECT COUNT(*) FROM reg_handover_line l JOIN reg_handover h ON h.workspace_id = l.workspace_id "
				+ "AND h.id = l.handover_id JOIN reg_occupancy o ON o.workspace_id = h.workspace_id "
				+ "AND o.id = h.occupancy_id JOIN reg_person pe ON pe.workspace_id = o.workspace_id "
				+ "AND pe.id = o.person_id JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id "
				+ "WHERE l.workspace_id = :workspaceId AND l.deleted_at IS NULL AND h.deleted_at IS NULL "
				+ "AND o.deleted_at IS NULL AND pe.deleted_at IS NULL AND p.deleted_at IS NULL "
				+ "AND h.status = 'CONFIRMED' AND l.follow_status = 'OPEN') AS open_issues, "
				+ "(SELECT COUNT(DISTINCT r.place_id) FROM reg_place_prep r JOIN reg_place p "
				+ "ON p.workspace_id = r.workspace_id AND p.id = r.place_id WHERE r.workspace_id = :workspaceId "
				+ "AND r.deleted_at IS NULL AND r.cleared_on IS NULL AND p.deleted_at IS NULL) AS places_needing_prep")
			.param("workspaceId", workspaceId)
			.param("today", today)
			.param("soon", soon)
			.query((rs, rowNum) -> new StayOpsResponse(rs.getInt("arriving_soon"), rs.getInt("overdue_arrivals"),
					rs.getInt("overdue_returns"), rs.getInt("open_issues"), rs.getInt("places_needing_prep")))
			.single();
	}

	/**
	 * Số version theo ngày và hành động, từ đầu ngày {@code first} tới hết ngày {@code last} theo
	 * {@code zone}; mỗi ngày một dòng (cả ngày không có gì), cũ trước. Chia ngày ở Java chứ không ở SQL
	 * để đúng với mọi múi giờ; đi theo index {@code (workspace_id, changed_at)}.
	 */
	public List<DayActivity> activityByDay(long workspaceId, LocalDate first, LocalDate last, ZoneId zone) {
		Map<LocalDate, int[]> counts = new TreeMap<>();
		for (LocalDate day = first; !day.isAfter(last); day = day.plusDays(1)) {
			counts.put(day, new int[4]);
		}
		this.jdbc.sql("SELECT action, changed_at FROM reg_entity_version WHERE workspace_id = :workspaceId "
				+ "AND changed_at >= :from AND changed_at < :to")
			.param("workspaceId", workspaceId)
			.param("from", LocalDateTime.ofInstant(first.atStartOfDay(zone).toInstant(), ZoneOffset.UTC))
			.param("to", LocalDateTime.ofInstant(last.plusDays(1).atStartOfDay(zone).toInstant(), ZoneOffset.UTC))
			.query((ResultSet rs) -> {
				LocalDate day = LocalDate.ofInstant(rs.getObject("changed_at", LocalDateTime.class).toInstant(ZoneOffset.UTC),
						zone);
				int[] perAction = counts.get(day);
				if (perAction != null) {
					perAction[switch (ChangeAction.valueOf(rs.getString("action"))) {
						case CREATE -> 0;
						case UPDATE -> 1;
						case DELETE -> 2;
						case RESTORE -> 3;
					}]++;
				}
			});
		return counts.entrySet()
			.stream()
			.map((entry) -> new DayActivity(entry.getKey(), entry.getValue()[0], entry.getValue()[1], entry.getValue()[2],
					entry.getValue()[3]))
			.toList();
	}

}
