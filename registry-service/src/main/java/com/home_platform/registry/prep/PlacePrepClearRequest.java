package com.home_platform.registry.prep;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Xác nhận đã xong một điều kiện: ngày, ghi chú và người xác nhận. */
public record PlacePrepClearRequest(@NotNull Integer version, @NotNull LocalDate clearedOn,
		@Size(max = 500) String note, Long clearedById) {

	public PlacePrepClearRequest {
		note = Text.trimToNull(note);
	}

}
