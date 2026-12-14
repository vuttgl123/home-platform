package com.home_platform.registry.handover;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import com.home_platform.registry.support.Text;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Đính chính biên bản đã xác nhận (spec Đợt 13, H9). Trường phần đầu trống là giữ nguyên; mục không
 * nhắc tới giữ nguyên, không bỏ được mục nào.
 *
 * @param version {@code version} của biên bản client đã đọc
 */
public record HandoverCorrectionRequest(@NotNull Integer version, @NotBlank @Size(max = 500) String reason,
		LocalDate handedOn, LocalTime handedTime, Long staffId, @Size(max = 150) String counterpart,
		@Size(max = 1000) String note, @Size(max = 1000) String dissent,
		@Valid List<@NotNull LineCorrection> lines) {

	public HandoverCorrectionRequest {
		reason = Text.trimToNull(reason);
		counterpart = Text.trimToNull(counterpart);
		note = Text.trimToNull(note);
		dissent = Text.trimToNull(dissent);
		lines = (lines != null) ? lines : List.of();
	}

}
