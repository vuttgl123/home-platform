package com.home_platform.registry.todo;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.registry.fielddef.FieldTarget;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * Các nguồn của danh sách việc (spec Đợt 8, L5): mỗi nguồn một truy vấn chỉ đọc, chỉ lấy bản ghi chưa xoá
 * (đồ thì chưa gỡ, ở địa điểm chưa xoá). Khung thời gian của từng loại do {@link TodoService} quyết.
 */
@Repository
class TodoRepository {

	/** Món chưa xoá, chưa gỡ, ở địa điểm chưa xoá; {@code i} là món, {@code p} là địa điểm của nó. */
	private static final String LIVE_ITEMS = "FROM reg_item i "
			+ "JOIN reg_place p ON p.workspace_id = i.workspace_id AND p.id = i.place_id "
			+ "WHERE i.workspace_id = :workspaceId AND i.deleted_at IS NULL AND i.removed_at IS NULL "
			+ "AND p.deleted_at IS NULL";

	private static final String ITEM_COLUMNS = "SELECT i.id, i.code, i.name, p.name AS place_name, i.updated_at, "
			+ "i.created_at, i.placed_at, i.warranty_until, i.service_every_months, "
			+ "(SELECT MAX(m.done_on) FROM reg_maintenance m WHERE m.workspace_id = i.workspace_id "
			+ "AND m.item_id = i.id AND m.kind = 'SERVICE' AND m.deleted_at IS NULL) AS last_service_on, "
			+ "(SELECT MAX(m.updated_at) FROM reg_maintenance m WHERE m.workspace_id = i.workspace_id "
			+ "AND m.item_id = i.id AND m.kind = 'SERVICE') AS service_log_changed_at ";

	/**
	 * Lượt {@code o} chưa xoá của người chưa xoá, ở địa điểm chưa xoá: nối người {@code pe}, địa điểm {@code p}
	 * và điều kiện.
	 */
	private static final String STAY_JOINS = "JOIN reg_person pe ON pe.workspace_id = o.workspace_id AND pe.id = o.person_id "
			+ "JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id "
			+ "WHERE o.workspace_id = :workspaceId AND o.deleted_at IS NULL AND pe.deleted_at IS NULL "
			+ "AND p.deleted_at IS NULL";

	private static final String LIVE_STAYS = "FROM reg_occupancy o " + STAY_JOINS;

	private static final String STAY_COLUMNS = "SELECT o.id, o.person_id, pe.full_name, p.name AS place_name, "
			+ "o.start_date, o.end_date, o.review_on, o.return_reported_at, o.updated_at, "
			+ "EXISTS (SELECT 1 FROM reg_handover h WHERE h.workspace_id = o.workspace_id "
			+ "AND h.occupancy_id = o.id AND h.kind = 'CHECK_OUT' AND h.status = 'DRAFT' "
			+ "AND h.deleted_at IS NULL) AS draft_check_out ";

	private final JdbcClient jdbc;

	TodoRepository(RepositorySupport support) {
		this.jdbc = support.jdbc();
	}

	/** Món đang hỏng. Index (workspace_id, status, name). */
	List<ItemRow> brokenItems(long workspaceId) {
		return items(workspaceId, " AND i.status = 'BROKEN'", Map.of());
	}

	/** Món có ngày hết bảo hành trong {@code [from, to]}. Index (workspace_id, warranty_until). */
	List<ItemRow> warrantiesEnding(long workspaceId, LocalDate from, LocalDate to) {
		return items(workspaceId, " AND i.warranty_until BETWEEN :from AND :to", Map.of("from", from, "to", to));
	}

	/** Món có đặt chu kỳ bảo trì; hạn kế tiếp tính ở Java. */
	List<ItemRow> scheduledItems(long workspaceId) {
		return items(workspaceId, " AND i.service_every_months IS NOT NULL", Map.of());
	}

	/** Cư trú đang có hiệu lực hôm nay, kết thúc trong {@code [today, last]}: đúng L5 của Đợt 6. */
	List<MoveOutRow> movingOut(long workspaceId, LocalDate today, LocalDate last) {
		return this.jdbc.sql("SELECT o.id, o.person_id, pe.full_name, p.name AS place_name, o.end_date, o.updated_at "
				+ "FROM reg_occupancy o "
				+ "JOIN reg_person pe ON pe.workspace_id = o.workspace_id AND pe.id = o.person_id "
				+ "JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id "
				+ "WHERE o.workspace_id = :workspaceId AND o.deleted_at IS NULL AND pe.deleted_at IS NULL "
				+ "AND p.deleted_at IS NULL AND o.stage = 'RECORDED' AND o.start_date <= :today "
				+ "AND o.end_date BETWEEN :today AND :last")
			.param("workspaceId", workspaceId)
			.param("today", today)
			.param("last", last)
			.query((rs, rowNum) -> new MoveOutRow(rs.getLong("id"), rs.getLong("person_id"), rs.getString("full_name"),
					rs.getString("place_name"), rs.getObject("end_date", LocalDate.class), instant(rs, "updated_at")))
			.list();
	}

