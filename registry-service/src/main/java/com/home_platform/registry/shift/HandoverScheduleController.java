package com.home_platform.registry.shift;

import java.time.LocalDate;
import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class HandoverScheduleController {

	private final HandoverScheduleService service;

	HandoverScheduleController(HandoverScheduleService service) {
		this.service = service;
	}

	@GetMapping("/handover-schedule")
	List<HandoverScheduleService.ScheduleRow> getHandoverSchedule(WorkspaceContext ctx,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
			@RequestParam(defaultValue = "7") int days, @RequestParam(required = false) Long placeId) {
		return this.service.list(ctx, from, days, placeId);
	}
}
