package com.home_platform.registry.staydoc;

import java.time.Instant;
import java.time.LocalDate;

import lombok.With;

/**
 * Một dòng của {@code reg_stay_document}: giấy tờ tham chiếu của lượt (spec Đợt 13, H12). Gia hạn tạo
 * dòng mới, dòng cũ trỏ tới nó qua {@code replacedBy}.
 *
 * @param deposit tiền cọc theo giấy tờ, đồng
 */
@With
public record StayDocument(long workspaceId, long id, long occupancyId, String docType, String refNo,
		LocalDate validFrom, LocalDate validUntil, Long deposit, String note, Long replacedBy, Instant createdAt,
		long createdBy, Instant updatedAt, long updatedBy, int version, Instant deletedAt) {

	static StayDocument of(long occupancyId, StayDocumentRequest request) {
		return new StayDocument(0, 0, occupancyId, request.docType(), request.refNo(), request.validFrom(),
				request.validUntil(), request.deposit(), request.note(), null, null, 0, null, 0, 0, null);
	}

}
