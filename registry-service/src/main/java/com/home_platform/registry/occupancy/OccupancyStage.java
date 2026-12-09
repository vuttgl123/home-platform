package com.home_platform.registry.occupancy;

/**
 * Giai đoạn của một lượt cư trú (spec Đợt 13, H1). {@link #RECORDED} là dòng ghi theo ngày như trước
 * Đợt 13: trạng thái suy ra từ ngày. Bốn giai đoạn còn lại là lượt có quản lý bàn giao.
 */
public enum OccupancyStage {

	/** Ghi theo ngày: dòng cũ, form "Thêm cư trú", nhập Excel. */
	RECORDED,

	/** Chờ nhận chỗ. */
	PLANNED,

	/** Đã nhận chỗ. */
	ACTIVE,

	/** Đã trả chỗ. */
	ENDED,

	/** Đã hủy trước khi giao chỗ. */
	CANCELLED;

	/** Lượt có quản lý bàn giao: mọi giai đoạn trừ {@link #RECORDED}. */
	public boolean managed() {
		return this != RECORDED;
	}

}
