package com.home_platform.registry.occupancy;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Khôi phục lượt hủy nhầm (spec Đợt 13, H8). */
public record StayReinstateRequest(@NotNull Integer version, @NotBlank @Size(max = 500) String reason,
		@Size(max = 500) String overCapacityReason) {

	public StayReinstateRequest {
		reason = Text.trimToNull(reason);
		overCapacityReason = Text.trimToNull(overCapacityReason);
	}

}
