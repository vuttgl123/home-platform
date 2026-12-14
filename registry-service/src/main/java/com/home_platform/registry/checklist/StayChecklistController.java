package com.home_platform.registry.checklist;

import com.home_platform.common.context.WorkspaceContext;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class StayChecklistController {

	private final StayChecklistService service;

	StayChecklistController(StayChecklistService service) {
		this.service = service;
	}

	@GetMapping("/place-types/{id}/handover-checklist")
	StayChecklistService.Template getRoomChecklistTemplate(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.getTemplate(ctx.workspaceId(), id);
	}

	@PutMapping("/place-types/{id}/handover-checklist")
	StayChecklistService.Template saveRoomChecklistTemplate(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayChecklistService.Template request) {
		return this.service.saveTemplate(ctx, id, request);
	}

	@GetMapping("/occupancies/{id}/readiness-checklist")
	StayChecklistService.Checklist getStayChecklist(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.get(ctx.workspaceId(), id);
	}

	@PutMapping("/occupancies/{id}/readiness-checklist")
	StayChecklistService.Checklist saveStayChecklist(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayChecklistService.SaveChecklist request) {
		return this.service.save(ctx, id, request);
	}

	@PostMapping("/occupancies/{id}/readiness-checklist/{position}/issue")
	StayChecklistService.Checklist openChecklistIssue(WorkspaceContext ctx, @PathVariable long id, @PathVariable int position) {
		return this.service.issue(ctx, id, position);
	}
}
