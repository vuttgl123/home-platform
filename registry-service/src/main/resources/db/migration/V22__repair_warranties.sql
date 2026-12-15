CREATE TABLE reg_repair_warranty_terms (
    workspace_id BIGINT NOT NULL,
    work_id BIGINT NOT NULL,
    revision INT NOT NULL,
    inspection_sequence INT NOT NULL,
    status VARCHAR(20) NOT NULL,
    vendor VARCHAR(200) NULL,
    contact VARCHAR(300) NULL,
    scope_note VARCHAR(500) NULL,
    starts_on DATE NULL,
    ends_on DATE NULL,
    deadline_basis VARCHAR(20) NULL,
    reference_note VARCHAR(500) NOT NULL,
    actor_id BIGINT NOT NULL,
    actor_name VARCHAR(200) NOT NULL,
    recorded_by BIGINT NOT NULL,
    recorded_at DATETIME(3) NOT NULL,
    PRIMARY KEY (workspace_id, work_id, revision),
    CONSTRAINT fk_warranty_terms_inspection FOREIGN KEY (workspace_id, work_id, inspection_sequence)
        REFERENCES reg_outsourced_event (workspace_id, work_id, sequence_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_repair_warranty_case (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    source_work_id BIGINT NOT NULL,
    inspection_sequence INT NOT NULL,
    terms_revision INT NULL,
    place_id BIGINT NOT NULL,
    work_id BIGINT NULL,
    spend_work_id BIGINT NULL,
    version_no INT NOT NULL,
    stage VARCHAR(24) NOT NULL,
    classification VARCHAR(24) NULL,
    coverage VARCHAR(24) NULL,
    fault VARCHAR(160) NOT NULL,
    active_fault VARCHAR(160) NULL,
    reporter_id BIGINT NOT NULL,
    owner_id BIGINT NOT NULL,
    detected_at DATETIME(3) NOT NULL,
    review_at DATETIME(3) NOT NULL,
    notified_at DATETIME(3) NULL,
    appointment_at DATETIME(3) NULL,
    booked_quote INT NULL,
    blocks_handover BOOLEAN NOT NULL,
    PRIMARY KEY (workspace_id, id),
    UNIQUE KEY uk_warranty_active_fault (workspace_id, source_work_id, active_fault),
    KEY idx_warranty_active_place (workspace_id, place_id, blocks_handover, stage),
    KEY idx_warranty_work (workspace_id, work_id, stage),
    KEY idx_warranty_spend (workspace_id, spend_work_id, stage),
    CONSTRAINT fk_warranty_case_inspection FOREIGN KEY (workspace_id, source_work_id, inspection_sequence)
        REFERENCES reg_outsourced_event (workspace_id, work_id, sequence_no),
    CONSTRAINT fk_warranty_case_terms FOREIGN KEY (workspace_id, source_work_id, terms_revision)
        REFERENCES reg_repair_warranty_terms (workspace_id, work_id, revision),
    CONSTRAINT fk_warranty_case_place FOREIGN KEY (workspace_id, place_id) REFERENCES reg_place (workspace_id, id),
    CONSTRAINT fk_warranty_case_work FOREIGN KEY (workspace_id, work_id) REFERENCES reg_work_item (workspace_id, id),
    CONSTRAINT fk_warranty_case_spend FOREIGN KEY (workspace_id, spend_work_id) REFERENCES reg_work_item (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_repair_warranty_case_report (
    workspace_id BIGINT NOT NULL,
    case_id BIGINT NOT NULL,
    report_id BIGINT NOT NULL,
    PRIMARY KEY (workspace_id, case_id, report_id),
    KEY idx_warranty_case_report (workspace_id, report_id),
    CONSTRAINT fk_warranty_report_case FOREIGN KEY (workspace_id, case_id)
        REFERENCES reg_repair_warranty_case (workspace_id, id),
    CONSTRAINT fk_warranty_report_report FOREIGN KEY (workspace_id, report_id)
        REFERENCES reg_resident_report (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_repair_warranty_event (
    workspace_id BIGINT NOT NULL,
    case_id BIGINT NOT NULL,
    sequence_no INT NOT NULL,
    action VARCHAR(24) NOT NULL,
    actor_id BIGINT NOT NULL,
    actor_name VARCHAR(200) NOT NULL,
    recorded_by BIGINT NOT NULL,
    occurred_at DATETIME(3) NOT NULL,
    note VARCHAR(500) NOT NULL,
    coverage VARCHAR(24) NULL,
    report_id BIGINT NULL,
    notified_at DATETIME(3) NULL,
    appointment_at DATETIME(3) NULL,
    review_at DATETIME(3) NOT NULL,
    owner_id BIGINT NOT NULL,
    booked_quote INT NULL,
    PRIMARY KEY (workspace_id, case_id, sequence_no),
    CONSTRAINT fk_warranty_event_case FOREIGN KEY (workspace_id, case_id)
        REFERENCES reg_repair_warranty_case (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
