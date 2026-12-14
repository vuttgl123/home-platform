package com.home_platform.registry.place;

import java.time.Instant;
import java.time.LocalDate;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class PlaceTimelineController {

	private final PlaceTimelineService service;

	PlaceTimelineController(PlaceTimelineService service) {
		this.service = service;
	}

	@GetMapping("/places/{id}/operations-timeline")
	CursorPage<TimelineEntry> getPlaceTimeline(WorkspaceContext ctx, @PathVariable long id,
			@RequestParam(required = false) Group group, CursorRequest page) {
		return this.service.list(ctx.workspaceId(), id, group, page);
	}

	enum Group { STAY, INVENTORY, MAINTENANCE, PREPARATION }

	record Position(Instant at, long id, String group, String kind) { }

	record TimelineEntry(long id, Instant loggedAt, Group group, String kind, long recordId, Long detailId,
			String title, String note, LocalDate eventOn) { }
}
