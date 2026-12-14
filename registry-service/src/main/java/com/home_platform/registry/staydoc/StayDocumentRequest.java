package com.home_platform.registry.staydoc;

import java.time.LocalDate;

import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Một giấy tờ của lượt (spec Đợt 13, H12).
 *
 * @param docType loại, chữ tự do ("Hợp đồng", "Tạm trú")
 * @param validUntil ngày hết hạn; không trước {@code validFrom}
 * @param deposit tiền cọc theo giấy tờ, đồng, từ 0 tới {@value ItemService#MAX_AMOUNT}
 */
public record StayDocumentRequest(@NotBlank @Size(max = 100) String docType, @Size(max = 100) String refNo,
		LocalDate validFrom, LocalDate validUntil, @Min(0) @Max(ItemService.MAX_AMOUNT) Long deposit,
		@Size(max = 500) String note) {

	public StayDocumentRequest {
		docType = Text.trimToNull(docType);
		refNo = Text.trimToNull(refNo);
		note = Text.trimToNull(note);
	}

}
