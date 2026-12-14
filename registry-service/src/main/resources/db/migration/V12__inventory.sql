CREATE TABLE reg_inventory (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    name VARCHAR(200) NOT NULL,
    snapshot_at DATETIME(3) NOT NULL,
    inspector_id BIGINT NOT NULL,
    manager_id BIGINT NOT NULL,
    status VARCHAR(16) NOT NULL,
    reviewed_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by BIGINT NOT NULL,
    updated_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by BIGINT NOT NULL,
    version INT NOT NULL DEFAULT 1,
    deleted_at DATETIME(3) NULL,
    PRIMARY KEY (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_inventory_room (
    workspace_id BIGINT NOT NULL,
    inventory_id BIGINT NOT NULL,
    place_id BIGINT NOT NULL,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) NULL,
    entered_by BIGINT NULL,
    entered_at DATETIME(3) NULL,
    counted_at DATETIME(3) NULL,
    PRIMARY KEY (workspace_id, inventory_id, place_id),
    CONSTRAINT fk_reg_inventory_room_session FOREIGN KEY (workspace_id, inventory_id) REFERENCES reg_inventory (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_inventory_expected (
    workspace_id BIGINT NOT NULL,
    inventory_id BIGINT NOT NULL,
    item_id BIGINT NOT NULL,
    place_id BIGINT NOT NULL,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) NULL,
    quantity INT NOT NULL,
    status VARCHAR(24) NOT NULL,
    PRIMARY KEY (workspace_id, inventory_id, item_id),
    KEY idx_reg_inventory_expected_room (workspace_id, inventory_id, place_id),
    CONSTRAINT fk_reg_inventory_expected_room FOREIGN KEY (workspace_id, inventory_id, place_id)
        REFERENCES reg_inventory_room (workspace_id, inventory_id, place_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_inventory_observation (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    inventory_id BIGINT NOT NULL,
    place_id BIGINT NOT NULL,
    item_id BIGINT NULL,
    item_name VARCHAR(200) NULL,
    quantity INT NULL,
    condition_state VARCHAR(20) NOT NULL,
    identification VARCHAR(20) NOT NULL,
    note VARCHAR(500) NULL,
    observed_at DATETIME(3) NOT NULL,
    inspector_id BIGINT NOT NULL,
    previous_id BIGINT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by BIGINT NOT NULL,
    updated_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by BIGINT NOT NULL,
    version INT NOT NULL DEFAULT 1,
    deleted_at DATETIME(3) NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_reg_inventory_observation_room (workspace_id, inventory_id, place_id, item_id),
    CONSTRAINT fk_reg_inventory_observation_room FOREIGN KEY (workspace_id, inventory_id, place_id)
        REFERENCES reg_inventory_room (workspace_id, inventory_id, place_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_inventory_decision (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    inventory_id BIGINT NOT NULL,
    item_id BIGINT NULL,
    place_id BIGINT NOT NULL,
    observation_id BIGINT NULL,
    outcome VARCHAR(20) NOT NULL,
    quantity INT NULL,
    note VARCHAR(500) NOT NULL,
    reviewer_id BIGINT NOT NULL,
    reviewed_at DATETIME(3) NOT NULL,
    replaces_id BIGINT NULL,
    work_id BIGINT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by BIGINT NOT NULL,
    updated_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by BIGINT NOT NULL,
    version INT NOT NULL DEFAULT 1,
    deleted_at DATETIME(3) NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_reg_inventory_decision_session (workspace_id, inventory_id, id),
    CONSTRAINT fk_reg_inventory_decision_room FOREIGN KEY (workspace_id, inventory_id, place_id)
        REFERENCES reg_inventory_room (workspace_id, inventory_id, place_id),
    CONSTRAINT fk_reg_inventory_decision_work FOREIGN KEY (workspace_id, work_id) REFERENCES reg_work_item (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
