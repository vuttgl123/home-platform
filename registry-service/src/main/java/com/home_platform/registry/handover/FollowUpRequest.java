package com.home_platform.registry.handover;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Người xử lý, hạn và ghi chú của một chênh lệch đang mở; ghi đè cả ba. */
public record FollowUpRequest(@NotNull Integer version, Long assigneeId, LocalDate dueOn,
		@Size(max = 500) String note) {

	public FollowUpRequest {
		note = Text.trimToNull(note);
	}

}
