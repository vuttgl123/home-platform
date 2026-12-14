package com.home_platform.registry.cost;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.home_platform.common.jdbc.RepositorySupport;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * Các câu cộng tiền. Câu nào cũng đọc từ cùng một tập "khoản chi" ({@link #SPENDING}), nên Tổng quan, trang
 * Chi phí và trang món đồ không lệch nhau. Chỉ đọc; không ghi gì.
 */
@Repository
public class CostRepository {

	/**
	 * Mỗi dòng một khoản chi của món chưa xoá: tiền mua, hoặc một dòng bảo trì chưa xoá (spec Đợt 12, C3, C4).
	 * Giá, chi phí trống thì không phải khoản chi. {@code spent_on} trống là không rõ ngày.
	 */
	private static final String SPENDING = " FROM (SELECT 'PURCHASE' AS kind, i.id AS item_id, i.category_id, p.path, "
			+ "p.deleted_at AS place_deleted_at, COALESCE(i.purchased_on, i.placed_at) AS spent_on, "
			+ "i.purchase_price AS amount FROM reg_item i "
			+ "JOIN reg_place p ON p.workspace_id = i.workspace_id AND p.id = i.place_id "
			+ "WHERE i.workspace_id = :workspaceId AND i.deleted_at IS NULL AND i.purchase_price IS NOT NULL "
			+ "UNION ALL SELECT m.kind, i.id, i.category_id, p.path, p.deleted_at, m.done_on, m.cost "
			+ "FROM reg_maintenance m JOIN reg_item i ON i.workspace_id = m.workspace_id AND i.id = m.item_id "
			+ "LEFT JOIN reg_work_cost c ON c.workspace_id = m.workspace_id AND c.maintenance_id = m.id "
			+ "JOIN reg_place p ON p.workspace_id = i.workspace_id AND p.id = COALESCE(c.place_id, i.place_id) "
			+ "WHERE m.workspace_id = :workspaceId AND m.deleted_at IS NULL AND i.deleted_at IS NULL "
			+ "AND m.cost IS NOT NULL "
			+ "UNION ALL SELECT 'OPERATION', NULL, NULL, p.path, p.deleted_at, c.spent_on, c.actual "
			+ "FROM reg_work_cost c JOIN reg_place p ON p.workspace_id = c.workspace_id AND p.id = c.place_id "
			+ "JOIN reg_work_item w ON w.workspace_id = c.workspace_id AND w.id = c.work_id AND w.deleted_at IS NULL "
			+ "WHERE c.workspace_id = :workspaceId AND c.maintenance_id IS NULL AND c.actual IS NOT NULL) s ";

	/** Ba cột tổng; không có dòng nào thì {@code NULL}, đọc ra 0. */
	private static final String SUMS = "SUM(CASE WHEN s.kind = 'PURCHASE' THEN s.amount ELSE 0 END) AS purchase, "
			+ "SUM(CASE WHEN s.kind = 'REPAIR' THEN s.amount ELSE 0 END) AS repair, "
			+ "SUM(CASE WHEN s.kind = 'SERVICE' THEN s.amount ELSE 0 END) AS service, "
			+ "SUM(CASE WHEN s.kind = 'OPERATION' THEN s.amount ELSE 0 END) AS operation";

	private final JdbcClient jdbc;

	CostRepository(RepositorySupport support) {
		this.jdbc = support.jdbc();
	}

	/** Tổng của kỳ. */
	CostAmounts totals(long workspaceId, CostFilter filter) {
		return select(SUMS, workspaceId, filter, "").query((rs, rowNum) -> amounts(rs)).single();
	}

	/** Tổng theo tháng ({@code "2026-01"}) hay năm ({@code "2026"}); chỉ những tháng, năm có khoản chi. */
	Map<String, CostAmounts> byPeriod(long workspaceId, CostFilter filter, CostUnit unit) {
		String period = switch (unit) {
			case MONTH -> "DATE_FORMAT(s.spent_on, '%Y-%m')";
			case YEAR -> "DATE_FORMAT(s.spent_on, '%Y')";
		};
		return grouped(select(period + " AS period, " + SUMS, workspaceId, filter,
				" AND s.spent_on IS NOT NULL GROUP BY period"), rs -> rs.getString("period"));
	}

	/**
	 * Tổng theo địa điểm ngay bên trong {@code filter.rootPath()}, kể cả đồ ở sâu hơn. Khoá là {@code id} của nơi
	 * đó; chuỗi rỗng là đồ đặt thẳng ở địa điểm đang xem.
	 */
	Map<String, CostAmounts> byChildPlace(long workspaceId, CostFilter filter) {
		return grouped(select("SUBSTRING_INDEX(SUBSTRING(s.path, CHAR_LENGTH(:rootPath) + 1), '/', 1) AS child, " + SUMS,
				workspaceId, filter, " GROUP BY child"), rs -> rs.getString("child"));
	}

	/** Tối đa {@code limit} món có tổng lớn hơn 0, nhiều nhất trước, cùng tổng thì theo {@code id}. */
	List<CostItemRow> topItems(long workspaceId, CostFilter filter, int limit) {
		Map<Long, CostAmounts> found = new HashMap<>();
		List<Long> ids = select("s.item_id, " + SUMS, workspaceId, filter,
				" AND s.item_id IS NOT NULL GROUP BY s.item_id HAVING SUM(s.amount) > 0 ORDER BY SUM(s.amount) DESC, s.item_id LIMIT " + limit)
			.query((rs, rowNum) -> {
				found.put(rs.getLong("item_id"), amounts(rs));
				return rs.getLong("item_id");
			})
			.list();
		if (ids.isEmpty()) {
			return List.of();
		}
		Map<Long, CostItemRow> rows = new HashMap<>();
		this.jdbc.sql("SELECT i.id, i.code, i.name, i.place_id, p.name AS place_name, i.removed_at IS NOT NULL AS removed "
				+ "FROM reg_item i JOIN reg_place p ON p.workspace_id = i.workspace_id AND p.id = i.place_id "
				+ "WHERE i.workspace_id = :workspaceId AND i.id IN (:ids)")
			.param("workspaceId", workspaceId)
			.param("ids", ids)
			.query((ResultSet rs) -> {
				CostAmounts sums = found.get(rs.getLong("id"));
				rows.put(rs.getLong("id"),
						new CostItemRow(rs.getLong("id"), rs.getString("code"), rs.getString("name"),
								rs.getLong("place_id"), rs.getString("place_name"), rs.getBoolean("removed"),
								sums.purchase(), sums.repair(), sums.service(), sums.total()));
			});
		return ids.stream().map(rows::get).toList();
	}

	/** Dòng của các địa điểm {@code ids} với tổng trong {@code sums}; không theo thứ tự nào. */
	List<CostPlaceRow> placeRows(long workspaceId, Collection<Long> ids, Map<Long, CostAmounts> sums) {
		if (ids.isEmpty()) {
			return List.of();
		}
		return this.jdbc.sql("SELECT p.id, p.code, p.name, t.name AS type_name, EXISTS (SELECT 1 FROM reg_place c "
				+ "WHERE c.workspace_id = p.workspace_id AND c.parent_id = p.id AND c.deleted_at IS NULL) AS has_children "
				+ "FROM reg_place p JOIN reg_place_type t ON t.workspace_id = p.workspace_id AND t.id = p.place_type_id "
				+ "WHERE p.workspace_id = :workspaceId AND p.id IN (:ids)")
			.param("workspaceId", workspaceId)
			.param("ids", ids)
			.query((rs, rowNum) -> {
				CostAmounts amounts = sums.get(rs.getLong("id"));
				return new CostPlaceRow(rs.getLong("id"), rs.getString("code"), rs.getString("name"),
						rs.getString("type_name"), rs.getBoolean("has_children"), amounts.purchase(), amounts.repair(),
						amounts.service(), amounts.operation(), amounts.total());
			})
			.list();
	}

	/** Món có giá mua lớn hơn 0 mà không rõ ngày; kỳ của {@code filter} không tính. */
	UndatedPurchases undated(long workspaceId, CostFilter filter) {
		CostFilter allTime = new CostFilter(new CostPeriod(null, null), filter.rootPath(), filter.categoryId());
		return select("COUNT(*) AS items, SUM(s.amount) AS amount", workspaceId, allTime,
				" AND s.spent_on IS NULL AND s.amount > 0")
			.query((rs, rowNum) -> new UndatedPurchases(rs.getInt("items"), rs.getLong("amount")))
			.single();
	}

	/** Ngày của khoản chi đầu tiên và cuối cùng trong bộ lọc; trống khi chưa có khoản nào có ngày. */
	Optional<SpendingDays> spendingDays(long workspaceId, CostFilter filter) {
		return select("MIN(s.spent_on) AS first_day, MAX(s.spent_on) AS last_day", workspaceId, filter,
				" AND s.amount > 0 HAVING first_day IS NOT NULL")
			.query((rs, rowNum) -> new SpendingDays(rs.getObject("first_day", LocalDate.class),
					rs.getObject("last_day", LocalDate.class)))
			.optional();
	}

	/** Tổng mọi lúc của một món, kể cả khi nơi đặt nó đã xoá. */
	CostAmounts ofItem(long workspaceId, long itemId) {
		return this.jdbc.sql("SELECT " + SUMS + SPENDING + "WHERE s.item_id = :itemId")
			.param("workspaceId", workspaceId)
			.param("itemId", itemId)
			.query((rs, rowNum) -> amounts(rs))
			.single();
	}

	/** {@code SELECT columns} trên các khoản chi qua bộ lọc, ở địa điểm chưa xoá; {@code tail} nối sau {@code WHERE}. */
	private JdbcClient.StatementSpec select(String columns, long workspaceId, CostFilter filter, String tail) {
		StringBuilder where = new StringBuilder("WHERE s.place_deleted_at IS NULL AND s.path LIKE CONCAT(:rootPath, '%')");
		Map<String, Object> params = new HashMap<>();
		params.put("workspaceId", workspaceId);
		params.put("rootPath", filter.rootPath());
		if (filter.categoryId() != null) {
			where.append(" AND s.category_id = :categoryId");
			params.put("categoryId", filter.categoryId());
		}
		// So sánh với ngày đã loại khoản không rõ ngày; không chặn đầu nào thì chúng được giữ lại (C8).
		if (filter.period().from() != null) {
			where.append(" AND s.spent_on >= :firstDay");
			params.put("firstDay", filter.period().firstDay());
		}
		if (filter.period().to() != null) {
			where.append(" AND s.spent_on <= :lastDay");
			params.put("lastDay", filter.period().lastDay());
		}
		return this.jdbc.sql("SELECT " + columns + SPENDING + where + tail).params(params);
	}

	private static Map<String, CostAmounts> grouped(JdbcClient.StatementSpec statement, GroupKey key) {
		Map<String, CostAmounts> found = new HashMap<>();
		RowMapper<CostAmounts> row = (rs, rowNum) -> found.put(key.of(rs), amounts(rs));
		statement.query(row).list();
		return found;
	}

	private static CostAmounts amounts(ResultSet rs) throws SQLException {
		return CostAmounts.of(rs.getLong("purchase"), rs.getLong("repair"), rs.getLong("service"), rs.getLong("operation"));
	}

	/** Ngày của khoản chi đầu tiên và cuối cùng. */
	record SpendingDays(LocalDate first, LocalDate last) {
	}

	private interface GroupKey {

		String of(ResultSet rs) throws SQLException;

	}

}
