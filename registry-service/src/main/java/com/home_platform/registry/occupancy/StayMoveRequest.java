package com.home_platform.registry.occupancy;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Chuyển chỗ (spec Đợt 13, H8): một lượt chờ nhận ở chỗ mới, liên kết với lượt đang ở.
 *
 * @param leaveOn ngày cuối dự kiến ở chỗ cũ
 * @param overCapacityReason lý do chấp nhận vượt sức chứa ở chỗ mới
 */
public record StayMoveRequest(@NotNull Integer version, @NotNull Long placeId, @NotNull LocalDate plannedStartDate,
		LocalDate plannedEndDate, @NotNull LocalDate leaveOn, @NotBlank @Size(max = 500) String reason,
		@Size(max = 500) String overCapacityReason) {

	public StayMoveRequest {
		reason = Text.trimToNull(reason);
		overCapacityReason = Text.trimToNull(overCapacityReason);
	}

}