	/** Lượt chờ nhận có ngày nhận dự kiến tới {@code last}, kể cả đã quá hạn (spec Đợt 13, H13). */
	List<StayRow> arrivals(long workspaceId, LocalDate last) {
		return stays("AND o.stage = 'PLANNED' AND o.start_date <= :last", workspaceId, last);
	}

	/** Lượt đã nhận có ngày cuối dự kiến tới {@code last}, hoặc đã báo dọn, hoặc có biên bản trả nháp. */
	List<StayRow> activeLeaving(long workspaceId, LocalDate last) {
		return stays("AND o.stage = 'ACTIVE' AND ((o.end_date IS NOT NULL AND o.end_date <= :last) "
				+ "OR o.return_reported_at IS NOT NULL OR EXISTS (SELECT 1 FROM reg_handover h "
				+ "WHERE h.workspace_id = o.workspace_id AND h.occupancy_id = o.id AND h.kind = 'CHECK_OUT' "
				+ "AND h.status = 'DRAFT' AND h.deleted_at IS NULL))", workspaceId, last);
	}

	/** Lượt chờ nhận hay đã nhận có mốc xem lại tới {@code last}. */
	List<StayRow> reviews(long workspaceId, LocalDate last) {
		return stays("AND o.stage IN ('PLANNED', 'ACTIVE') AND o.review_on <= :last", workspaceId, last);
	}

	private List<StayRow> stays(String condition, long workspaceId, LocalDate last) {
		return this.jdbc.sql(STAY_COLUMNS + LIVE_STAYS + " " + condition)
			.param("workspaceId", workspaceId)
			.param("last", last)
			.query((rs, rowNum) -> new StayRow(rs.getLong("id"), rs.getLong("person_id"), rs.getString("full_name"),
					rs.getString("place_name"), rs.getObject("start_date", LocalDate.class),
					rs.getObject("end_date", LocalDate.class), rs.getObject("review_on", LocalDate.class),
					instant(rs, "return_reported_at"), rs.getBoolean("draft_check_out"), instant(rs, "updated_at")))
			.list();
	}

	/** Giấy tờ chưa bị thay, chưa xoá, của lượt chờ nhận hay đã nhận, hết hạn tới {@code last}. */
	List<DocumentRow> expiringDocuments(long workspaceId, LocalDate last) {
		return this.jdbc.sql("SELECT d.id, o.id AS occupancy_id, pe.full_name, d.doc_type, d.ref_no, d.valid_until, "
				+ "d.updated_at FROM reg_stay_document d JOIN reg_occupancy o ON o.workspace_id = d.workspace_id "
				+ "AND o.id = d.occupancy_id "
				+ STAY_JOINS
				+ " AND d.deleted_at IS NULL AND d.replaced_by IS NULL AND o.stage IN ('PLANNED', 'ACTIVE') "
				+ "AND d.valid_until <= :last")
			.param("workspaceId", workspaceId)
			.param("last", last)
			.query((rs, rowNum) -> new DocumentRow(rs.getLong("id"), rs.getLong("occupancy_id"),
					rs.getString("full_name"), rs.getString("doc_type"), rs.getString("ref_no"),
					rs.getObject("valid_until", LocalDate.class), instant(rs, "updated_at")))
			.list();
	}

	/** Mục đang theo dõi của biên bản đã xác nhận, của lượt chưa xoá. */
	List<IssueRow> openIssues(long workspaceId) {
		return this.jdbc.sql("SELECT l.id, o.id AS occupancy_id, pe.full_name, l.label, a.full_name AS assignee_name, "
				+ "l.due_on, h.handed_on, l.created_at FROM reg_handover_line l "
				+ "JOIN reg_handover h ON h.workspace_id = l.workspace_id AND h.id = l.handover_id "
				+ "JOIN reg_occupancy o ON o.workspace_id = h.workspace_id AND o.id = h.occupancy_id "
				+ "LEFT JOIN reg_person a ON a.workspace_id = l.workspace_id AND a.id = l.assignee_id "
				+ "AND a.deleted_at IS NULL " + STAY_JOINS
				+ " AND l.deleted_at IS NULL AND h.deleted_at IS NULL AND h.status = 'CONFIRMED' "
				+ "AND l.follow_status = 'OPEN'")
			.param("workspaceId", workspaceId)
			.query((rs, rowNum) -> new IssueRow(rs.getLong("id"), rs.getLong("occupancy_id"), rs.getString("full_name"),
					rs.getString("label"), rs.getString("assignee_name"), rs.getObject("due_on", LocalDate.class),
					rs.getObject("handed_on", LocalDate.class), instant(rs, "created_at")))
			.list();
	}

