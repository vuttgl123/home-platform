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

/** Quy trình của lượt cư trú (spec Đợt 13, H8): xếp chỗ, đổi kế hoạch, nhật ký. */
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

	/** Nhật ký của lượt, cũ nhất trước. */
	@GetMapping("/{id}/events")
	List<StayEventResponse> events(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.events(ctx.workspaceId(), id);
	}

	private OccupancyResponse view(WorkspaceContext ctx, long id) {
		return this.mapper.toResponse(this.occupancies.view(ctx.workspaceId(), id));
	}

}
