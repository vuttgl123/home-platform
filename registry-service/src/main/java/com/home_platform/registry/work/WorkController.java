package com.home_platform.registry.work;

import java.time.LocalDate;
import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/work-items")
class WorkController {

	private final WorkService service;

	WorkController(WorkService service) {
		this.service = service;
	}

	@GetMapping
	CursorPage<WorkView> listWorkItems(WorkspaceContext ctx, @RequestParam(required = false) WorkStatus status,
			@RequestParam(required = false) Long personId, @RequestParam(required = false) String source,
			@RequestParam(required = false) Long placeId, @RequestParam(required = false) String q,
			@RequestParam(required = false) WorkService.Role role, @RequestParam(required = false) WorkService.Focus focus,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate shiftOn,
			@RequestParam(defaultValue = "false") boolean attention,
			@RequestParam(defaultValue = "false") boolean includeClosed,
			@RequestParam(defaultValue = "false") boolean closedOnly, CursorRequest page) {
		return this.service.list(ctx, new WorkService.Filter(status, personId, source, placeId, q, shiftOn, attention,
				includeClosed, closedOnly, role, focus), page);
	}

	@GetMapping("/summary")
	WorkService.Summary summarizeOpenWork(WorkspaceContext ctx, @RequestParam(required = false) Long placeId) {
		return this.service.summary(ctx, placeId);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	WorkView createWorkItem(WorkspaceContext ctx, @Valid @RequestBody WorkRequests.CreateWork request) {
		return this.service.create(ctx, request);
	}

	@GetMapping("/{id}")
	WorkView getWorkItem(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.get(ctx, id);
	}

	@GetMapping("/{id}/events")
	List<WorkEvent> listWorkEvents(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.history(ctx.workspaceId(), id);
	}

	@PostMapping("/{id}/actions")
	WorkView updateWorkItem(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody WorkRequests.Change request) {
		return this.service.change(ctx, id, request);
	}

	@GetMapping("/responsibilities")
	List<WorkSourceRepository.Responsibility> listWorkResponsibilities(WorkspaceContext ctx) {
		return this.service.responsibilities(ctx.workspaceId());
	}

	@PutMapping("/responsibilities/{placeId}")
	List<WorkSourceRepository.Responsibility> assignWorkResponsibility(WorkspaceContext ctx, @PathVariable long placeId,
			@Valid @RequestBody WorkRequests.ResponsibilityUpdate request) {
		return this.service.assignRoom(ctx, placeId, request);
	}

}
