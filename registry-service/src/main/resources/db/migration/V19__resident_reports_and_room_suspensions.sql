CREATE TABLE reg_resident_report (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    request_key VARCHAR(64) NOT NULL,
    place_id BIGINT NULL,
    occupancy_id BIGINT NULL,
    reporter_id BIGINT NOT NULL,
    owner_id BIGINT NOT NULL,
    proposed_owner_id BIGINT NULL,
    channel VARCHAR(24) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    received_at DATETIME(3) NOT NULL,
    observed_at DATETIME(3) NULL,
    next_update_at DATETIME(3) NULL,
    severity VARCHAR(24) NOT NULL,
    status VARCHAR(24) NOT NULL,
    reply_outcome VARCHAR(24) NULL,
    version_no INT NOT NULL DEFAULT 1,
    PRIMARY KEY (workspace_id, id),
    UNIQUE KEY uk_resident_report_request (workspace_id, request_key),
    KEY idx_resident_report_place (workspace_id, place_id, id),
    CONSTRAINT fk_resident_report_place FOREIGN KEY (workspace_id, place_id) REFERENCES reg_place (workspace_id, id),
    CONSTRAINT fk_resident_report_stay FOREIGN KEY (workspace_id, occupancy_id) REFERENCES reg_occupancy (workspace_id, id),
    CONSTRAINT fk_resident_report_person FOREIGN KEY (workspace_id, reporter_id) REFERENCES reg_person (workspace_id, id),
    CONSTRAINT fk_resident_report_owner FOREIGN KEY (workspace_id, owner_id) REFERENCES reg_person (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_resident_report_work (
    workspace_id BIGINT NOT NULL,
    report_id BIGINT NOT NULL,
    work_id BIGINT NOT NULL,
    PRIMARY KEY (workspace_id, report_id, work_id),
    CONSTRAINT fk_report_work_report FOREIGN KEY (workspace_id, report_id) REFERENCES reg_resident_report (workspace_id, id),
    CONSTRAINT fk_report_work_work FOREIGN KEY (workspace_id, work_id) REFERENCES reg_work_item (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_room_suspension (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    place_id BIGINT NOT NULL,
    report_id BIGINT NULL,
    owner_id BIGINT NOT NULL,
    reason VARCHAR(500) NOT NULL,
    starts_on DATE NOT NULL,
    expected_through DATE NULL,
    review_at DATETIME(3) NOT NULL,
    state VARCHAR(24) NOT NULL,
    created_at DATETIME(3) NOT NULL,
    closed_at DATETIME(3) NULL,
    version_no INT NOT NULL DEFAULT 1,
    PRIMARY KEY (workspace_id, id),
    KEY idx_room_suspension_place (workspace_id, place_id, state, starts_on),
    CONSTRAINT fk_room_suspension_place FOREIGN KEY (workspace_id, place_id) REFERENCES reg_place (workspace_id, id),
    CONSTRAINT fk_room_suspension_report FOREIGN KEY (workspace_id, report_id) REFERENCES reg_resident_report (workspace_id, id),
    CONSTRAINT fk_room_suspension_owner FOREIGN KEY (workspace_id, owner_id) REFERENCES reg_person (workspace_id, id),
    CHECK (expected_through IS NULL OR expected_through >= starts_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_room_operation_event (
    workspace_id BIGINT NOT NULL,
    id BIGINT NOT NULL,
    report_id BIGINT NULL,
    suspension_id BIGINT NULL,
    actor_id BIGINT NOT NULL,
    actor_name VARCHAR(200) NOT NULL,
    action VARCHAR(32) NOT NULL,
    note VARCHAR(1500) NOT NULL,
    old_expected_through DATE NULL,
    new_expected_through DATE NULL,
    occurred_at DATETIME(3) NOT NULL,
    recorded_by BIGINT NOT NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_room_event_report (workspace_id, report_id, id),
    KEY idx_room_event_suspension (workspace_id, suspension_id, id),
    CONSTRAINT fk_room_event_report FOREIGN KEY (workspace_id, report_id) REFERENCES reg_resident_report (workspace_id, id),
    CONSTRAINT fk_room_event_suspension FOREIGN KEY (workspace_id, suspension_id) REFERENCES reg_room_suspension (workspace_id, id),
    CHECK ((report_id IS NULL) <> (suspension_id IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_room_suspension_stay (
    workspace_id BIGINT NOT NULL,
    suspension_id BIGINT NOT NULL,
    occupancy_id BIGINT NOT NULL,
    original_start DATE NOT NULL,
    original_end DATE NULL,
    first_seen_at DATETIME(3) NOT NULL,
    PRIMARY KEY (workspace_id, suspension_id, occupancy_id),
    CONSTRAINT fk_suspension_stay_suspension FOREIGN KEY (workspace_id, suspension_id) REFERENCES reg_room_suspension (workspace_id, id),
    CONSTRAINT fk_suspension_stay_occupancy FOREIGN KEY (workspace_id, occupancy_id) REFERENCES reg_occupancy (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
