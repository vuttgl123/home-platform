package com.home_platform.registry.staydoc;

import java.time.Instant;
import java.time.LocalDate;

public record StayDocumentResponse(long id, long occupancyId, String docType, String refNo, LocalDate validFrom,
		LocalDate validUntil, Long deposit, String note, Long replacedBy, Instant createdAt, int version) {

	static StayDocumentResponse of(StayDocument row) {
		return new StayDocumentResponse(row.id(), row.occupancyId(), row.docType(), row.refNo(), row.validFrom(),
				row.validUntil(), row.deposit(), row.note(), row.replacedBy(), row.createdAt(), row.version());
	}

}
