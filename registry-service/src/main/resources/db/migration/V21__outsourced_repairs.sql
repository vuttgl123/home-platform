CREATE TABLE reg_outsourced_repair (
    workspace_id BIGINT NOT NULL,
    work_id BIGINT NOT NULL,
    version_no INT NOT NULL,
    stage VARCHAR(24) NOT NULL,
    approver_id BIGINT NOT NULL,
    selected_quote INT NULL,
    approved_quote INT NULL,
    appointment_at DATETIME(3) NULL,
    PRIMARY KEY (workspace_id, work_id),
    CONSTRAINT fk_outsourced_repair_work FOREIGN KEY (workspace_id, work_id) REFERENCES reg_work_item (workspace_id, id),
    CONSTRAINT fk_outsourced_repair_approver FOREIGN KEY (workspace_id, approver_id) REFERENCES reg_person (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_outsourced_quote (
    workspace_id BIGINT NOT NULL,
    work_id BIGINT NOT NULL,
    revision INT NOT NULL,
    vendor VARCHAR(200) NOT NULL,
    contact VARCHAR(300) NOT NULL,
    reference_note VARCHAR(200) NULL,
    scope_note VARCHAR(500) NOT NULL,
    price_basis VARCHAR(500) NOT NULL,
    amount BIGINT NOT NULL,
    valid_through DATE NOT NULL,
    proposed_at DATETIME(3) NULL,
    PRIMARY KEY (workspace_id, work_id, revision),
    CONSTRAINT fk_outsourced_quote_repair FOREIGN KEY (workspace_id, work_id)
        REFERENCES reg_outsourced_repair (workspace_id, work_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_outsourced_event (
    workspace_id BIGINT NOT NULL,
    work_id BIGINT NOT NULL,
    sequence_no INT NOT NULL,
    action VARCHAR(32) NOT NULL,
    actor_id BIGINT NOT NULL,
    actor_name VARCHAR(200) NOT NULL,
    recorded_by BIGINT NOT NULL,
    occurred_at DATETIME(3) NOT NULL,
    note VARCHAR(500) NOT NULL,
    quote_revision INT NULL,
    appointment_at DATETIME(3) NULL,
    review_on DATE NULL,
    cost_version INT NULL,
    actual BIGINT NULL,
    spent_on DATE NULL,
    receipt VARCHAR(500) NULL,
    PRIMARY KEY (workspace_id, work_id, sequence_no),
    CONSTRAINT fk_outsourced_event_repair FOREIGN KEY (workspace_id, work_id)
        REFERENCES reg_outsourced_repair (workspace_id, work_id),
    CONSTRAINT fk_outsourced_event_quote FOREIGN KEY (workspace_id, work_id, quote_revision)
        REFERENCES reg_outsourced_quote (workspace_id, work_id, revision)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
