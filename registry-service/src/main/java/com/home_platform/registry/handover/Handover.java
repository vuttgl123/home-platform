package com.home_platform.registry.handover;

import java.time.Instant;
import java.time.LocalDate;

import lombok.With;

/**
 * Một dòng của {@code reg_handover}: biên bản nhận hay trả chỗ của một lượt (spec Đợt 13, H9).
 *
 * @param handedTime giờ tiếp quản dạng {@code HH:mm}; trống là không ghi
 * @param lastDay ngày ở cuối, chỉ có ở biên bản trả
 * @param noBaseline biên bản trả mà lượt không có biên bản nhận đã xác nhận
 */
@With
public record Handover(long workspaceId, long id, long occupancyId, long placeId, HandoverKind kind,
		HandoverStatus status, LocalDate handedOn, String handedTime, LocalDate lastDay, Long staffId, String counterpart,
		String note, String dissent, boolean noBaseline, Instant confirmedAt, Long confirmedBy, Instant createdAt,
		long createdBy, Instant updatedAt, long updatedBy, int version, Instant deletedAt) {

	/** Một biên bản mới, chưa lưu, chỉ có phần định danh. */
	static Handover of(long occupancyId, long placeId, HandoverKind kind, HandoverStatus status) {
		return new Handover(0, 0, occupancyId, placeId, kind, status, null, null, null, null, null, null, null, false,
				null, null, null, 0, null, 0, 0, null);
	}

}
