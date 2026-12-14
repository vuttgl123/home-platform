package com.home_platform.registry.handover;

import java.time.LocalDate;
import java.util.List;

import com.home_platform.registry.support.Text;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Nhận chỗ (spec Đợt 13, H8): biên bản nhận được xác nhận cùng lúc.
 *
 * @param version {@code version} của lượt client đã đọc
 * @param handedOn ngày nhận thực tế
 * @param staffId người phụ trách
 * @param counterpart bên nhận; trống là tên người cư trú
 * @param lines các mục bàn giao; rỗng là chỉ giao chỗ
 * @param overCapacityReason lý do chấp nhận vượt sức chứa khi nhận sớm hơn lịch
 */
public record CheckInRequest(@NotNull Integer version, @NotNull LocalDate handedOn, Long staffId,
		@Size(max = 150) String counterpart, @Size(max = 1000) String note,
		@Valid List<@NotNull HandoverLineInput> lines, @Size(max = 500) String overCapacityReason) {

	public CheckInRequest {
		counterpart = Text.trimToNull(counterpart);
		note = Text.trimToNull(note);
		lines = (lines != null) ? lines : List.of();
		overCapacityReason = Text.trimToNull(overCapacityReason);
	}

}
