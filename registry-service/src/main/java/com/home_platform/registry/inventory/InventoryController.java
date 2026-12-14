package com.home_platform.registry.inventory;

import java.time.LocalDate;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.registry.inventory.InventoryRecords.Inventory;
import com.home_platform.registry.inventory.InventoryRecords.Label;
import com.home_platform.registry.inventory.InventoryRecords.LabelKind;
import com.home_platform.registry.inventory.InventoryRecords.PendingReview;
import com.home_platform.registry.inventory.InventoryRecords.View;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/inventories")
class InventoryController {

	private final InventoryService service;

	InventoryController(InventoryService service) {
		this.service = service;
	}

	@GetMapping
	CursorPage<Inventory> listInventories(WorkspaceContext ctx, CursorRequest page) {
		return this.service.list(ctx.workspaceId(), page);
	}

	@GetMapping("/review-queue")
	CursorPage<PendingReview> listPendingInventoryReviews(WorkspaceContext ctx,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate shiftOn,
			@RequestParam(required = false) Long placeId, CursorRequest page) {
		return this.service.pendingReviews(ctx.workspaceId(), shiftOn, placeId, page);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	View createInventory(WorkspaceContext ctx, @Valid @RequestBody InventoryRequests.CreateInventory request) {
		return this.service.create(ctx, request);
	}

	@GetMapping("/{id}")
	View getInventory(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.get(ctx.workspaceId(), id);
	}

	@PostMapping("/{id}/rooms/{placeId}/enter")
	View enterInventoryRoom(WorkspaceContext ctx, @PathVariable long id, @PathVariable long placeId,
			@Valid @RequestBody InventoryRequests.RoomCheck request) {
		return this.service.enter(ctx, id, placeId, request);
	}

	@PostMapping("/{id}/rooms/{placeId}/counted")
	View finishInventoryRoom(WorkspaceContext ctx, @PathVariable long id, @PathVariable long placeId,
			@Valid @RequestBody InventoryRequests.RoomCheck request) {
		return this.service.finishRoom(ctx, id, placeId, request);
	}

	@PostMapping("/{id}/observations")
	View recordObservation(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody InventoryRequests.Observe request) {
		return this.service.observe(ctx, id, request);
	}

	@PostMapping("/{id}/decisions")
	View recordInventoryDecision(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody InventoryRequests.Review request) {
		return this.service.review(ctx, id, request);
	}

	@PostMapping("/{id}/submit")
	View submitInventory(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody InventoryRequests.Phase request) {
		return this.service.submit(ctx, id, request);
	}

	@PostMapping("/{id}/confirm")
	View confirmInventory(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody InventoryRequests.Phase request) {
		return this.service.confirm(ctx, id, request);
	}

	@GetMapping("/identify")
	Label identifyInventoryLabel(WorkspaceContext ctx, @RequestParam LabelKind kind, @RequestParam String code) {
		return this.service.identify(ctx.workspaceId(), kind, code);
	}

	@GetMapping("/labels")
	CursorPage<Label> listInventoryLabels(WorkspaceContext ctx, @RequestParam LabelKind kind, @RequestParam(required = false) Long rootId,
			@RequestParam(required = false) Long categoryId, CursorRequest page) {
		return this.service.labels(ctx.workspaceId(), kind, rootId, categoryId, page);
	}

}
