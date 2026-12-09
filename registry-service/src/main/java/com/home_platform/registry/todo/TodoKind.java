package com.home_platform.registry.todo;

/** Loại việc cần làm (spec Đợt 8, L5). Thứ tự khai báo là thứ tự sắp khi hai việc cùng ngày. */
public enum TodoKind {

	/** Món đang hỏng, chưa gỡ. */
	BROKEN,

	/** Bảo hành hết trong 30 ngày tới. */
	WARRANTY,

	/** Bảo trì định kỳ tới hạn trong 7 ngày tới, hoặc đã quá hạn. */
	SERVICE,

	/** Lượt chờ nhận có ngày nhận dự kiến trong 7 ngày tới, hoặc đã quá hạn nhận (spec Đợt 13, H13). */
	ARRIVAL,

	/**
	 * Trả chỗ: dòng ghi theo ngày kết thúc trong 30 ngày tới (như "sắp chuyển đi" của Tổng quan); lượt đã nhận
	 * có ngày cuối dự kiến tới hôm nay + 30 (kể cả quá hạn) hoặc đang chờ xác minh trả.
	 */
	MOVE_OUT,

	/** Lượt chờ nhận hay đã nhận tới mốc xem lại. */
	STAY_REVIEW,

	/** Giấy tờ chưa bị thay của lượt chờ nhận hay đã nhận, hết hạn trong 30 ngày tới hoặc đã hết. */
	DOCUMENT,

	/** Chênh lệch bàn giao đang mở. */
	HANDOVER_ISSUE,

	/** Địa điểm còn điều kiện cần chuẩn bị. */
	PLACE_PREP,

	/** Mục tuỳ biến kiểu ngày có nhắc. */
	CUSTOM_DATE

}
