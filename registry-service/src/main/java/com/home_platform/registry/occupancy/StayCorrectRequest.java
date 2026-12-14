package com.home_platform.registry.occupancy;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Đính chính ngày thực tế (spec Đợt 13, H8): ngày nhận của lượt đã nhận, ngày nhận và ngày ở cuối của
 * lượt đã trả. Trường trống là giữ nguyên.
 */
public record StayCorrectRequest(@NotNull Integer version, LocalDate startDate, LocalDate endDate,
		@NotBlank @Size(max = 500) String reason) {

	public StayCorrectRequest {
		reason = Text.trimToNull(reason);
	}

}
