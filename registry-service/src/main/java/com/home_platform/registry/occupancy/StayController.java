package com.home_platform.registry.occupancy;

import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Quy trình của lượt cư trú (spec Đợt 13, H8): xếp chỗ, đổi kế hoạch, hủy, chuyển chỗ, nhật ký. */
@RestController
@RequestMapping("/occupancies")
class StayController {

	private final StayService service;

	private final OccupancyService occupancies;

	private final OccupancyMapper mapper;

	StayController(StayService service, OccupancyService occupancies, OccupancyMapper mapper) {
		this.service = service;
		this.occupancies = occupancies;
		this.mapper = mapper;
	}

	/** Xếp chỗ: một lượt chờ nhận chỗ. */
	@PostMapping("/plan")
	@ResponseStatus(HttpStatus.CREATED)
	OccupancyResponse plan(WorkspaceContext ctx, @Valid @RequestBody StayPlanRequest request) {
		return view(ctx, this.service.plan(ctx, request).id());
	}

	@PostMapping("/{id}/reschedule")
	OccupancyResponse reschedule(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayRescheduleRequest request) {
		this.service.reschedule(ctx, id, request);
		return view(ctx, id);
	}

	@PostMapping("/{id}/extend")
	OccupancyResponse extend(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayExtendRequest request) {
		this.service.extend(ctx, id, request);
		return view(ctx, id);
	}

	@PostMapping("/{id}/contact")
	OccupancyResponse contact(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayContactRequest request) {
		this.service.contact(ctx, id, request);
		return view(ctx, id);
	}

	@PostMapping("/{id}/report-return")
	OccupancyResponse reportReturn(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayReturnReportRequest request) {
		this.service.reportReturn(ctx, id, request);
		return view(ctx, id);
	}

	@PostMapping("/{id}/cancel")
	OccupancyResponse cancel(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayCancelRequest request) {
		this.service.cancel(ctx, id, request);
		return view(ctx, id);
	}

	@PostMapping("/{id}/reinstate")
	OccupancyResponse reinstate(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayReinstateRequest request) {
		this.service.reinstate(ctx, id, request);
		return view(ctx, id);
	}

	/** Chuyển chỗ; trả lượt mới ở chỗ chuyển tới. */
	@PostMapping("/{id}/move")
	@ResponseStatus(HttpStatus.CREATED)
	OccupancyResponse move(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody StayMoveRequest request) {
		return view(ctx, this.service.move(ctx, id, request).id());
	}

	@PostMapping("/{id}/correct")
	OccupancyResponse correct(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayCorrectRequest request) {
		this.service.correct(ctx, id, request);
		return view(ctx, id);
	}

	/** Nhật ký của lượt, cũ nhất trước. */
	@GetMapping("/{id}/events")
	List<StayEventResponse> events(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.events(ctx.workspaceId(), id);
	}

	private OccupancyResponse view(WorkspaceContext ctx, long id) {
		return this.mapper.toResponse(this.occupancies.view(ctx.workspaceId(), id));
	}

}
