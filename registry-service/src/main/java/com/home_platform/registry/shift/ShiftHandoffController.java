package com.home_platform.registry.shift;

import java.time.LocalDate;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/shift-handoffs")
class ShiftHandoffController {

	private final ShiftHandoffService service;

	ShiftHandoffController(ShiftHandoffService service) {
		this.service = service;
	}

	@GetMapping
	CursorPage<ShiftHandoffService.PacketSummary> listShiftHandoffs(WorkspaceContext ctx,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate shiftOn,
			@RequestParam(required = false) Long placeId, CursorRequest page) {
		return this.service.list(ctx, shiftOn, placeId, page);
	}

	@GetMapping("/preview")
	ShiftHandoffService.Preview previewShiftHandoff(WorkspaceContext ctx,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate shiftOn,
			@RequestParam(required = false) Long placeId) {
		return this.service.preview(ctx, shiftOn, placeId);
	}

	@PostMapping
	ShiftHandoffService.Packet saveShiftHandoff(WorkspaceContext ctx, @Valid @RequestBody ShiftHandoffService.CloseRequest request) {
		return this.service.close(ctx, request);
	}

	@GetMapping("/{id}")
	ShiftHandoffService.Packet getShiftHandoff(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.get(ctx.workspaceId(), id);
	}

	@PostMapping("/{id}/notes")
	ShiftHandoffService.Packet annotateShiftHandoff(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody ShiftHandoffService.NoteRequest request) {
		return this.service.annotate(ctx, id, request);
	}
}
