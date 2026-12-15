package com.home_platform.registry.waitinglist;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.id.IdGenerator;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.capacity.CapacityService;
import com.home_platform.registry.capacity.VacancyResponse;
import com.home_platform.registry.occupancy.OccupancyService;
import com.home_platform.registry.occupancy.OccupancyStage;
import com.home_platform.registry.occupancy.Relation;
import com.home_platform.registry.occupancy.StayPlanRequest;
import com.home_platform.registry.occupancy.StayService;
import com.home_platform.registry.person.Person;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.Place;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.placetype.PlaceTypeService;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.roomops.RoomOperations.Restriction;
import com.home_platform.registry.support.BusinessDate;
import com.home_platform.registry.waitinglist.WaitingList.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
class WaitingListService {
	private final WaitingListRepository repository;
	private final PlaceService places;
	private final PlaceTypeService placeTypes;
	private final PersonService people;
	private final CapacityService capacity;
	private final PlacePrepService preparations;
	private final StayService stays;
	private final OccupancyService occupancies;
	private final BusinessDate date;
	private final Clock clock;
	private final IdGenerator ids;

	WaitingListService(WaitingListRepository repository, PlaceService places, PlaceTypeService placeTypes, PersonService people,
			CapacityService capacity, PlacePrepService preparations, StayService stays, OccupancyService occupancies,
			BusinessDate date, Clock clock, IdGenerator ids) {
		this.repository = repository;
		this.places = places;
		this.placeTypes = placeTypes;
		this.people = people;
		this.capacity = capacity;
		this.preparations = preparations;
		this.stays = stays;
		this.occupancies = occupancies;
		this.date = date;
		this.clock = clock;
		this.ids = ids;
	}

	@Transactional(readOnly = true)
	public ListPage list(long ws, Filters filters) {
		if (filters.from() != null && filters.through() != null && filters.through().isBefore(filters.from())) {
			throw new BadRequestException("Ngày cuối bộ lọc phải từ ngày đầu trở đi.");
		}
		Place room = filters.roomId() == null ? null : this.places.get(ws, filters.roomId());
		Place area = filters.areaId() == null ? null : this.places.get(ws, filters.areaId());
		int limit = filters.limit();
		List<Need> rows = this.repository.list(ws, room, area, filters, this.clock.instant());
		Long next = rows.size() > limit ? rows.get(limit - 1).queueOrder() : null;
		List<Need> visible = rows.subList(0, Math.min(rows.size(), limit));
		var offers = this.repository.offersById(ws, visible.stream().map(Need::activeOfferId).filter(Objects::nonNull).toList())
			.stream().collect(Collectors.toMap(Offer::id, Function.identity()));
		return new ListPage(visible.stream().map(need -> new Entry(need, need.activeOfferId() == null ? null : offers.get(need.activeOfferId()),
			room == null || !need.active() ? null : availability(ws, need, room, true))).toList(), next);
	}

	Details detail(long ws, long id) {
		Need need = require(ws, id);
		List<Offer> offers = this.repository.offers(ws, id);
		return new Details(new Entry(need, activeOffer(need, offers), null), offers, this.repository.events(ws, id));
	}

