CREATE TABLE reg_handover_revision (
    workspace_id BIGINT NOT NULL,
    handover_id BIGINT NOT NULL,
    version_no INT NOT NULL,
    snapshot JSON NOT NULL,
    PRIMARY KEY (workspace_id, handover_id, version_no),
    CONSTRAINT fk_handover_revision FOREIGN KEY (workspace_id, handover_id) REFERENCES reg_handover (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
