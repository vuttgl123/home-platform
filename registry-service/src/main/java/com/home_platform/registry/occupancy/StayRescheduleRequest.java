package com.home_platform.registry.occupancy;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Dời lịch hoặc đổi chỗ của lượt chờ nhận (spec Đợt 13, H8).
 *
 * @param placeId địa điểm mới; trống là giữ chỗ cũ
 */
public record StayRescheduleRequest(@NotNull Integer version, Long placeId, @NotNull LocalDate plannedStartDate,
		LocalDate plannedEndDate, @NotBlank @Size(max = 500) String reason, @Size(max = 500) String overCapacityReason) {

	public StayRescheduleRequest {
		reason = Text.trimToNull(reason);
		overCapacityReason = Text.trimToNull(overCapacityReason);
	}

}
