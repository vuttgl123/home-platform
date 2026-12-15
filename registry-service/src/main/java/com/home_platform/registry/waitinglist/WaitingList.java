package com.home_platform.registry.waitinglist;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.With;

final class WaitingList {
	private WaitingList() {
	}

	enum Status { INCOMPLETE, WAITING, OFFERED, PLACED, CANCELLED, NO_NEED }
	enum Channel { PHONE, MESSAGE, IN_PERSON }
	enum Outcome { OPEN, ACCEPTED, DECLINED, EXPIRED, WITHDRAWN, UNAVAILABLE, BOOKED }
	enum Action { EDIT, CONTACT, HAND_OFF, TAKE_OVER, OFFER, ACCEPT, DECLINE, EXPIRE, WITHDRAW, BOOK, CANCEL, NO_NEED, REOPEN }
	enum Availability { READY, FULL, SUSPENDED, CHECK_REOPENING, NEEDS_PREP, CHECK_CAPACITY, INCOMPATIBLE, PAST_START, OTHER_OFFER, REPEAT_OFFER }

	record Filters(Long roomId, Long areaId, Long ownerId, LocalDate from, LocalDate through, boolean due, boolean history,
			long after, int limit) {
	}

	@Schema(name = "WaitingCriteria")
	record Criteria(LocalDate startsOn, LocalDate endsOn, @Positive Long rootPlaceId, @Positive Long placeTypeId,
			@Size(max = 500) String requiredNote, @Size(max = 500) String preferredNote, Channel channel,
			@NotNull Instant reviewAt) {
		boolean complete() {
			return this.startsOn != null && this.endsOn != null && this.channel != null;
		}
	}

	@Schema(name = "WaitingIntake")
	record Intake(@NotBlank @Pattern(regexp = "[A-Za-z0-9-]{10,64}") String requestKey, @NotNull @Positive Long personId,
			@NotNull @Positive Long ownerId, @NotNull @Valid Criteria criteria, @NotBlank @Size(max = 1000) String note) {
	}

	@Schema(name = "WaitingChange")
	record Change(@Positive int version, @NotNull @Positive Long actorId, @NotNull Action action,
			@NotBlank @Size(max = 1000) String note, @Valid Criteria criteria, @Positive Long ownerId, Instant reviewAt,
			@Positive Long placeId, @Positive Long offerId, Instant deadlineAt, Instant respondedAt, Channel channel,
			Boolean checkedCapacity, Boolean checkedConditions, @Size(max = 500) String exceptionReason) {
	}

	@With
	@Schema(name = "WaitingNeed")
	record Need(long id, long personId, String personName, long ownerId, String ownerName, Long proposedOwnerId,
			String proposedOwnerName, Criteria criteria, String rootPlaceName, String placeTypeName, Status status,
			long queueOrder, Instant priorityAt, Long activeOfferId, Long occupancyId, Instant createdAt, int version) {
		boolean active() {
			return this.status == Status.WAITING || this.status == Status.INCOMPLETE || this.status == Status.OFFERED;
		}
	}

	@With
	@Schema(name = "WaitingOffer")
	record Offer(long id, long needId, long placeId, String placeName, LocalDate startsOn, LocalDate endsOn, Channel channel,
			Instant offeredAt, Instant deadlineAt, Instant respondedAt, Outcome outcome, boolean checkedCapacity) {
	}

	@Schema(name = "WaitingEvent")
	record Event(long id, long actorId, String actorName, String action, String note, Long offerId, Long occupancyId, Instant at) {
	}

	@Schema(name = "WaitingEntry")
	record Entry(Need need, Offer activeOffer, Availability roomAvailability) {
	}

	@Schema(name = "WaitingDetails")
	record Details(Entry entry, List<Offer> offers, List<Event> events) {
	}

	@Schema(name = "WaitingListPage")
	record ListPage(List<Entry> items, Long nextAfter) {
	}
}
