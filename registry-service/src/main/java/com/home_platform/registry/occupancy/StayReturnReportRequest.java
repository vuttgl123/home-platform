package com.home_platform.registry.occupancy;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Người ở báo đã dọn (spec Đợt 13, H8); lượt vẫn giữ chỗ tới khi xác nhận trả. */
public record StayReturnReportRequest(@NotNull Integer version, @Size(max = 500) String note) {

	public StayReturnReportRequest {
		note = Text.trimToNull(note);
	}

}
