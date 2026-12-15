package com.home_platform.registry.roomops;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.id.IdGenerator;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.roomops.RoomOperations.*;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RoomSuspensionService {

	private final RoomOperationRepository repository;
	private final PlaceService places;
	private final PersonService people;
	private final PlacePrepService preparations;
	private final BusinessDate date;
	private final Clock clock;
	private final IdGenerator ids;

	RoomSuspensionService(RoomOperationRepository repository, PlaceService places, PersonService people,
			PlacePrepService preparations, BusinessDate date, Clock clock, IdGenerator ids) {
		this.repository = repository;
		this.places = places;
		this.people = people;
		this.preparations = preparations;
		this.date = date;
		this.clock = clock;
		this.ids = ids;
	}

	List<Suspension> list(long ws, Long place, boolean history, long before, int limit) {
		return this.repository.suspensions(ws, place, null, history, before, limit);
	}

	SuspensionDetail detail(long ws, long id) {
		Suspension row = require(ws, id);
		Map<Long, AffectedStay> affected = new LinkedHashMap<>();
		this.repository.recordedStays(ws, id).forEach(stay -> affected.put(stay.id(), stay));
		currentlyAffected(ws, row).forEach(stay -> affected.merge(stay.id(), stay,
			(previous, current) -> previous.withRestriction(current.restriction())));
		return new SuspensionDetail(row, List.copyOf(affected.values()), this.repository.events(ws, id, false));
	}

	private List<AffectedStay> currentlyAffected(long ws, Suspension row) {
		if (!row.open()) return List.of();
		LocalDate today = this.date.today();
		return this.repository.stays(ws, row.placeId(), today).stream().map(stay -> {
			LocalDate through = "ACTIVE".equals(stay.stage()) && stay.endDate() != null && stay.endDate().isBefore(today)
				? null : stay.endDate();
			return stay.withRestriction(restriction(row, stay.startDate(), through, today));
		}).filter(stay -> stay.restriction() != null).toList();
	}

	private void rememberImpact(long ws, Suspension row, Instant now) {
		currentlyAffected(ws, row).forEach(stay -> this.repository.rememberStay(ws, row.id(), stay.id(), stay.startDate(), stay.endDate(), now));
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public SuspensionDetail create(WorkspaceContext ctx, CreateSuspension request) {
		long ws = ctx.workspaceId();
		if (request.reportId() != null && !this.repository.lockReport(ws, request.reportId())) {
			throw NotFoundException.of("Resident report", request.reportId());
		}
		this.places.getForUpdate(ws, request.placeId());
		this.people.get(ws, request.ownerId());
		var actor = this.people.get(ws, request.actorId());
		Instant now = this.clock.instant();
		LocalDate today = this.date.today();
		if (request.startsOn().isBefore(today) || (request.temporaryBlock() && !request.startsOn().equals(today))) {
			throw new BadRequestException("Chọn ngày bắt đầu từ hôm nay. Chặn tạm có hiệu lực trong ngày hiện tại.");
		}
		validateDates(request.startsOn(), request.expectedThrough(), request.reviewAt(), now);
		if (request.reportId() != null) {
			Report report = this.repository.report(ws, request.reportId()).orElseThrow();
			if (!Objects.equals(report.placeId(), request.placeId()) || report.status() == ReportStatus.CLOSED) {
				throw new BadRequestException("Chọn phản ánh còn mở tại đúng phòng.");
			}
			var existing = this.repository.openSuspensions(ws, List.of(request.placeId())).stream()
				.filter(row -> Objects.equals(row.reportId(), request.reportId())).findFirst();
			if (existing.isPresent()) return detail(ws, existing.get().id());
		}
		long id = this.ids.nextId();
		this.repository.insertSuspension(ws, id, request, now);
		rememberImpact(ws, require(ws, id), now);
		this.repository.event(ws, ctx.userId(), null, id, new Event(this.ids.nextId(), actor.id(), actor.fullName(),
			request.temporaryBlock() ? "TEMPORARY" : "CREATE", request.reason().strip(), null, request.expectedThrough(), now));
		return detail(ws, id);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public SuspensionDetail change(WorkspaceContext ctx, long id, ChangeSuspension request) {
		long ws = ctx.workspaceId();
		var beforeLock = require(ws, id);
		this.places.getForUpdate(ws, beforeLock.placeId());
		Suspension current = require(ws, id);
		if (current.version() != request.version()) throw ConflictException.versionConflict("Room suspension", id);
		if (!current.open()) throw new ConflictException("Quyết định tạm ngưng đã kết thúc.");
		var actor = this.people.get(ws, request.actorId());
		Instant now = this.clock.instant();
		Suspension changed = switch (request.action()) {
			case CONFIRM -> {
				if (current.state() != SuspensionState.TEMPORARY) throw new ConflictException("Chọn một quyết định chặn tạm.");
				yield reschedule(ws, current, request, now).withState(SuspensionState.CONFIRMED);
			}
			case RESCHEDULE -> reschedule(ws, current, request, now);
			case RELEASE -> release(ws, current, now);
			case CANCEL -> {
				if (current.state() != SuspensionState.TEMPORARY && !current.startsOn().isAfter(this.date.today())) {
					throw new ConflictException("Quyết định đã có hiệu lực. Xác nhận mở lại sau khi kiểm tra phòng.");
				}
				if (current.state() == SuspensionState.TEMPORARY) requireWarrantyReady(ws, current.placeId());
				yield current.withState(SuspensionState.CANCELLED).withClosedAt(now);
			}
		};
		rememberImpact(ws, current, now);
		this.repository.saveSuspension(ws, changed);
		rememberImpact(ws, changed, now);
		this.repository.event(ws, ctx.userId(), null, id, new Event(this.ids.nextId(), actor.id(), actor.fullName(),
			request.action().name(), request.note().strip(), current.expectedThrough(), changed.expectedThrough(), now));
		return detail(ws, id);
	}

	private Suspension reschedule(long ws, Suspension current, ChangeSuspension request, Instant now) {
		if (request.reviewAt() == null || (request.expectedThrough() != null && request.expectedThrough().isBefore(this.date.today()))) {
			throw new BadRequestException("Cần mốc xem lại và ngày dự kiến hợp lệ.");
		}
		validateDates(current.startsOn(), request.expectedThrough(), request.reviewAt(), now);
		long owner = request.ownerId() == null ? current.ownerId() : this.people.get(ws, request.ownerId()).id();
		return current.withExpectedThrough(request.expectedThrough()).withReviewAt(request.reviewAt()).withOwnerId(owner);
	}

	private Suspension release(long ws, Suspension current, Instant now) {
		if (current.state() == SuspensionState.TEMPORARY || current.startsOn().isAfter(this.date.today())) {
			throw new ConflictException("Xác nhận chặn tạm hoặc hủy lịch chặn chưa áp dụng.");
		}
		if (this.preparations.hasOpen(ws, current.placeId())) {
			throw new ConflictException("Phòng còn điều kiện cản bàn giao. Xác nhận các điều kiện trước khi mở lại.");
		}
		requireWarrantyReady(ws, current.placeId());
		if (current.reportId() != null && this.repository.works(ws, current.reportId()).stream().anyMatch(work -> !work.done())) {
			throw new ConflictException("Xác nhận kết quả các việc liên quan đến phản ánh trước khi mở lại.");
		}
		return current.withState(SuspensionState.RELEASED).withClosedAt(now);
	}

	private void requireWarrantyReady(long ws, long place) {
		if (this.repository.hasBlockingWarranty(ws, place)) {
			throw new ConflictException("Phòng còn ca tái phát ảnh hưởng bàn giao đang xử lý.");
		}
	}

	private static void validateDates(LocalDate starts, LocalDate through, Instant review, Instant now) {
		if ((through != null && through.isBefore(starts)) || !review.isAfter(now)) {
			throw new BadRequestException("Ngày cuối phải từ ngày bắt đầu và mốc xem lại phải ở phía trước.");
		}
	}

	private Suspension require(long ws, long id) {
		return this.repository.suspension(ws, id).orElseThrow(() -> NotFoundException.of("Room suspension", id));
	}

	public Map<Long, List<Suspension>> openByPlace(long ws, Collection<Long> places) {
		return this.repository.openSuspensions(ws, places).stream().collect(Collectors.groupingBy(Suspension::placeId));
	}

	public List<SuspensionNotice> notices(List<Suspension> rows, LocalDate from, LocalDate to) {
		LocalDate today = this.date.today();
		return rows.stream().map(row -> new SuspensionNotice(row.id(), row.reason(), row.startsOn(), row.expectedThrough(),
			row.reviewAt(), row.ownerName(), restriction(row, from, to, today)))
			.filter(notice -> notice.restriction() != null).toList();
	}

	/** Call under the room's shared lock so approval and booking cannot cross each other. */
	public List<SuspensionNotice> requireBookable(long ws, long place, LocalDate from, LocalDate to, boolean checkIn) {
		var relevant = notices(this.repository.openSuspensionsForBooking(ws, place), from, to);
		var blocking = relevant.stream().filter(row -> checkIn || row.restriction() == Restriction.BLOCKED).toList();
		if (!blocking.isEmpty()) {
			var conflict = new ConflictException("Phòng đang tạm ngưng xếp chỗ. Chọn phòng khác, dời lịch hoặc xác nhận mở lại.");
			conflict.getBody().setProperty(ConflictException.CODE_PROPERTY, "ROOM_SUSPENDED");
			conflict.getBody().setProperty("suspensions", blocking);
			throw conflict;
		}
		return relevant;
	}

	public void rememberConditionalStay(long ws, long stay, LocalDate from, LocalDate to, List<SuspensionNotice> notices) {
		Instant now = this.clock.instant();
		notices.stream().filter(notice -> notice.restriction() == Restriction.CONDITIONAL)
			.forEach(notice -> this.repository.rememberStay(ws, notice.id(), stay, from, to, now));
	}

	static Restriction restriction(Suspension row, LocalDate from, LocalDate to, LocalDate today) {
		if (!row.open() || (to != null && to.isBefore(row.startsOn()))) return null;
		LocalDate through = row.expectedThrough();
		if (row.state() == SuspensionState.TEMPORARY || through == null || today.isAfter(through) || !from.isAfter(through)) {
			return Restriction.BLOCKED;
		}
		return Restriction.CONDITIONAL;
	}
}
