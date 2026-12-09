package com.home_platform.registry.handover;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Đóng một chênh lệch: ngày xử lý, kết quả và người xác nhận (spec Đợt 13, H10). */
public record ResolveRequest(@NotNull Integer version, @NotNull LocalDate resolvedOn,
		@NotBlank @Size(max = 500) String resolution, Long resolvedById) {

	public ResolveRequest {
		resolution = Text.trimToNull(resolution);
	}

}
