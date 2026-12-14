package com.home_platform.registry.occupancy;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Xếp chỗ (spec Đợt 13, H8): một lượt chờ nhận chỗ.
 *
 * @param plannedEndDate ngày cuối dự kiến; trống là chưa biết (lượt mở)
 * @param overCapacityReason lý do chấp nhận vượt sức chứa (H7); chỉ cần khi vượt
 * @param previousId lượt trước của cùng người, khi đây là chỗ chuyển tới
 */
public record StayPlanRequest(@NotNull Long placeId, @NotNull Long personId, @NotNull Relation relation,
		@NotNull LocalDate plannedStartDate, LocalDate plannedEndDate, @Size(max = 500) String note,
		@Size(max = 500) String overCapacityReason, Long previousId) {

	public StayPlanRequest {
		note = Text.trimToNull(note);
		overCapacityReason = Text.trimToNull(overCapacityReason);
	}

}
