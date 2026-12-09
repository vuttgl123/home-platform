package com.home_platform.registry.handover;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import org.springframework.stereotype.Component;

/** Biên bản thành {@link HandoverResponse}; tên người và địa điểm lấy theo lô. */
@Component
class HandoverMapper {

	private final PersonService people;

	private final PlaceService places;

	HandoverMapper(PersonService people, PlaceService places) {
		this.people = people;
		this.places = places;
	}

	List<HandoverResponse> toResponses(long workspaceId, List<Handover> handovers, List<HandoverLine> lines) {
		Map<Long, List<HandoverLine>> byHandover = lines.stream()
			.collect(Collectors.groupingBy(HandoverLine::handoverId));
		Map<Long, String> personNames = this.people.names(workspaceId, Stream
			.concat(handovers.stream().map(Handover::staffId),
					lines.stream().flatMap(line -> Stream.of(line.assigneeId(), line.resolvedById())))
			.filter(Objects::nonNull)
			.distinct()
			.toList());
		Map<Long, String> placeNames = this.places.names(workspaceId,
				handovers.stream().map(Handover::placeId).distinct().toList());
		return handovers.stream()
			.map(handover -> new HandoverResponse(handover.id(), handover.occupancyId(), handover.placeId(),
					placeNames.get(handover.placeId()), handover.kind(), handover.status(), handover.handedOn(),
					handover.handedTime(), handover.lastDay(), handover.staffId(), name(personNames, handover.staffId()),
					handover.counterpart(), handover.note(), handover.dissent(), handover.noBaseline(),
					handover.confirmedAt(), handover.confirmedBy(), handover.version(),
					byHandover.getOrDefault(handover.id(), List.of())
						.stream()
						.map(line -> toResponse(line, personNames))
						.toList()))
			.toList();
	}

	HandoverLineResponse toResponse(long workspaceId, HandoverLine line) {
		return toResponse(line, this.people.names(workspaceId, Stream.of(line.assigneeId(), line.resolvedById())
			.filter(Objects::nonNull)
			.distinct()
			.toList()));
	}

	private static HandoverLineResponse toResponse(HandoverLine line, Map<Long, String> personNames) {
		return new HandoverLineResponse(line.id(), line.position(), line.baselineLineId(), line.itemId(), line.label(),
				line.itemCode(), line.expectedQty(), line.qty(), line.conditionText(), line.outcome(), line.note(),
				line.followStatus(), line.assigneeId(), name(personNames, line.assigneeId()), line.dueOn(),
				line.followNote(), line.resolution(), line.resolvedOn(), line.resolvedById(),
				name(personNames, line.resolvedById()), line.resolvedAt(), line.version());
	}

	private static String name(Map<Long, String> names, Long id) {
		return (id != null) ? names.get(id) : null;
	}

}
