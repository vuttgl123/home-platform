package com.home_platform.registry.occupancy;

/** Cảnh báo của một lượt, tính khi đọc theo hôm nay, không lưu (spec Đợt 13, H6). */
public enum StayWarning {

	/** Chờ nhận chỗ mà đã qua ngày nhận dự kiến. */
	OVERDUE_ARRIVAL,

	/** Chờ nhận chỗ mà đã qua cả ngày cuối dự kiến: thôi giữ chỗ, vẫn cần xử lý. */
	ARRIVAL_LAPSED,

	/** Đã nhận chỗ mà đã qua ngày cuối dự kiến. */
	OVERDUE_RETURN,

	/** Đã nhận chỗ, người ở báo đã dọn hoặc có biên bản trả nháp: chờ xác minh trả. */
	RETURN_PENDING,

	/** Đã tới mốc xem lại. */
	REVIEW_DUE

}
