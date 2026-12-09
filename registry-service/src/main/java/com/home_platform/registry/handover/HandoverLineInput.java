package com.home_platform.registry.handover;

import java.time.LocalDate;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

/**
 * Một mục gửi lên của biên bản: mục của biên bản nhận ({@code baselineLineId}), món trong kho
 * ({@code itemId}) hoặc tên tự do ({@code label}).
 *
 * @param qty số lượng; trống là số của biên bản nhận, hoặc 1
 * @param outcome kết quả đối chiếu; trống là {@code OK}, hay {@code EXTRA} với mục thêm vào biên bản trả
 * @param assigneeId người xử lý chênh lệch, với mục cần theo dõi
 */
public record HandoverLineInput(Long baselineLineId, Long itemId, @Size(max = 200) String label,
		@Min(0) @Max(1_000_000) Integer qty, @Size(max = 200) String condition, LineOutcome outcome,
		@Size(max = 500) String note, Long assigneeId, LocalDate dueOn) {

	public HandoverLineInput {
		label = Text.trimToNull(label);
		condition = Text.trimToNull(condition);
		note = Text.trimToNull(note);
	}

}
