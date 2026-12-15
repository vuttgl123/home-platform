package com.home_platform.registry.roomops;

import java.util.List;
import java.util.function.ToLongFunction;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.registry.roomops.RoomOperations.*;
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
class RoomOperationsController {

	private final ResidentReportService reports;
	private final RoomSuspensionService suspensions;

	RoomOperationsController(ResidentReportService reports, RoomSuspensionService suspensions) {
		this.reports = reports;
		this.suspensions = suspensions;
	}

	@GetMapping("/resident-reports")
	Page<Report> reports(WorkspaceContext ctx, @RequestParam(required = false) @Positive Long placeId,
			@RequestParam(defaultValue = "false") boolean history, @RequestParam(required = false) @Positive Long before,
			@RequestParam(defaultValue = "50") @Min(1) @Max(100) int limit) {
		return page(this.reports.list(ctx.workspaceId(), placeId, history, before == null ? Long.MAX_VALUE : before, limit + 1),
			limit, Report::id);
	}

	@GetMapping("/resident-reports/{id}")
	ReportDetail report(WorkspaceContext ctx, @PathVariable long id) {
		return this.reports.detail(ctx.workspaceId(), id);
	}

	@PostMapping("/resident-reports")
	@ResponseStatus(HttpStatus.CREATED)
	ReportDetail createReport(WorkspaceContext ctx, @Valid @RequestBody CreateReport request) {
		return this.reports.create(ctx, request);
	}

	@PostMapping("/resident-reports/{id}/actions")
	ReportDetail changeReport(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody ChangeReport request) {
		return this.reports.change(ctx, id, request);
	}

	@GetMapping("/room-suspensions")
	Page<Suspension> suspensions(WorkspaceContext ctx, @RequestParam(required = false) @Positive Long placeId,
			@RequestParam(defaultValue = "false") boolean history, @RequestParam(required = false) @Positive Long before,
			@RequestParam(defaultValue = "50") @Min(1) @Max(100) int limit) {
		return page(this.suspensions.list(ctx.workspaceId(), placeId, history, before == null ? Long.MAX_VALUE : before, limit + 1),
			limit, Suspension::id);
	}

	@GetMapping("/room-suspensions/{id}")
	SuspensionDetail suspension(WorkspaceContext ctx, @PathVariable long id) {
		return this.suspensions.detail(ctx.workspaceId(), id);
	}

	@PostMapping("/room-suspensions")
	@ResponseStatus(HttpStatus.CREATED)
	SuspensionDetail createSuspension(WorkspaceContext ctx, @Valid @RequestBody CreateSuspension request) {
		return this.suspensions.create(ctx, request);
	}

	@PostMapping("/room-suspensions/{id}/actions")
	SuspensionDetail changeSuspension(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody ChangeSuspension request) {
		return this.suspensions.change(ctx, id, request);
	}

	record Page<T>(List<T> items, Long nextBefore) {
	}

	private static <T> Page<T> page(List<T> items, int limit, ToLongFunction<T> id) {
		return items.size() <= limit ? new Page<>(items, null)
			: new Page<>(items.subList(0, limit), id.applyAsLong(items.get(limit - 1)));
	}
}
