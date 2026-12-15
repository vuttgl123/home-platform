package com.home_platform.registry.work;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.registry.work.OutsourcedRepair.Change;
import com.home_platform.registry.work.OutsourcedRepair.View;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/work-items/{id}/outsourced-repair")
class OutsourcedRepairController {
	private final OutsourcedRepairService service;

	OutsourcedRepairController(OutsourcedRepairService service) {
		this.service = service;
	}

	@GetMapping
	View getOutsourcedRepair(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.get(ctx.workspaceId(), id);
	}

	@PostMapping("/actions")
	View changeOutsourcedRepair(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody Change request) {
		return this.service.change(ctx, id, request);
	}
}
