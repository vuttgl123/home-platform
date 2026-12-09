package com.home_platform.registry.handover;

import java.time.Instant;
import java.time.LocalDate;

import lombok.With;

/**
 * Một dòng của {@code reg_handover_line}: một mục của biên bản (spec Đợt 13, H9, H10). {@code label} và
 * {@code itemCode} là tên, mã của món lúc lưu, để tra đúng dù về sau món đổi tên hay bị thay.
 *
 * @param baselineLineId mục tương ứng của biên bản nhận, với mục của biên bản trả
 * @param expectedQty số lượng ở biên bản nhận
 * @param followStatus {@code OPEN} khi chênh lệch cần theo dõi; trống với mục không có chênh lệch và mục nháp
 */
@With
public record HandoverLine(long workspaceId, long id, long handoverId, int position, Long baselineLineId, Long itemId,
		String label, String itemCode, Integer expectedQty, int qty, String conditionText, LineOutcome outcome,
		String note, FollowStatus followStatus, Long assigneeId, LocalDate dueOn, String followNote, String resolution,
		LocalDate resolvedOn, Long resolvedById, Instant resolvedAt, Instant createdAt, long createdBy,
		Instant updatedAt, long updatedBy, int version, Instant deletedAt) {

	static HandoverLine of(long handoverId, int position, String label, int qty, LineOutcome outcome) {
		return new HandoverLine(0, 0, handoverId, position, null, null, label, null, null, qty, null, outcome, null,
				null, null, null, null, null, null, null, null, null, 0, null, 0, 0, null);
	}

}
