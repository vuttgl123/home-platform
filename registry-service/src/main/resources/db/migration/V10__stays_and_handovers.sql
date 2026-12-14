-- Lượt cư trú và bàn giao (docs/superpowers/specs/2026-12-09-residency-handover-design.md).

-- Giai đoạn của lượt (H1): RECORDED là dòng ghi theo ngày như trước, mọi dòng cũ giữ giá trị này.
-- start_date/end_date vẫn là khoảng lượt chiếm chỗ; planned_* là kế hoạch hiện hành (H3).
ALTER TABLE reg_occupancy
    ADD COLUMN stage              VARCHAR(10)  NOT NULL DEFAULT 'RECORDED' AFTER relation,
    ADD COLUMN planned_start      DATE         NULL AFTER end_date,
    ADD COLUMN planned_end        DATE         NULL AFTER planned_start,
    ADD COLUMN previous_id        BIGINT       NULL AFTER planned_end,
    ADD COLUMN review_on          DATE         NULL AFTER previous_id,
    ADD COLUMN return_reported_at DATETIME(3)  NULL AFTER review_on,
    ADD COLUMN return_note        VARCHAR(500) NULL AFTER return_reported_at,
    ADD KEY idx_reg_occupancy_stage (workspace_id, stage, start_date),
    ADD KEY idx_reg_occupancy_previous (workspace_id, previous_id);

