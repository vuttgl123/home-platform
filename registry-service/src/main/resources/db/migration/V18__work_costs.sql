CREATE TABLE reg_work_cost (
    workspace_id BIGINT NOT NULL,
    work_id BIGINT NOT NULL,
    place_id BIGINT NOT NULL,
    version_no INT NOT NULL,
    estimate BIGINT NULL,
    actual BIGINT NULL,
    spent_on DATE NULL,
    maintenance_id BIGINT NULL,
    reference_note VARCHAR(500) NULL,
    changed_by BIGINT NOT NULL,
    changed_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (workspace_id, work_id),
    UNIQUE KEY uk_work_cost_maintenance (workspace_id, maintenance_id),
    KEY idx_work_cost_place (workspace_id, place_id, spent_on),
    CONSTRAINT fk_work_cost_work FOREIGN KEY (workspace_id, work_id) REFERENCES reg_work_item (workspace_id, id),
    CHECK (maintenance_id IS NULL OR (actual IS NULL AND spent_on IS NULL)),
    CHECK ((actual IS NULL) = (spent_on IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
