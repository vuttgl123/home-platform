package com.home_platform.registry.inventory;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import com.home_platform.registry.inventory.InventoryRecords.Condition;
import com.home_platform.registry.inventory.InventoryRecords.Observation;
import com.home_platform.registry.inventory.InventoryRecords.PendingReview;
import org.springframework.stereotype.Repository;

@Repository
class ObservationRepository extends WorkspaceRepository<Observation> {

	ObservationRepository(RepositorySupport support) {
		super(support, "reg_inventory_observation", Observation.class);
	}

	List<Observation> list(long ws, long inventory) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_inventory_observation "
				+ "WHERE workspace_id = :ws AND inventory_id = :id ORDER BY observed_at, id")
			.param("ws", ws).param("id", inventory).query(rowMapper()).list();
	}

	List<PendingReview> pendingReviews(long ws, Instant until, String path, long before, int limit) {
		String scope = path == null ? "" : " AND p.path LIKE CONCAT(:path, '%')";
		var query = jdbc().sql("""
				SELECT o.id, o.inventory_id, i.name AS inventory_name, o.place_id, r.name AS place_name,
				       o.item_name, o.condition_state, o.quantity, o.note, o.observed_at,
				       inspector.full_name AS inspector_name, manager.full_name AS manager_name
				FROM reg_inventory_observation o
				JOIN reg_inventory i ON i.workspace_id = o.workspace_id AND i.id = o.inventory_id
				JOIN reg_inventory_room r ON r.workspace_id = o.workspace_id AND r.inventory_id = o.inventory_id
				    AND r.place_id = o.place_id
				LEFT JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id AND p.deleted_at IS NULL
				LEFT JOIN reg_person inspector ON inspector.workspace_id = o.workspace_id AND inspector.id = o.inspector_id
				    AND inspector.deleted_at IS NULL
				LEFT JOIN reg_person manager ON manager.workspace_id = i.workspace_id AND manager.id = i.manager_id
				    AND manager.deleted_at IS NULL
				WHERE o.workspace_id = :ws AND o.id < :before AND o.observed_at < :until AND o.deleted_at IS NULL
				    AND i.deleted_at IS NULL AND i.status IN ('OPEN', 'SUBMITTED')
				    AND NOT EXISTS (
				        SELECT 1 FROM reg_inventory_observation n WHERE n.workspace_id = o.workspace_id
				            AND n.inventory_id = o.inventory_id AND n.previous_id = o.id AND n.deleted_at IS NULL
				    )
				    AND NOT EXISTS (
				        SELECT 1 FROM reg_inventory_decision d WHERE d.workspace_id = o.workspace_id
				            AND d.inventory_id = o.inventory_id AND d.observation_id = o.id AND d.deleted_at IS NULL
				            AND NOT EXISTS (
				                SELECT 1 FROM reg_inventory_decision newer WHERE newer.workspace_id = d.workspace_id
				                    AND newer.inventory_id = d.inventory_id AND newer.replaces_id = d.id AND newer.deleted_at IS NULL
				            )
				    )
				""" + scope + " ORDER BY o.id DESC LIMIT :limit")
			.param("ws", ws).param("before", before).param("until", LocalDateTime.ofInstant(until, ZoneOffset.UTC)).param("limit", limit);
		if (path != null) query.param("path", path);
		return query.query((row, index) -> new PendingReview(row.getLong("id"), row.getLong("inventory_id"),
				row.getString("inventory_name"), row.getLong("place_id"), row.getString("place_name"), row.getString("item_name"),
				Condition.valueOf(row.getString("condition_state")), row.getObject("quantity", Integer.class),
				row.getString("note"), row.getObject("observed_at", LocalDateTime.class).toInstant(ZoneOffset.UTC),
				row.getString("inspector_name"), row.getString("manager_name"))).list();
	}

}
