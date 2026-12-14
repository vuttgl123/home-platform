package com.home_platform.registry.occupancy;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Ghi liên hệ (spec Đợt 13, H8): không đổi lịch.
 *
 * @param reviewOn mốc xem lại; trống là bỏ mốc đang có
 */
public record StayContactRequest(@NotNull Integer version, @NotBlank @Size(max = 500) String note,
		LocalDate reviewOn) {

	public StayContactRequest {
		note = Text.trimToNull(note);
	}

}
