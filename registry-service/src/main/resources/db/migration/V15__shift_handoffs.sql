CREATE TABLE reg_shift_handoff (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    shift_on DATE NOT NULL,
    place_id BIGINT NULL,
    place_name VARCHAR(200) NULL,
    outgoing_id BIGINT NOT NULL,
    outgoing_name VARCHAR(150) NOT NULL,
    incoming_id BIGINT NOT NULL,
    incoming_name VARCHAR(150) NOT NULL,
    note VARCHAR(1000) NULL,
    snapshot JSON NOT NULL,
    request_id VARCHAR(36) NOT NULL,
    created_by BIGINT NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (workspace_id, id),
    UNIQUE KEY uk_shift_handoff_request (workspace_id, request_id),
    KEY idx_shift_handoff_scope (workspace_id, shift_on, place_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_shift_handoff_note (
    workspace_id BIGINT NOT NULL,
    handoff_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    actor_id BIGINT NOT NULL,
    actor_name VARCHAR(150) NOT NULL,
    note VARCHAR(1000) NOT NULL,
    created_by BIGINT NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (workspace_id, handoff_id, id),
    CONSTRAINT fk_shift_handoff_note FOREIGN KEY (workspace_id, handoff_id) REFERENCES reg_shift_handoff (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
