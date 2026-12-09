package com.home_platform.registry.occupancy;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Gia hạn hoặc đổi ngày cuối dự kiến của lượt đã nhận (spec Đợt 13, H8).
 *
 * @param plannedEndDate ngày cuối dự kiến mới; trống là chưa biết
 */
public record StayExtendRequest(@NotNull Integer version, LocalDate plannedEndDate,
		@NotBlank @Size(max = 500) String reason, @Size(max = 500) String overCapacityReason) {

	public StayExtendRequest {
		reason = Text.trimToNull(reason);
		overCapacityReason = Text.trimToNull(overCapacityReason);
	}

}
