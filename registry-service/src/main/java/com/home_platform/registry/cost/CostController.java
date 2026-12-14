package com.home_platform.registry.cost;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.CursorRequest;
import io.swagger.v3.oas.annotations.Parameter;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tiền đã chi cho đồ đạc (spec Đợt 12). Kỳ là {@code from}, {@code to} dạng {@code yyyy-MM}, gồm cả hai đầu; đầu
 * nào trống thì không chặn. {@code rootId} lấy một địa điểm và mọi nơi bên trong nó.
 */
@RestController
@RequestMapping("/costs")
class CostController {

	private static final String MONTH = "Tháng dạng yyyy-MM; trống là không chặn đầu này";

	private static final String ROOT = "Địa điểm, tính cả mọi nơi bên trong; trống là cả không gian";

	private final CostService service;

	CostController(CostService service) {
		this.service = service;
	}

	/** Đối soát công việc có chi phí và bảo trì chưa liên kết, theo cây địa điểm và kỳ. */
	@GetMapping("/reconciliation")
	CostReconciliation reconciliation(WorkspaceContext ctx,
			@Parameter(description = MONTH) @RequestParam(required = false) String from,
			@Parameter(description = MONTH) @RequestParam(required = false) String to,
			@Parameter(description = ROOT) @RequestParam(required = false) Long rootId,
			@RequestParam(required = false) Long categoryId, CursorRequest page) {
		return this.service.reconciliation(ctx.workspaceId(), CostPeriod.parse(from, to), rootId, categoryId, page);
	}

	/** Từng tháng (cần đủ {@code from}, {@code to}) hay từng năm của kỳ. */
	@GetMapping("/timeline")
	CostTimelineResponse timeline(WorkspaceContext ctx, @RequestParam(defaultValue = "MONTH") CostUnit unit,
			@Parameter(description = MONTH) @RequestParam(required = false) String from,
			@Parameter(description = MONTH) @RequestParam(required = false) String to,
			@Parameter(description = ROOT) @RequestParam(required = false) Long rootId,
			@RequestParam(required = false) Long categoryId) {
		return this.service.timeline(ctx.workspaceId(), unit, CostPeriod.parse(from, to), rootId, categoryId);
	}

	/** Các địa điểm ngay bên trong {@code rootId} có khoản chi, nhiều nhất trước. */
	@GetMapping("/places")
	CostPlacesResponse places(WorkspaceContext ctx,
			@Parameter(description = MONTH) @RequestParam(required = false) String from,
			@Parameter(description = MONTH) @RequestParam(required = false) String to,
			@Parameter(description = ROOT) @RequestParam(required = false) Long rootId,
			@RequestParam(required = false) Long categoryId) {
		return this.service.places(ctx.workspaceId(), CostPeriod.parse(from, to), rootId, categoryId);
	}

	/** Các món chi nhiều nhất của kỳ. */
	@GetMapping("/items")
	CostItemsResponse items(WorkspaceContext ctx,
			@Parameter(description = MONTH) @RequestParam(required = false) String from,
			@Parameter(description = MONTH) @RequestParam(required = false) String to,
			@Parameter(description = ROOT) @RequestParam(required = false) Long rootId,
			@RequestParam(required = false) Long categoryId) {
		return this.service.items(ctx.workspaceId(), CostPeriod.parse(from, to), rootId, categoryId);
	}

	/** Tổng mọi lúc của một món. */
	@GetMapping("/items/{itemId}")
	CostAmounts ofItem(WorkspaceContext ctx, @PathVariable long itemId) {
		return this.service.ofItem(ctx.workspaceId(), itemId);
	}

}
