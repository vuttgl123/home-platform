package com.home_platform.registry.handover;

import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

/**
 * Sửa một mục của biên bản đã xác nhận ({@code id} có giá trị) hoặc thêm mục ({@code id} trống). Trường
 * trống là giữ nguyên; món và tên chỉ đổi được ở mục không thuộc biên bản nhận.
 */
public record LineCorrection(Long id, Long itemId, @Size(max = 200) String label,
		@Min(0) @Max(1_000_000) Integer qty, @Size(max = 200) String condition, LineOutcome outcome,
		@Size(max = 500) String note) {

	public LineCorrection {
		label = Text.trimToNull(label);
		condition = Text.trimToNull(condition);
		note = Text.trimToNull(note);
	}

}
