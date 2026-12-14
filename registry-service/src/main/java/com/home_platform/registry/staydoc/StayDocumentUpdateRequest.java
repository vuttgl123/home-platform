package com.home_platform.registry.staydoc;

import java.time.LocalDate;

import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Sửa lỗi gõ của một giấy tờ; gia hạn thì dùng {@code renew}. */
public record StayDocumentUpdateRequest(@NotNull Integer version, @NotBlank @Size(max = 100) String docType,
		@Size(max = 100) String refNo, LocalDate validFrom, LocalDate validUntil,
		@Min(0) @Max(ItemService.MAX_AMOUNT) Long deposit, @Size(max = 500) String note) {

	public StayDocumentUpdateRequest {
		docType = Text.trimToNull(docType);
		refNo = Text.trimToNull(refNo);
		note = Text.trimToNull(note);
	}

}