	CursorPage<VacancyResponse> matches(long ws, long id, CursorRequest cursor) {
		Need need = require(ws, id);
		Criteria criteria = need.criteria();
		if (!criteria.complete() || criteria.startsOn().isBefore(this.date.today()) || !need.active()) {
			return new CursorPage<>(List.of(), null);
		}
		return this.capacity.vacancies(ws, criteria.placeTypeId(), criteria.rootPlaceId(), criteria.startsOn(), criteria.endsOn(), cursor);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public Details intake(WorkspaceContext ctx, Intake request) {
		long ws = ctx.workspaceId();
		var retry = this.repository.received(ws, request.requestKey());
		if (retry.isPresent()) return detail(ws, retry.get());
		this.people.getForUpdate(ws, request.personId());
		retry = this.repository.received(ws, request.requestKey());
		if (retry.isPresent()) return detail(ws, retry.get());
		Person owner = this.people.get(ws, request.ownerId());
		Instant now = this.clock.instant();
		Criteria criteria = clean(ws, request.criteria(), now);
		var duplicate = this.repository.duplicate(ws, request.personId(), criteria, 0);
		long id = duplicate.orElseGet(this.ids::nextId);
		if (duplicate.isEmpty()) {
			requireNoScheduledStay(ws, request.personId(), criteria);
			this.repository.insert(ws, id, request, criteria, criteria.complete() ? Status.WAITING : Status.INCOMPLETE, now);
		}
		event(ctx, id, owner, duplicate.isPresent() ? "MORE_CONTACT" : "RECEIVE", request.note().strip(), null, null, now,
			request.requestKey());
		return detail(ws, id);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public Details change(WorkspaceContext ctx, long id, Change request) {
		long ws = ctx.workspaceId();
		Need beforeLock = require(ws, id);
		if (request.action() == Action.EDIT || request.action() == Action.REOPEN) this.people.getForUpdate(ws, beforeLock.personId());
		Place room = lockOfferRoom(ws, beforeLock, request);
		if (request.action() == Action.BOOK) this.people.getForUpdate(ws, beforeLock.personId());
		if (!this.repository.lock(ws, id)) throw NotFoundException.of("Waiting need", id);
		Need need = require(ws, id);
		if (need.status() == Status.PLACED && request.action() == Action.BOOK && Objects.equals(request.offerId(), need.activeOfferId())) {
			return detail(ws, id);
		}
		if (need.version() != request.version()) throw ConflictException.versionConflict("Waiting need", id);
		if (!need.active() && request.action() != Action.REOPEN) throw new ConflictException("Nhu cầu này đã kết thúc.");
		Person actor = this.people.get(ws, request.actorId());
		Instant now = this.clock.instant();
		List<Offer> offers = this.repository.offers(ws, id);
		Offer active = activeOffer(need, offers);
		ChangeResult result = switch (request.action()) {
			case EDIT -> edit(ws, need, active, request, now);
			case CONTACT -> result(need.withCriteria(review(need.criteria(), request.reviewAt(), now)), active);
			case HAND_OFF -> handOff(ws, need, request, active);
			case TAKE_OVER -> takeOver(need, actor, active);
			case OFFER -> offer(ws, need, request, room, now);
			case ACCEPT, DECLINE -> reply(ws, need, request, active, offers, now);
			case EXPIRE, WITHDRAW -> settle(ws, need, request, active, now);
			case BOOK -> book(ctx, need, request, active, room);
			case CANCEL, NO_NEED -> close(ws, need, request.action() == Action.CANCEL ? Status.CANCELLED : Status.NO_NEED, active);
			case REOPEN -> reopen(ws, need, request, now);
		};
		this.repository.update(ws, result.need());
		String note = result.explanation() == null ? request.note().strip() : result.explanation() + " " + request.note().strip();
		event(ctx, id, actor, result.eventAction() == null ? request.action().name() : result.eventAction(), note,
			result.offerId(), result.need().occupancyId() != null ? result.need().occupancyId() : need.occupancyId(), now, null);
		return detail(ws, id);
	}

	private Place lockOfferRoom(long ws, Need need, Change request) {
		if (request.action() == Action.OFFER) {
			if (request.placeId() == null) throw new BadRequestException("Chọn phòng để gửi đề nghị.");
			return this.places.getForUpdate(ws, request.placeId());
		}
		if ((request.action() == Action.BOOK || request.action() == Action.ACCEPT || request.action() == Action.DECLINE)
				&& need.status() == Status.OFFERED) {
			Offer current = activeOffer(need, this.repository.offers(ws, need.id()));
			return current == null ? null : this.places.findForUpdate(ws, current.placeId()).orElse(null);
		}
		return null;
	}

	private ChangeResult edit(long ws, Need need, Offer active, Change request, Instant now) {
		if (request.criteria() == null) throw new BadRequestException("Nhập thông tin nhu cầu.");
		Criteria criteria = clean(ws, request.criteria(), now);
		boolean changed = changedConditions(need.criteria(), criteria) || need.criteria().complete() != criteria.complete();
		if (!changed) return result(need.withCriteria(criteria), active);
		if (active != null) throw new ConflictException("Thu hồi đề nghị đang mở trước khi đổi điều kiện hoặc kỳ ở.");
		requireUnique(ws, need, criteria);
		requireNoScheduledStay(ws, need.personId(), criteria);
		Need updated = need.withCriteria(criteria).withQueueOrder(this.ids.nextId()).withPriorityAt(criteria.complete() ? now : null)
			.withStatus(criteria.complete() ? Status.WAITING : Status.INCOMPLETE);
		return new ChangeResult(updated, null, null, "Kỳ ở trước " + dates(need.criteria()) + ". Kỳ ở mới " + dates(criteria) + ".");
	}

	private static String dates(Criteria criteria) {
		String from = criteria.startsOn() == null ? "chưa rõ ngày nhận" : criteria.startsOn().toString();
		String to = criteria.endsOn() == null ? "chưa rõ ngày cuối" : criteria.endsOn().toString();
		return from + " – " + to;
	}

	private ChangeResult handOff(long ws, Need need, Change request, Offer active) {
		if (request.ownerId() == null || request.ownerId() == need.ownerId()) throw new BadRequestException("Chọn người nhận ca khác.");
		var next = this.people.get(ws, request.ownerId());
		return new ChangeResult(need.withProposedOwnerId(next.id()), null, id(active), "Đề nghị " + next.fullName() + " tiếp nhận.");
	}

	private static ChangeResult takeOver(Need need, Person actor, Offer active) {
		if (!Objects.equals(need.proposedOwnerId(), actor.id())) throw new ConflictException("Người được đề nghị mới có thể tiếp nhận.");
		return new ChangeResult(need.withOwnerId(actor.id()).withProposedOwnerId(null), null, id(active),
			"Tiếp nhận từ " + need.ownerName() + ".");
	}

	private ChangeResult offer(long ws, Need need, Change request, Place room, Instant now) {
		if (need.status() != Status.WAITING) throw new ConflictException("Nhu cầu phải đang chờ và đủ thông tin.");
		if (request.deadlineAt() == null || !request.deadlineAt().isAfter(now) || request.channel() == null
				|| request.deadlineAt().atZone(this.date.zone()).toLocalDate().isAfter(need.criteria().startsOn())) {
			throw new BadRequestException("Chọn kênh liên hệ và hạn phản hồi từ bây giờ đến hết ngày nhận.");
		}
		if (need.criteria().requiredNote() != null && !Boolean.TRUE.equals(request.checkedConditions())) {
			throw new BadRequestException("Xác nhận đã đối chiếu các điều kiện bắt buộc của người ở.");
		}
		Availability status = availability(ws, need, room, true);
		boolean checked = Boolean.TRUE.equals(request.checkedCapacity());
		boolean exception = request.exceptionReason() != null && !request.exceptionReason().isBlank();
		if (status != Availability.READY && !(status == Availability.CHECK_CAPACITY && checked)
				&& !(status == Availability.REPEAT_OFFER && exception && (room.capacity() != null || checked))) {
			throw unavailable(status);
		}
		var earlierNeeds = this.repository.earlier(ws, room, need).stream().filter(earlier -> {
			Availability match = availability(ws, earlier, room, true);
			return match == Availability.READY || match == Availability.CHECK_CAPACITY;
		}).toList();
		if (!exception && !earlierNeeds.isEmpty()) {
			throw new ConflictException("Có nhu cầu đủ thông tin sớm hơn cho phòng này. Ghi căn cứ nếu cần ưu tiên ngoại lệ.");
		}
		long offerId = this.ids.nextId();
		Offer offer = new Offer(offerId, need.id(), room.id(), room.name(), need.criteria().startsOn(), need.criteria().endsOn(),
			request.channel(), now, request.deadlineAt(), null, Outcome.OPEN, checked);
		this.repository.insertOffer(ws, offer);
		String explanation = exception ? "Căn cứ ngoại lệ theo ghi nhận của người xử lý. " + request.exceptionReason().strip() + "." : null;
		if (!earlierNeeds.isEmpty()) {
			String earlierIds = earlierNeeds.stream().limit(8).map(row -> Long.toString(row.id())).collect(Collectors.joining(", "));
			explanation += " Số nhu cầu đứng trước là " + earlierNeeds.size() + ". Mã nhu cầu " + earlierIds + ".";
		}
		return new ChangeResult(need.withStatus(Status.OFFERED).withActiveOfferId(offerId), null, offerId, explanation);
	}

	private ChangeResult reply(long ws, Need need, Change request, Offer active, List<Offer> offers, Instant now) {
		Offer target = offers.stream().filter(row -> Objects.equals(row.id(), request.offerId())).findFirst()
			.orElseThrow(() -> new BadRequestException("Chọn đúng đề nghị cần ghi phản hồi."));
		Instant replyAt = request.respondedAt() == null ? now : request.respondedAt();
		if (replyAt.isAfter(now) || replyAt.isBefore(target.offeredAt())) throw new BadRequestException("Giờ phản hồi phải sau lúc đề nghị và không trong tương lai.");
		if (target.outcome() == Outcome.EXPIRED) {
			return new ChangeResult(need, "LATE_REPLY", target.id(), "Ghi bổ sung phản hồi cho đề nghị đã hết hiệu lực.");
		}
		if (active == null || active.id() != target.id() || target.outcome() != Outcome.OPEN) {
			throw new ConflictException("Đề nghị này không còn chờ phản hồi.");
		}
		Outcome outcome = !replyAt.isBefore(active.deadlineAt()) ? Outcome.EXPIRED
			: request.action() == Action.ACCEPT ? Outcome.ACCEPTED : Outcome.DECLINED;
		this.repository.updateOffer(ws, target.withOutcome(outcome).withRespondedAt(replyAt));
		Need updated = outcome == Outcome.ACCEPTED ? need : need.withStatus(Status.WAITING).withActiveOfferId(null);
		return new ChangeResult(updated, outcome == Outcome.EXPIRED ? "LATE_REPLY" : null, target.id(), null);
	}

	private ChangeResult settle(long ws, Need need, Change request, Offer active, Instant now) {
		requireOffer(request, active);
		boolean expires = request.action() == Action.EXPIRE;
		if (expires && (active.outcome() != Outcome.OPEN || now.isBefore(active.deadlineAt()))) {
			throw new ConflictException("Chỉ đánh dấu hết hạn sau mốc hẹn nếu chưa có phản hồi đúng hạn.");
		}
		this.repository.updateOffer(ws, active.withOutcome(expires ? Outcome.EXPIRED : Outcome.WITHDRAWN));
		return new ChangeResult(need.withStatus(Status.WAITING).withActiveOfferId(null), null, active.id(), null);
	}

	private ChangeResult book(WorkspaceContext ctx, Need need, Change request, Offer active, Place room) {
		requireOffer(request, active);
		if (active.outcome() != Outcome.ACCEPTED) throw new ConflictException("Ghi người ở đồng ý trước khi xác nhận xếp chỗ.");
		long ws = ctx.workspaceId();
		Availability status = room == null ? Availability.INCOMPATIBLE : availability(ws, need, room, false);
		if (status == Availability.CHECK_CAPACITY && !Boolean.TRUE.equals(request.checkedCapacity())) throw unavailable(status);
		Long scheduled = this.repository.scheduledForPeriod(ws, need.personId(), need.criteria()).orElse(null);
		if (scheduled != null) {
			this.repository.updateOffer(ws, active.withOutcome(Outcome.UNAVAILABLE));
			return new ChangeResult(need.withStatus(Status.WAITING).withActiveOfferId(null), "BOOK_UNAVAILABLE", active.id(),
				"Người ở đã có lượt " + scheduled + " cho cùng kỳ. Rà lại lượt cư trú trước khi xếp thêm.");
		}
		if (status != Availability.READY && status != Availability.CHECK_CAPACITY) {
			this.repository.updateOffer(ws, active.withOutcome(Outcome.UNAVAILABLE));
			return new ChangeResult(need.withStatus(Status.WAITING).withActiveOfferId(null), "BOOK_UNAVAILABLE", active.id(), description(status));
		}
		long stay = this.stays.plan(ctx, new StayPlanRequest(active.placeId(), need.personId(), Relation.RESIDENT, active.startsOn(),
			active.endsOn(), "Xếp chỗ từ danh sách chờ " + need.id(), null, null)).id();
		this.repository.updateOffer(ws, active.withOutcome(Outcome.BOOKED));
		return new ChangeResult(need.withStatus(Status.PLACED).withOccupancyId(stay), null, active.id(), null);
	}

	private ChangeResult close(long ws, Need need, Status status, Offer active) {
		if (active != null) this.repository.updateOffer(ws, active.withOutcome(Outcome.WITHDRAWN));
		return new ChangeResult(need.withStatus(status).withActiveOfferId(null).withProposedOwnerId(null), null, id(active), null);
	}

	private ChangeResult reopen(long ws, Need need, Change request, Instant now) {
		if (need.active()) throw new ConflictException("Nhu cầu đang được theo dõi.");
		if (need.occupancyId() != null) {
			try {
				var stay = this.occupancies.get(ws, need.occupancyId());
				if (stay.stage() != OccupancyStage.CANCELLED && !stay.startDate().isAfter(need.criteria().endsOn())
						&& (stay.endDate() == null || !stay.endDate().isBefore(need.criteria().startsOn()))) {
					throw new ConflictException("Lượt đã xếp vẫn còn bao phủ nhu cầu. Rà lại lượt cư trú trước khi mở lại.");
				}
			}
			catch (NotFoundException removedStay) {
				// The original stay was removed. Its id remains in the queue history.
			}
		}
		if (request.reviewAt() == null) throw new BadRequestException("Chọn mốc liên hệ mới.");
		Criteria criteria = clean(ws, request.criteria() == null ? review(need.criteria(), request.reviewAt(), now) : request.criteria(), now);
		requireUnique(ws, need, criteria);
		requireNoScheduledStay(ws, need.personId(), criteria);
		return result(need.withCriteria(criteria).withQueueOrder(this.ids.nextId()).withPriorityAt(criteria.complete() ? now : null)
			.withStatus(criteria.complete() ? Status.WAITING : Status.INCOMPLETE).withOccupancyId(null).withActiveOfferId(null), null);
	}

	private Availability availability(long ws, Need need, Place room, boolean forOffer) {
		Criteria criteria = need.criteria();
		if (!criteria.complete() || (criteria.rootPlaceId() != null && !room.pathIds().contains(criteria.rootPlaceId()))
				|| (criteria.placeTypeId() != null && criteria.placeTypeId() != room.placeTypeId())) return Availability.INCOMPATIBLE;
		LocalDate from = criteria.startsOn();
		LocalDate to = criteria.endsOn();
		if (from.isBefore(this.date.today())) return Availability.PAST_START;
		var result = this.capacity.check(ws, room.id(), from, to, null);
		if (result.suspensions().stream().anyMatch(hold -> hold.restriction() == Restriction.BLOCKED)) return Availability.SUSPENDED;
		if (!result.suspensions().isEmpty()) return Availability.CHECK_REOPENING;
		if (this.preparations.hasOpen(ws, room.id())) return Availability.NEEDS_PREP;
		if (CapacityService.over(result)) return Availability.FULL;
		if (forOffer) {
			var promises = this.repository.roomOffers(ws, room.id(), from, to).stream().filter(row -> row.needId() != need.id()).toList();
			if (!promises.isEmpty()) {
				Map<LocalDate, Integer> slots = room.capacity() == null ? Map.of()
					: this.capacity.remainingByDay(ws, Map.of(room.id(), room.capacity()), from, to).get(room.id());
				if (from.datesUntil(to.plusDays(1)).anyMatch(day -> promises.stream()
						.filter(row -> !day.isBefore(row.startsOn()) && !day.isAfter(row.endsOn())).count() >= slots.getOrDefault(day, 1))) {
					return Availability.OTHER_OFFER;
				}
			}
			if (this.repository.previousOffer(ws, room.id(), need)) return Availability.REPEAT_OFFER;
		}
		return result.capacity() == null ? Availability.CHECK_CAPACITY : Availability.READY;
	}

	private Criteria clean(long ws, Criteria criteria, Instant now) {
		if (criteria.reviewAt() == null || !criteria.reviewAt().isAfter(now)) throw new BadRequestException("Chọn mốc liên hệ ở phía trước.");
		if (criteria.startsOn() != null && criteria.endsOn() != null) {
			long days = ChronoUnit.DAYS.between(criteria.startsOn(), criteria.endsOn());
			if (days < 0 || days >= 366) throw new BadRequestException("Khoảng ở phải hợp lệ và tối đa 366 ngày.");
		}
		if (criteria.rootPlaceId() != null) this.places.get(ws, criteria.rootPlaceId());
		if (criteria.placeTypeId() != null) this.placeTypes.get(ws, criteria.placeTypeId());
		return new Criteria(criteria.startsOn(), criteria.endsOn(), criteria.rootPlaceId(), criteria.placeTypeId(),
			trim(criteria.requiredNote()), trim(criteria.preferredNote()), criteria.channel(), criteria.reviewAt());
	}

	private static Criteria review(Criteria criteria, Instant reviewAt, Instant now) {
		if (reviewAt == null) return criteria;
		if (!reviewAt.isAfter(now)) throw new BadRequestException("Chọn mốc liên hệ ở phía trước.");
		return new Criteria(criteria.startsOn(), criteria.endsOn(), criteria.rootPlaceId(), criteria.placeTypeId(), criteria.requiredNote(),
			criteria.preferredNote(), criteria.channel(), reviewAt);
	}

	private static boolean changedConditions(Criteria before, Criteria after) {
		return !Objects.equals(before.startsOn(), after.startsOn()) || !Objects.equals(before.endsOn(), after.endsOn())
			|| !Objects.equals(before.rootPlaceId(), after.rootPlaceId()) || !Objects.equals(before.placeTypeId(), after.placeTypeId())
			|| !Objects.equals(before.requiredNote(), after.requiredNote());
	}

	private void requireUnique(long ws, Need need, Criteria criteria) {
		if (this.repository.duplicate(ws, need.personId(), criteria, need.id()).isPresent()) {
			throw new ConflictException("Người này đã có nhu cầu đang chờ cho cùng kỳ ở.");
		}
	}

	private void requireNoScheduledStay(long ws, long person, Criteria criteria) {
		this.repository.scheduledForPeriod(ws, person, criteria).ifPresent(id -> {
			var conflict = new ConflictException("Người này đã được xếp lượt cho cùng kỳ. Hãy xử lý trên lượt cư trú hiện có.");
			conflict.getBody().setProperty(ConflictException.CODE_PROPERTY, "ALREADY_SCHEDULED");
			conflict.getBody().setProperty("occupancyId", Long.toString(id));
			throw conflict;
		});
	}

	private static ConflictException unavailable(Availability status) {
		var conflict = new ConflictException(description(status));
		conflict.getBody().setProperty(ConflictException.CODE_PROPERTY, status.name());
		return conflict;
	}

	private static String description(Availability status) {
		return switch (status) {
			case READY -> "Phòng đủ điều kiện.";
			case FULL -> "Phòng thiếu suất trong ít nhất một ngày của kỳ ở.";
			case SUSPENDED -> "Khoảng ở giao với thời gian tạm ngưng xếp chỗ.";
			case CHECK_REOPENING -> "Cần xác nhận mở lại phòng trước khi đề nghị hoặc xếp.";
			case NEEDS_PREP -> "Phòng còn điều kiện cản bàn giao.";
			case CHECK_CAPACITY -> "Cần xác nhận đã kiểm tra sức chứa thực tế.";
			case INCOMPATIBLE -> "Phòng hoặc kỳ ở không phù hợp với nhu cầu.";
			case PAST_START -> "Đã qua ngày cần nhận. Xác nhận lại kỳ ở.";
			case OTHER_OFFER -> "Đã có đề nghị đang mở cho suất còn lại trong khoảng ở này.";
			case REPEAT_OFFER -> "Ghi căn cứ trước khi đề nghị lại phòng đã từ chối hoặc hết hạn.";
		};
	}

	private static void requireOffer(Change request, Offer active) {
		if (active == null || !Objects.equals(active.id(), request.offerId())) throw new ConflictException("Chọn đề nghị còn hiệu lực của nhu cầu.");
	}

	private static Offer activeOffer(Need need, List<Offer> offers) {
		return offers.stream().filter(offer -> Objects.equals(offer.id(), need.activeOfferId())).findFirst().orElse(null);
	}

	private Need require(long ws, long id) {
		return this.repository.find(ws, id).orElseThrow(() -> NotFoundException.of("Waiting need", id));
	}

	private void event(WorkspaceContext ctx, long need, Person actor, String action, String note, Long offer, Long stay,
			Instant now, String receipt) {
		this.repository.event(ctx.workspaceId(), ctx.userId(), need, receipt,
			new Event(this.ids.nextId(), actor.id(), actor.fullName(), action, note, offer, stay, now));
	}

	private static String trim(String value) {
		return value == null || value.isBlank() ? null : value.strip();
	}

	private static Long id(Offer offer) {
		return offer == null ? null : offer.id();
	}

	private static ChangeResult result(Need need, Offer offer) {
		return new ChangeResult(need, null, id(offer), null);
	}

	private record ChangeResult(Need need, String eventAction, Long offerId, String explanation) {
	}
}
