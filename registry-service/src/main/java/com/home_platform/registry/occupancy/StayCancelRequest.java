package com.home_platform.registry.occupancy;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Hủy lượt chờ nhận (spec Đợt 13, H8). */
public record StayCancelRequest(@NotNull Integer version, @NotBlank @Size(max = 500) String reason) {

	public StayCancelRequest {
		reason = Text.trimToNull(reason);
	}

}
