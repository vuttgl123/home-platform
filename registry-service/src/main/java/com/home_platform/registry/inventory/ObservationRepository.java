package com.home_platform.registry.inventory;

import java.util.List;

import com.home_platform.common.jdbc.RepositorySupport;
import com.home_platform.common.jdbc.WorkspaceRepository;
import com.home_platform.registry.inventory.InventoryRecords.Observation;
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

}
