package com.home_platform.registry.waitinglist;

import java.time.LocalDate;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.registry.capacity.VacancyResponse;
import com.home_platform.registry.waitinglist.WaitingList.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class WaitingListController {
	private final WaitingListService service;

	WaitingListController(WaitingListService service) {
		this.service = service;
	}

	@GetMapping("/stay-waitlist")
	ListPage listWaitingNeeds(WorkspaceContext ctx, @RequestParam(required = false) @Positive Long roomId,
			@RequestParam(required = false) @Positive Long areaId, @RequestParam(required = false) @Positive Long ownerId,
			@RequestParam(required = false) LocalDate from, @RequestParam(required = false) LocalDate through,
			@RequestParam(defaultValue = "false") boolean due, @RequestParam(defaultValue = "false") boolean history,
			@RequestParam(defaultValue = "0") long after, @RequestParam(defaultValue = "30") @Min(1) @Max(100) int limit) {
		return this.service.list(ctx.workspaceId(), new Filters(roomId, areaId, ownerId, from, through, due, history, after, limit));
	}

	@GetMapping("/stay-waitlist/{id}")
	Details getWaitingNeed(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.detail(ctx.workspaceId(), id);
	}

	@GetMapping("/stay-waitlist/{id}/matches")
	CursorPage<VacancyResponse> matchWaitingNeed(WorkspaceContext ctx, @PathVariable long id, CursorRequest cursor) {
		return this.service.matches(ctx.workspaceId(), id, cursor);
	}

	@PostMapping("/stay-waitlist")
	@ResponseStatus(HttpStatus.CREATED)
	Details createWaitingNeed(WorkspaceContext ctx, @Valid @RequestBody Intake request) {
		return this.service.intake(ctx, request);
	}

	@PostMapping("/stay-waitlist/{id}/actions")
	Details changeWaitingNeed(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody Change request) {
		return this.service.change(ctx, id, request);
	}
}