-- Nhật ký lượt (H11): mỗi thao tác một dòng, không sửa.
CREATE TABLE reg_stay_event (
    workspace_id  BIGINT       NOT NULL,
    id            BIGINT       NOT NULL,
    occupancy_id  BIGINT       NOT NULL,
    kind          VARCHAR(20)  NOT NULL,
    place_id      BIGINT       NOT NULL,
    from_place_id BIGINT       NULL,
    from_start    DATE         NULL,
    from_end      DATE         NULL,
    to_start      DATE         NULL,
    to_end        DATE         NULL,
    reason        VARCHAR(500) NULL,
    review_on     DATE         NULL,
    handover_id   BIGINT       NULL,
    detail        JSON         NULL,
    created_at    DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by    BIGINT       NOT NULL,
    updated_at    DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by    BIGINT       NOT NULL,
    version       INT          NOT NULL DEFAULT 1,
    deleted_at    DATETIME(3)  NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_reg_stay_event_stay (workspace_id, occupancy_id, id),
    CONSTRAINT fk_reg_stay_event_stay FOREIGN KEY (workspace_id, occupancy_id) REFERENCES reg_occupancy (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Biên bản nhận, trả (H9). Tối đa một nháp và một bản đã xác nhận cho mỗi loại của một lượt.
CREATE TABLE reg_handover (
    workspace_id BIGINT        NOT NULL,
    id           BIGINT        NOT NULL,
    occupancy_id BIGINT        NOT NULL,
    place_id     BIGINT        NOT NULL,
    kind         VARCHAR(10)   NOT NULL,
    status       VARCHAR(10)   NOT NULL,
    handed_on    DATE          NULL,
    handed_time  VARCHAR(5)    NULL,
    last_day     DATE          NULL,
    staff_id     BIGINT        NULL,
    counterpart  VARCHAR(150)  NULL,
    note         VARCHAR(1000) NULL,
    dissent      VARCHAR(1000) NULL,
    no_baseline  BOOLEAN       NOT NULL DEFAULT FALSE,
    confirmed_at DATETIME(3)   NULL,
    confirmed_by BIGINT        NULL,
    created_at   DATETIME(3)   NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by   BIGINT        NOT NULL,
    updated_at   DATETIME(3)   NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by   BIGINT        NOT NULL,
    version      INT           NOT NULL DEFAULT 1,
    deleted_at   DATETIME(3)   NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_reg_handover_stay (workspace_id, occupancy_id, kind, status),
    CONSTRAINT fk_reg_handover_stay FOREIGN KEY (workspace_id, occupancy_id) REFERENCES reg_occupancy (workspace_id, id),
    CONSTRAINT fk_reg_handover_place FOREIGN KEY (workspace_id, place_id) REFERENCES reg_place (workspace_id, id),
    CONSTRAINT fk_reg_handover_staff FOREIGN KEY (workspace_id, staff_id) REFERENCES reg_person (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Mục của biên bản; mục cần theo dõi (H10) có follow_status, người xử lý, hạn và kết quả.
CREATE TABLE reg_handover_line (
    workspace_id     BIGINT       NOT NULL,
    id               BIGINT       NOT NULL,
    handover_id      BIGINT       NOT NULL,
    position         SMALLINT     NOT NULL,
    baseline_line_id BIGINT       NULL,
    item_id          BIGINT       NULL,
    label            VARCHAR(200) NOT NULL,
    item_code        VARCHAR(50)  NULL,
    expected_qty     INT          NULL,
    qty              INT          NOT NULL,
    condition_text   VARCHAR(200) NULL,
    outcome          VARCHAR(12)  NOT NULL,
    note             VARCHAR(500) NULL,
    follow_status    VARCHAR(10)  NULL,
    assignee_id      BIGINT       NULL,
    due_on           DATE         NULL,
    follow_note      VARCHAR(500) NULL,
    resolution       VARCHAR(500) NULL,
    resolved_on      DATE         NULL,
    resolved_by_id   BIGINT       NULL,
    resolved_at      DATETIME(3)  NULL,
    created_at       DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by       BIGINT       NOT NULL,
    updated_at       DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by       BIGINT       NOT NULL,
    version          INT          NOT NULL DEFAULT 1,
    deleted_at       DATETIME(3)  NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_reg_handover_line_handover (workspace_id, handover_id, position),
    KEY idx_reg_handover_line_follow (workspace_id, follow_status),
    CONSTRAINT fk_reg_handover_line_handover FOREIGN KEY (workspace_id, handover_id) REFERENCES reg_handover (workspace_id, id),
    CONSTRAINT fk_reg_handover_line_assignee FOREIGN KEY (workspace_id, assignee_id) REFERENCES reg_person (workspace_id, id),
    CONSTRAINT fk_reg_handover_line_resolver FOREIGN KEY (workspace_id, resolved_by_id) REFERENCES reg_person (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Điều kiện "Cần chuẩn bị" của một địa điểm (H10); còn dòng chưa xong là chưa sẵn sàng.
CREATE TABLE reg_place_prep (
    workspace_id  BIGINT       NOT NULL,
    id            BIGINT       NOT NULL,
    place_id      BIGINT       NOT NULL,
    reason        VARCHAR(500) NOT NULL,
    due_on        DATE         NULL,
    assignee_id   BIGINT       NULL,
    cleared_on    DATE         NULL,
    clear_note    VARCHAR(500) NULL,
    cleared_by_id BIGINT       NULL,
    cleared_at    DATETIME(3)  NULL,
    created_at    DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by    BIGINT       NOT NULL,
    updated_at    DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by    BIGINT       NOT NULL,
    version       INT          NOT NULL DEFAULT 1,
    deleted_at    DATETIME(3)  NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_reg_place_prep_place (workspace_id, place_id, cleared_on),
    CONSTRAINT fk_reg_place_prep_place FOREIGN KEY (workspace_id, place_id) REFERENCES reg_place (workspace_id, id),
    CONSTRAINT fk_reg_place_prep_assignee FOREIGN KEY (workspace_id, assignee_id) REFERENCES reg_person (workspace_id, id),
    CONSTRAINT fk_reg_place_prep_clearer FOREIGN KEY (workspace_id, cleared_by_id) REFERENCES reg_person (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Giấy tờ tham chiếu của lượt (H12); gia hạn tạo dòng mới, dòng cũ trỏ tới nó qua replaced_by.
CREATE TABLE reg_stay_document (
    workspace_id BIGINT       NOT NULL,
    id           BIGINT       NOT NULL,
    occupancy_id BIGINT       NOT NULL,
    doc_type     VARCHAR(100) NOT NULL,
    ref_no       VARCHAR(100) NULL,
    valid_from   DATE         NULL,
    valid_until  DATE         NULL,
    deposit      BIGINT       NULL,
    note         VARCHAR(500) NULL,
    replaced_by  BIGINT       NULL,
    created_at   DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    created_by   BIGINT       NOT NULL,
    updated_at   DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_by   BIGINT       NOT NULL,
    version      INT          NOT NULL DEFAULT 1,
    deleted_at   DATETIME(3)  NULL,
    PRIMARY KEY (workspace_id, id),
    KEY idx_reg_stay_document_stay (workspace_id, occupancy_id),
    KEY idx_reg_stay_document_until (workspace_id, valid_until),
    CONSTRAINT fk_reg_stay_document_stay FOREIGN KEY (workspace_id, occupancy_id) REFERENCES reg_occupancy (workspace_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
