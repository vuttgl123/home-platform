package com.home_platform.registry.work;

import com.home_platform.common.context.WorkspaceContext;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class WorkCostController {

	private final WorkCostService service;

	WorkCostController(WorkCostService service) {
		this.service = service;
	}

	@GetMapping("/work-items/{id}/cost")
	WorkCostService.Cost getWorkCost(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.get(ctx.workspaceId(), id);
	}

	@PutMapping("/work-items/{id}/cost")
	WorkCostService.Cost saveWorkCost(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody WorkCostService.CostInput request) {
		return this.service.save(ctx, id, request);
	}
}
