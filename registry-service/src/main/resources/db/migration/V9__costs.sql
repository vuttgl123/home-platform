-- Chi phí (docs/superpowers/specs/2026-11-27-costs-design.md).

-- Giá mua của cả dòng (đồng, số nguyên), ngày mua, nơi mua; bỏ trống là chưa ghi (C1).
ALTER TABLE reg_item
    ADD COLUMN purchase_price BIGINT       NULL AFTER service_every_months,
    ADD COLUMN purchased_on   DATE         NULL AFTER purchase_price,
    ADD COLUMN purchased_from VARCHAR(150) NULL AFTER purchased_on;

-- Chi phí của một lần sửa, bảo trì (đồng, số nguyên); bỏ trống là không ghi (C2). Index theo ngày làm
-- cho các tổng theo kỳ.
ALTER TABLE reg_maintenance
    ADD COLUMN cost BIGINT NULL AFTER note,
    ADD KEY idx_reg_maintenance_done (workspace_id, done_on);
