package com.home_platform.registry.inventory;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import com.home_platform.registry.inventory.InventoryRecords.Expected;
import com.home_platform.registry.inventory.InventoryRecords.Inventory;
import com.home_platform.registry.inventory.InventoryRecords.Label;
import com.home_platform.registry.inventory.InventoryRecords.LabelKind;
import com.home_platform.registry.inventory.InventoryRecords.Room;
import org.springframework.stereotype.Repository;

@Repository
class InventoryRepository extends WorkspaceRepository<Inventory> {

	InventoryRepository(RepositorySupport support) {
		super(support, "reg_inventory", Inventory.class);
	}

	List<Inventory> list(long ws, long before, int limit) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_inventory WHERE workspace_id = :ws AND deleted_at IS NULL "
				+ "AND id < :before ORDER BY id DESC LIMIT :limit").param("ws", ws).param("before", before)
			.param("limit", limit).query(rowMapper()).list();
	}

	void snapshot(long ws, long inventory, List<Long> places) {
		jdbc().sql("""
				INSERT INTO reg_inventory_room (workspace_id, inventory_id, place_id, name, code)
				SELECT workspace_id, :inventory, id, name, code FROM reg_place
				WHERE workspace_id = :ws AND id IN (:places) AND deleted_at IS NULL
				""").param("ws", ws).param("inventory", inventory).param("places", places).update();
		jdbc().sql("""
				INSERT INTO reg_inventory_expected (workspace_id, inventory_id, item_id, place_id, name, code, quantity, status)
				SELECT workspace_id, :inventory, id, place_id, name, code, quantity, status FROM reg_item
				WHERE workspace_id = :ws AND place_id IN (:places) AND removed_at IS NULL AND deleted_at IS NULL
				""").param("ws", ws).param("inventory", inventory).param("places", places).update();
	}

	List<Room> rooms(long ws, long inventory) {
		return jdbc().sql("""
				SELECT place_id, name, code, entered_by, entered_at, counted_at FROM reg_inventory_room
				WHERE workspace_id = :ws AND inventory_id = :id ORDER BY name, place_id
				""").param("ws", ws).param("id", inventory)
			.query((row, index) -> new Room(row.getLong("place_id"), row.getString("name"), row.getString("code"),
					row.getObject("entered_by", Long.class), instant(row, "entered_at"), instant(row, "counted_at"))).list();
	}

	List<Expected> expected(long ws, long inventory) {
		return jdbc().sql("""
				SELECT item_id, place_id, name, code, quantity, status FROM reg_inventory_expected
				WHERE workspace_id = :ws AND inventory_id = :id ORDER BY place_id, name, item_id
				""").param("ws", ws).param("id", inventory).query(Expected.class).list();
	}

	void enter(long ws, long inventory, long place, long inspector, Instant now) {
		jdbc().sql("""
				UPDATE reg_inventory_room SET entered_by = :inspector, entered_at = :at
				WHERE workspace_id = :ws AND inventory_id = :id AND place_id = :place
				""").param("ws", ws).param("id", inventory).param("place", place).param("at", local(now))
			.param("inspector", inspector).update();
	}

	void count(long ws, long inventory, long place, Instant now) {
		jdbc().sql("""
				UPDATE reg_inventory_room SET counted_at = :at
				WHERE workspace_id = :ws AND inventory_id = :id AND place_id = :place
				""").param("ws", ws).param("id", inventory).param("place", place).param("at", local(now)).update();
	}

	Optional<Label> identify(long ws, LabelKind kind, String code) {
		return tags(kind, " AND tag.code = :code", " LIMIT 1").param("ws", ws).param("code", code)
			.query((row, index) -> label(row, kind)).optional();
	}

	List<Label> labels(long ws, LabelKind kind, Long rootId, Long categoryId, long after, int limit) {
		String filter = " AND tag.id > :after";
		if (rootId != null) filter += " AND place.path LIKE CONCAT('%/', :root, '/%')";
		if (kind == LabelKind.ITEM && categoryId != null) filter += " AND tag.category_id = :category";
		return tags(kind, filter, " ORDER BY tag.id LIMIT :limit").param("ws", ws).param("root", rootId)
			.param("category", categoryId).param("after", after).param("limit", limit)
			.query((row, index) -> label(row, kind)).list();
	}

	private org.springframework.jdbc.core.simple.JdbcClient.StatementSpec tags(LabelKind kind, String filter, String order) {
		String query = kind == LabelKind.ITEM ? """
				SELECT tag.id, tag.code, tag.name, tag.place_id, place.name AS place_name, tag.quantity
				FROM reg_item tag JOIN reg_place place ON place.workspace_id = tag.workspace_id AND place.id = tag.place_id
				WHERE tag.workspace_id = :ws AND tag.deleted_at IS NULL AND tag.removed_at IS NULL AND place.deleted_at IS NULL
				""" : """
				SELECT tag.id, tag.code, tag.name, NULL AS place_id, NULL AS place_name, NULL AS quantity
				FROM reg_place tag JOIN reg_place place ON place.workspace_id = tag.workspace_id AND place.id = tag.id
				WHERE tag.workspace_id = :ws AND tag.deleted_at IS NULL
				""";
		return jdbc().sql(query + " AND tag.code IS NOT NULL" + filter + order);
	}

	private static Label label(ResultSet row, LabelKind kind) throws SQLException {
		return new Label(row.getLong("id"), row.getString("code"), row.getString("name"), kind,
				row.getObject("place_id", Long.class), row.getString("place_name"), row.getObject("quantity", Integer.class));
	}

	private static Instant instant(ResultSet row, String name) throws SQLException {
		LocalDateTime value = row.getObject(name, LocalDateTime.class);
		return value == null ? null : value.toInstant(ZoneOffset.UTC);
	}

	private static LocalDateTime local(Instant value) {
		return LocalDateTime.ofInstant(value, ZoneOffset.UTC);
	}

}
