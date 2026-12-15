package com.home_platform.registry.roomops;

import java.time.Clock;
import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Objects;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.id.IdGenerator;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.occupancy.OccupancyService;
import com.home_platform.registry.occupancy.OccupancyStage;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.roomops.RoomOperations.*;
import com.home_platform.registry.support.BusinessDate;
import com.home_platform.registry.work.WorkService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResidentReportService {
	private static final DateTimeFormatter BUSINESS_TIME = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

	private final RoomOperationRepository repository;
	private final WorkService work;
	private final PlaceService places;
	private final PersonService people;
	private final OccupancyService occupancies;
	private final BusinessDate date;
	private final Clock clock;
	private final IdGenerator ids;

	ResidentReportService(RoomOperationRepository repository, WorkService work, PlaceService places,
			PersonService people, OccupancyService occupancies, BusinessDate date, Clock clock, IdGenerator ids) {
		this.repository = repository;
		this.work = work;
		this.places = places;
		this.people = people;
		this.occupancies = occupancies;
		this.date = date;
		this.clock = clock;
		this.ids = ids;
	}

	List<Report> list(long ws, Long placeId, boolean includeClosed, long before, int limit) {
		return this.repository.reports(ws, placeId, includeClosed, before, limit);
	}

	ReportDetail detail(long ws, long id) {
		return detail(ws, require(ws, id));
	}

	private ReportDetail detail(long ws, Report report) {
		long id = report.id();
		return new ReportDetail(report, this.repository.works(ws, id), report.placeId() == null
			? List.of() : this.repository.roomWorks(ws, report.placeId()),
			this.repository.suspensions(ws, null, id, true, Long.MAX_VALUE, 100), this.repository.events(ws, id, true));
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public ReportDetail create(WorkspaceContext ctx, CreateReport request) {
		long ws = ctx.workspaceId();
		this.people.get(ws, request.reporterId());
		var actor = this.people.get(ws, request.ownerId());
		Instant now = this.clock.instant();
		if (request.receivedAt().isAfter(now) || (request.observedAt() != null && request.observedAt().isAfter(request.receivedAt()))
				|| request.nextUpdateAt().isBefore(request.receivedAt())) {
			throw new BadRequestException("Các mốc quan sát, nhận tin và hẹn cập nhật chưa đúng thứ tự.");
		}
		validateLocation(ws, request.placeId(), request.occupancyId(), request.reporterId(),
			request.observedAt() == null ? request.receivedAt() : request.observedAt());
		long id = this.ids.nextId();
		Report saved = this.repository.insertReport(ws, id, request);
		if (saved.id() == id) {
			this.repository.event(ws, ctx.userId(), id, null, new Event(this.ids.nextId(), actor.id(), actor.fullName(),
				"RECEIVE", "Đã tiếp nhận phản ánh", null, null, now));
		}
		return detail(ws, saved);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public ReportDetail change(WorkspaceContext ctx, long id, ChangeReport request) {
		long ws = ctx.workspaceId();
		if (!this.repository.lockReport(ws, id)) throw NotFoundException.of("Resident report", id);
		Report current = require(ws, id);
		if (current.version() != request.version()) throw ConflictException.versionConflict("Resident report", id);
		var actor = this.people.get(ws, request.actorId());
		if ((current.status() == ReportStatus.CLOSED) != (request.action() == ReportAction.REOPEN)) {
			throw new ConflictException("Chỉ có thể mở lại phản ánh đã kết thúc.");
		}
		Instant now = this.clock.instant();
		Report changed = switch (request.action()) {
			case VERIFY -> verify(ws, current, request);
			case NOTE -> current;
			case OFFER -> current.withProposedOwnerId(otherOwner(ws, current, request.personId()));
			case TAKE_OVER -> current.withOwnerId(otherOwner(ws, current, actor.id()));
			case ACCEPT -> accept(current, request.actorId());
			case CREATE_WORK -> createWork(ctx, current, request);
			case LINK_WORK -> linkWork(ws, current, request.workId());
			case READY_TO_REPLY -> ready(ws, current);
			case CLOSE -> close(current, request);
			case REOPEN -> current.withStatus(ReportStatus.VERIFYING).withReplyOutcome(null);
		};
		if (request.nextUpdateAt() != null && changed.status() != ReportStatus.CLOSED) {
			if (request.nextUpdateAt().isBefore(now)) throw new BadRequestException("Mốc cập nhật mới phải ở phía trước.");
			changed = changed.withNextUpdateAt(request.nextUpdateAt());
		}
		this.repository.saveReport(ws, changed);
		String note = switch (request.action()) {
			case OFFER -> "Đề nghị " + this.people.get(ws, changed.proposedOwnerId()).fullName() + " nhận phản ánh. ";
			case TAKE_OVER, ACCEPT -> actor.fullName() + " tiếp nhận từ " + current.ownerName() + ". ";
			case CLOSE -> changed.replyOutcome() == ReplyOutcome.NOTIFIED ? "Đã thông báo. " : "Không liên lạc được. ";
			default -> "";
		};
		if (!Objects.equals(current.nextUpdateAt(), changed.nextUpdateAt())) {
			note += "Đổi hẹn từ " + formatTime(current.nextUpdateAt()) + " sang " + formatTime(changed.nextUpdateAt()) + ". ";
		}
		this.repository.event(ws, ctx.userId(), id, null,
			new Event(this.ids.nextId(), actor.id(), actor.fullName(), request.action().name(),
				note + request.note().strip(), null, null, now));
		return detail(ws, id);
	}

	private String formatTime(Instant time) {
		return time == null ? "chưa có mốc hẹn" : BUSINESS_TIME.withZone(this.date.zone()).format(time);
	}

	private Report verify(long ws, Report current, ChangeReport request) {
		Long place = request.placeId() == null ? current.placeId() : request.placeId();
		Long stay = request.occupancyId() == null && Objects.equals(place, current.placeId())
			? current.occupancyId() : request.occupancyId();
		if (!Objects.equals(place, current.placeId()) && (!this.repository.works(ws, current.id()).isEmpty()
				|| this.repository.hasWarrantyReport(ws, current.id(), false))) {
			throw new ConflictException("Phòng đã có việc liên quan. Hãy rà các việc trước khi xác minh lại địa điểm.");
		}
		validateLocation(ws, place, stay, current.reporterId(),
			current.observedAt() == null ? current.receivedAt() : current.observedAt());
		ReportStatus status = current.status() == ReportStatus.RECEIVED ? ReportStatus.VERIFYING : current.status();
		return current.withPlaceId(place).withOccupancyId(stay).withStatus(status)
			.withSeverity(request.severity() == null ? current.severity() : request.severity());
	}

	private void validateLocation(long ws, Long place, Long stay, long reporter, Instant observed) {
		if (place != null) this.places.get(ws, place);
		if (stay == null) return;
		var occupancy = this.occupancies.get(ws, stay);
		var day = observed.atZone(this.date.zone()).toLocalDate();
		if (place == null || occupancy.placeId() != place || occupancy.personId() != reporter
				|| occupancy.stage() == OccupancyStage.PLANNED || occupancy.stage() == OccupancyStage.CANCELLED
				|| day.isBefore(occupancy.startDate()) || (occupancy.stage() != OccupancyStage.ACTIVE
					&& occupancy.endDate() != null && day.isAfter(occupancy.endDate()))) {
			throw new BadRequestException("Lượt cư trú phải khớp người báo, phòng và ngày xảy ra sự việc.");
		}
	}

	private Long otherOwner(long ws, Report current, Long next) {
		if (next == null || next == current.ownerId()) throw new BadRequestException("Chọn người nhận ca khác.");
		return this.people.get(ws, next).id();
	}

	private static Report accept(Report current, long actor) {
		if (!Objects.equals(current.proposedOwnerId(), actor)) throw new ConflictException("Người được đề nghị mới có thể tiếp nhận.");
		return current.withOwnerId(actor).withProposedOwnerId(null);
	}

	private Report createWork(WorkspaceContext ctx, Report current, ChangeReport request) {
		long place = assessedPlace(current);
		if (request.title() == null || request.title().isBlank() || request.expectedResult() == null
				|| request.expectedResult().isBlank() || request.personId() == null || request.dueOn() == null) {
			throw new BadRequestException("Cần tên việc, người xử lý, hạn và kết quả cần kiểm tra.");
		}
		long id = this.work.createForResidentReport(ctx, place, request.title(), request.expectedResult(),
			request.actorId(), request.personId(), request.dueOn());
		this.repository.linkWork(ctx.workspaceId(), current.id(), id);
		return current.withStatus(ReportStatus.IN_PROGRESS);
	}

	private Report linkWork(long ws, Report current, Long id) {
		long place = assessedPlace(current);
		if (id == null || this.repository.roomWorks(ws, place).stream().noneMatch(work -> Objects.equals(id, work.id()))) {
			throw new BadRequestException("Chọn việc đang mở tại cùng phòng.");
		}
		this.repository.linkWork(ws, current.id(), id);
		return current.withStatus(ReportStatus.IN_PROGRESS);
	}

	private static long assessedPlace(Report current) {
		if (current.placeId() == null || current.severity() == Severity.UNASSESSED || current.status() == ReportStatus.RECEIVED) {
			throw new ConflictException("Xác minh phòng và mức ảnh hưởng trước khi giao việc.");
		}
		return current.placeId();
	}

	private Report ready(long ws, Report current) {
		if (current.status() == ReportStatus.RECEIVED || this.repository.hasWarrantyReport(ws, current.id(), true)
				|| this.repository.works(ws, current.id()).stream().anyMatch(work -> !work.done())) {
			throw new ConflictException("Cần xác minh phản ánh và hoàn tất các việc liên quan trước khi chốt kết quả phản hồi.");
		}
		return current.withStatus(ReportStatus.AWAITING_REPLY);
	}

	/** Lock before the work scope when attaching a report to a recurrence. */
	public void lockWarrantyReport(long ws, long id, long placeId) {
		if (!this.repository.lockReport(ws, id)) throw NotFoundException.of("Resident report", id);
		if (!Objects.equals(require(ws, id).placeId(), placeId)) {
			throw new BadRequestException("Chọn phản ánh tại đúng phòng của lần sửa gốc.");
		}
	}

	private static Report close(Report current, ChangeReport request) {
		if (current.status() != ReportStatus.AWAITING_REPLY || request.replyOutcome() == null) {
			throw new ConflictException("Xác nhận kết quả xử lý và ghi kết quả liên hệ trước khi kết thúc.");
		}
		return current.withStatus(ReportStatus.CLOSED).withReplyOutcome(request.replyOutcome()).withProposedOwnerId(null);
	}

	private Report require(long ws, long id) {
		return this.repository.report(ws, id).orElseThrow(() -> NotFoundException.of("Resident report", id));
	}
}
