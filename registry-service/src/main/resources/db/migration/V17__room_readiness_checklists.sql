CREATE TABLE reg_room_checklist_template (
    workspace_id BIGINT NOT NULL,
    place_type_id BIGINT NOT NULL,
    version_no INT NOT NULL,
    rules JSON NOT NULL,
    PRIMARY KEY (workspace_id, place_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reg_stay_checklist (
    workspace_id BIGINT NOT NULL,
    occupancy_id BIGINT NOT NULL,
    place_id BIGINT NOT NULL,
    version_no INT NOT NULL,
    template_version INT NOT NULL,
    results JSON NOT NULL,
    PRIMARY KEY (workspace_id, occupancy_id, place_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
