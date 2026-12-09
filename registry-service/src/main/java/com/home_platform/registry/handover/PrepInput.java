package com.home_platform.registry.handover;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Đánh dấu địa điểm cần chuẩn bị ngay khi trả chỗ (spec Đợt 13, H8, H10). */
public record PrepInput(@NotBlank @Size(max = 500) String reason, LocalDate dueOn, Long assigneeId) {

	public PrepInput {
		reason = Text.trimToNull(reason);
	}

}
