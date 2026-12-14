ALTER TABLE reg_inventory_observation
    ADD COLUMN request_id CHAR(36) CHARACTER SET ascii NULL,
    ADD UNIQUE KEY uk_reg_inventory_observation_request (workspace_id, inventory_id, request_id),
    ADD KEY idx_reg_inventory_observation_previous (workspace_id, inventory_id, previous_id);

ALTER TABLE reg_inventory_decision
    ADD KEY idx_reg_inventory_decision_observation (workspace_id, inventory_id, observation_id),
    ADD KEY idx_reg_inventory_decision_replaces (workspace_id, inventory_id, replaces_id);
