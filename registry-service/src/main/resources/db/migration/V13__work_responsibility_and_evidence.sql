CREATE TABLE reg_work_responsibility (
    workspace_id BIGINT NOT NULL,
    place_id BIGINT NOT NULL,
    coordinator_id BIGINT NOT NULL,
    assignee_id BIGINT NULL,
    PRIMARY KEY (workspace_id, place_id),
    CONSTRAINT fk_reg_work_responsibility_place FOREIGN KEY (workspace_id, place_id) REFERENCES reg_place (workspace_id, id),
    CONSTRAINT fk_reg_work_responsibility_manager FOREIGN KEY (workspace_id, coordinator_id) REFERENCES reg_person (workspace_id, id),
    CONSTRAINT fk_reg_work_responsibility_assignee FOREIGN KEY (workspace_id, assignee_id) REFERENCES reg_person (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE reg_work_item ADD COLUMN case_key VARCHAR(160) NULL;
UPDATE reg_work_item SET case_key = incident_key WHERE incident_key IS NOT NULL;

ALTER TABLE reg_work_event ADD COLUMN actor_id BIGINT NULL, ADD COLUMN inventory_id BIGINT NULL;
