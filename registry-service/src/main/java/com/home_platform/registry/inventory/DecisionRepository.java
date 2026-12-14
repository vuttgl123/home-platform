package com.home_platform.registry.inventory;

import java.util.List;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import com.home_platform.registry.inventory.InventoryRecords.Decision;
import org.springframework.stereotype.Repository;

@Repository
class DecisionRepository extends WorkspaceRepository<Decision> {

	DecisionRepository(RepositorySupport support) {
		super(support, "reg_inventory_decision", Decision.class);
	}

	List<Decision> list(long ws, long inventory) {
		return jdbc().sql("SELECT " + columns() + " FROM reg_inventory_decision "
				+ "WHERE workspace_id = :ws AND inventory_id = :id ORDER BY id")
			.param("ws", ws).param("id", inventory).query(rowMapper()).list();
	}

}
