package com.home_platform.registry.handover;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import com.home_platform.registry.support.Text;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Lưu nháp biên bản (spec Đợt 13, H9): mọi trường đều tùy chọn.
 *
 * @param version {@code version} của nháp đã đọc; trống là tạo nháp mới
 */
public record HandoverDraftRequest(Integer version, LocalDate handedOn, LocalTime handedTime, LocalDate lastDay,
		Long staffId, @Size(max = 150) String counterpart, @Size(max = 1000) String note,
		@Size(max = 1000) String dissent, @Valid List<@NotNull HandoverLineInput> lines) {

	public HandoverDraftRequest {
		counterpart = Text.trimToNull(counterpart);
		note = Text.trimToNull(note);
		dissent = Text.trimToNull(dissent);
		lines = (lines != null) ? lines : List.of();
	}

}
