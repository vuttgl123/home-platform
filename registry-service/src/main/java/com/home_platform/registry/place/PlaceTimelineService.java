package com.home_platform.registry.place;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.List;

import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.CursorCodec;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.registry.place.PlaceTimelineController.Group;
import com.home_platform.registry.place.PlaceTimelineController.Position;
import com.home_platform.registry.place.PlaceTimelineController.TimelineEntry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class PlaceTimelineService {

	private final PlaceTimelineRepository timeline;
	private final PlaceService places;

	PlaceTimelineService(PlaceTimelineRepository timeline, PlaceService places) {
		this.timeline = timeline;
		this.places = places;
	}

	@Transactional(readOnly = true)
	CursorPage<TimelineEntry> list(long ws, long place, Group group, CursorRequest page) {
		this.places.get(ws, place);
		var rows = this.timeline.list(ws, place, group, position(page.cursor()), page.limit() + 1);
		return CursorPage.of(rows, page.limit(), entry -> List.of(entry.loggedAt().toString(), Long.toString(entry.id()),
				entry.group().name(), entry.kind()));
	}

	private static Position position(String cursor) {
		if (cursor == null) return null;
		List<String> fields = CursorCodec.decode(cursor);
		if (fields.size() != 4 || !fields.get(3).matches("[A-Z_]{1,30}")) throw new BadRequestException("Invalid timeline cursor");
		try {
			return new Position(Instant.parse(fields.getFirst()), Long.parseLong(fields.get(1)), Group.valueOf(fields.get(2)).name(), fields.getLast());
		}
		catch (IllegalArgumentException | DateTimeParseException error) {
			throw new BadRequestException("Invalid timeline cursor");
		}
	}
}
