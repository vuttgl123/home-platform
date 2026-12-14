package com.home_platform.registry.prep;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Đánh dấu địa điểm cần chuẩn bị: lý do, hạn và người xử lý (hai trường sau tùy chọn). */
public record PlacePrepRequest(@NotBlank @Size(max = 500) String reason, LocalDate dueOn, Long assigneeId) {

	public PlacePrepRequest {
		reason = Text.trimToNull(reason);
	}

}