	/** Điều kiện cần chuẩn bị còn mở, của địa điểm chưa xoá. */
	List<PrepRow> openPreps(long workspaceId) {
		return this.jdbc.sql("SELECT r.id, p.id AS place_id, p.name, p.code, r.reason, r.due_on, r.created_at "
				+ "FROM reg_place_prep r JOIN reg_place p ON p.workspace_id = r.workspace_id AND p.id = r.place_id "
				+ "WHERE r.workspace_id = :workspaceId AND r.deleted_at IS NULL AND r.cleared_on IS NULL "
				+ "AND p.deleted_at IS NULL")
			.param("workspaceId", workspaceId)
			.query((rs, rowNum) -> new PrepRow(rs.getLong("id"), rs.getLong("place_id"), rs.getString("name"),
					rs.getString("code"), rs.getString("reason"), rs.getObject("due_on", LocalDate.class),
					instant(rs, "created_at")))
			.list();
	}

	/**
	 * Bản ghi chưa xoá có giá trị ở mục {@code fieldKey}; chữ của giá trị trả nguyên, Java tự đọc ngày nên
	 * một giá trị gõ sai không làm hỏng cả truy vấn.
	 * @param typeId 0 là mọi bản ghi của đích; khác 0 là chỉ loại địa điểm (PLACE) hay nhóm đồ (ITEM) đó
	 */
	List<DateValueRow> dateValues(long workspaceId, FieldTarget target, long typeId, String fieldKey) {
		String value = "JSON_UNQUOTE(JSON_EXTRACT(attributes, :path))";
		String sql = switch (target) {
			case PERSON -> "SELECT id, NULL AS code, full_name AS name, " + value + " AS value FROM reg_person "
					+ "WHERE workspace_id = :workspaceId AND deleted_at IS NULL";
			case PLACE -> "SELECT id, code, name, " + value + " AS value FROM reg_place "
					+ "WHERE workspace_id = :workspaceId AND deleted_at IS NULL"
					+ ((typeId != 0) ? " AND place_type_id = :typeId" : "");
			case ITEM -> "SELECT i.id, i.code, i.name, JSON_UNQUOTE(JSON_EXTRACT(i.attributes, :path)) AS value "
					+ LIVE_ITEMS + ((typeId != 0) ? " AND i.category_id = :typeId" : "");
		};
		return this.jdbc.sql("SELECT * FROM (" + sql + ") t WHERE t.value IS NOT NULL")
			.param("workspaceId", workspaceId)
			.param("path", "$." + fieldKey)
			.param("typeId", typeId)
			.query((rs, rowNum) -> new DateValueRow(rs.getLong("id"), rs.getString("code"), rs.getString("name"),
					rs.getString("value")))
			.list();
	}

	private List<ItemRow> items(long workspaceId, String condition, Map<String, ?> params) {
		return this.jdbc.sql(ITEM_COLUMNS + LIVE_ITEMS + condition)
			.param("workspaceId", workspaceId)
			.params(params)
			.query((rs, rowNum) -> new ItemRow(rs.getLong("id"), rs.getString("code"), rs.getString("name"),
					rs.getString("place_name"), instant(rs, "updated_at"), instant(rs, "created_at"),
					rs.getObject("placed_at", LocalDate.class), rs.getObject("warranty_until", LocalDate.class),
					rs.getObject("service_every_months", Integer.class),
					rs.getObject("last_service_on", LocalDate.class), instant(rs, "service_log_changed_at")))
			.list();
	}

	private static Instant instant(ResultSet rs, String column) throws SQLException {
		LocalDateTime value = rs.getObject(column, LocalDateTime.class);
		return (value != null) ? value.toInstant(ZoneOffset.UTC) : null;
	}

	/**
	 * Một món kèm đủ cột cho ba loại việc của đồ.
	 * @param lastServiceOn ngày của dòng {@code SERVICE} chưa xoá muộn nhất
	 * @param serviceLogChangedAt lần ghi muộn nhất lên một dòng {@code SERVICE} của món, kể cả dòng đã xoá
	 */
	record ItemRow(long id, String code, String name, String placeName, Instant updatedAt, Instant createdAt,
			LocalDate placedAt, LocalDate warrantyUntil, Integer serviceEveryMonths, LocalDate lastServiceOn,
			Instant serviceLogChangedAt) {
	}

	record MoveOutRow(long occupancyId, long personId, String personName, String placeName, LocalDate endDate,
			Instant updatedAt) {
	}

	/** Một lượt kèm đủ cột cho các việc của lượt. */
	record StayRow(long occupancyId, long personId, String personName, String placeName, LocalDate startDate,
			LocalDate endDate, LocalDate reviewOn, Instant returnReportedAt, boolean draftCheckOut,
			Instant updatedAt) {
	}

	record DocumentRow(long id, long occupancyId, String personName, String docType, String refNo,
			LocalDate validUntil, Instant updatedAt) {
	}

	/** @param assigneeName người xử lý; trống là chưa giao người */
	record IssueRow(long lineId, long occupancyId, String personName, String label, String assigneeName,
			LocalDate dueOn, LocalDate handedOn, Instant createdAt) {
	}

	record PrepRow(long id, long placeId, String placeName, String placeCode, String reason, LocalDate dueOn,
			Instant createdAt) {
	}

	/** @param value chữ của giá trị trong {@code attributes}, chưa đọc thành ngày */
	record DateValueRow(long id, String code, String name, String value) {
	}

}
