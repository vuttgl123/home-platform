package com.home_platform.registry.handover;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import com.home_platform.registry.support.Text;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Trả chỗ (spec Đợt 13, H8): biên bản trả được xác nhận cùng lúc.
 *
 * @param version {@code version} của lượt client đã đọc
 * @param lastDay ngày cuối cùng còn ở
 * @param handedOn ngày tiếp quản chỗ
 * @param handedTime giờ tiếp quản; trống là không ghi
 * @param dissent ý kiến bảo lưu của bên trả
 * @param lines mọi mục của biên bản nhận, kèm mục phát sinh
 * @param prep đánh dấu địa điểm cần chuẩn bị; trống là không
 */
public record CheckOutRequest(@NotNull Integer version, @NotNull LocalDate lastDay, @NotNull LocalDate handedOn,
		LocalTime handedTime, Long staffId, @Size(max = 150) String counterpart, @Size(max = 1000) String note,
		@Size(max = 1000) String dissent, @Valid List<@NotNull HandoverLineInput> lines,
		@Valid PrepInput prep) {

	public CheckOutRequest {
		counterpart = Text.trimToNull(counterpart);
		note = Text.trimToNull(note);
		dissent = Text.trimToNull(dissent);
		lines = (lines != null) ? lines : List.of();
	}

}
