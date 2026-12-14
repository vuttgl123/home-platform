package com.home_platform.registry.handover;

import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.registry.occupancy.OccupancyMapper;
import com.home_platform.registry.occupancy.OccupancyResponse;
import com.home_platform.registry.occupancy.OccupancyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Nhận, trả chỗ và biên bản của một lượt (spec Đợt 13, H8, H9). */
@RestController
class HandoverController {

	private final HandoverService service;

	private final OccupancyService occupancies;

	private final OccupancyMapper occupancyMapper;

	HandoverController(HandoverService service, OccupancyService occupancies, OccupancyMapper occupancyMapper) {
		this.service = service;
		this.occupancies = occupancies;
		this.occupancyMapper = occupancyMapper;
	}

	/** Nhận chỗ kèm biên bản nhận đã xác nhận. */
	@PostMapping("/occupancies/{id}/check-in")
	@ResponseStatus(HttpStatus.CREATED)
	OccupancyResponse checkIn(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody CheckInRequest request) {
		this.service.checkIn(ctx, id, request);
		return view(ctx, id);
	}

	/** Trả chỗ kèm biên bản trả đã xác nhận. */
	@PostMapping("/occupancies/{id}/check-out")
	@ResponseStatus(HttpStatus.CREATED)
	OccupancyResponse checkOut(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody CheckOutRequest request) {
		this.service.checkOut(ctx, id, request);
		return view(ctx, id);
	}

	/** Biên bản của lượt: nhận trước trả, bản đã xác nhận trước nháp. */
	@GetMapping("/occupancies/{id}/handovers")
	List<HandoverResponse> list(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.list(ctx.workspaceId(), id);
	}

	@GetMapping("/occupancies/{id}/handovers/{handoverId}/versions/{version}")
	HandoverResponse getHandoverPrintVersion(WorkspaceContext ctx, @PathVariable long id, @PathVariable long handoverId,
			@PathVariable int version) {
		return this.service.printVersion(ctx.workspaceId(), id, handoverId, version);
	}

	/** Lưu nháp biên bản. */
	@PutMapping("/occupancies/{id}/handovers/{kind}/draft")
	HandoverResponse saveDraft(WorkspaceContext ctx, @PathVariable long id, @PathVariable HandoverKind kind,
			@Valid @RequestBody HandoverDraftRequest request) {
		return this.service.saveDraft(ctx, id, kind, request);
	}

	/** Bỏ nháp biên bản. */
	@DeleteMapping("/occupancies/{id}/handovers/{kind}/draft")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void discardDraft(WorkspaceContext ctx, @PathVariable long id, @PathVariable HandoverKind kind,
			@RequestParam int version) {
		this.service.discardDraft(ctx, id, kind, version);
	}

	/** Đính chính biên bản đã xác nhận. */
	@PostMapping("/handovers/{id}/correct")
	HandoverResponse correct(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody HandoverCorrectionRequest request) {
		return this.service.correct(ctx, id, request);
	}

	/** Người xử lý, hạn và ghi chú của một chênh lệch đang mở. */
	@PutMapping("/handover-lines/{id}/follow-up")
	HandoverLineResponse followUp(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody FollowUpRequest request) {
		return this.service.followUp(ctx, id, request);
	}

	/** Đóng một chênh lệch: đã xử lý. */
	@PostMapping("/handover-lines/{id}/resolve")
	HandoverLineResponse resolve(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody ResolveRequest request) {
		return this.service.resolve(ctx, id, request);
	}

	private OccupancyResponse view(WorkspaceContext ctx, long id) {
		return this.occupancyMapper.toResponse(this.occupancies.view(ctx.workspaceId(), id));
	}

}
