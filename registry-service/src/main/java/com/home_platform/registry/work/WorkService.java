package com.home_platform.registry.work;

import java.time.LocalDate;
import java.text.Normalizer;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.function.Predicate;
import java.util.stream.Stream;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.CursorCodec;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.handover.HandoverService;
import com.home_platform.registry.handover.ResolveRequest;
import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.occupancy.OccupancyService;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.prep.PlacePrepClearRequest;
import com.home_platform.registry.prep.PlacePrepRequest;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.support.BusinessDate;
import com.home_platform.registry.support.Text;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WorkService {

	private static final Comparator<WorkItem> ORDER = Comparator.comparing((WorkItem item) -> item.status().active() ? 0 : 1)
		.thenComparing(item -> item.blocksHandover() ? 0 : 1).thenComparing(WorkItem::dueOn)
		.thenComparingLong(WorkItem::id);

	private final WorkRepository repository;
	private final WorkEventRepository events;
	private final WorkProjection projection;
	private final WorkSourceRepository sources;
	private final BusinessDate calendar;
	private final PersonService people;
	private final PlaceService places;
	private final ItemService items;
	private final OccupancyService stays;
	private final PlacePrepService preps;
	private final HandoverService handovers;
	private final OutsourcedRepairRepository outsourced;
	private final RepairWarrantyRepository warranties;

	WorkService(WorkRepository repository, WorkEventRepository events, WorkProjection projection,
			WorkSourceRepository sources, BusinessDate calendar, PersonService people, PlaceService places, ItemService items,
			OccupancyService stays, PlacePrepService preps, HandoverService handovers, OutsourcedRepairRepository outsourced,
			RepairWarrantyRepository warranties) {
		this.repository = repository;
		this.events = events;
		this.projection = projection;
		this.sources = sources;
		this.calendar = calendar;
		this.people = people;
		this.places = places;
		this.items = items;
		this.stays = stays;
		this.preps = preps;
		this.handovers = handovers;
		this.outsourced = outsourced;
		this.warranties = warranties;
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	CursorPage<WorkView> list(WorkspaceContext ctx, Filter filter, CursorRequest page) {
		this.repository.lockScope(ctx.workspaceId());
		LocalDate today = this.calendar.today();
		List<WorkItem> rows = this.projection.collect(ctx, today);
		String root = filter.placeId() == null ? null : this.places.get(ctx.workspaceId(), filter.placeId()).path();
		String term = fold(filter.q());
		boolean needsSubjects = root != null || !term.isEmpty();
		Map<Long, WorkSourceRepository.Subject> scopedSubjects = needsSubjects ? subjects(ctx.workspaceId(), rows) : Map.of();
		WorkItem last = null;
		if (page.cursor() != null) {
			List<String> parts = CursorCodec.decode(page.cursor());
			if (parts.size() != 1 || !parts.getFirst().matches("[0-9]{1,18}")) {
				throw new BadRequestException("Invalid work cursor");
			}
			long id = Long.parseLong(parts.getFirst());
			last = rows.stream().filter(row -> row.id() == id).findFirst()
				.orElseThrow(() -> new BadRequestException("Invalid work cursor"));
		}
		WorkItem marker = last;
		Comparator<WorkItem> order = filter.attention() || filter.shiftOn() != null
				? Comparator.comparingInt((WorkItem item) -> priority(item, today)).thenComparing(ORDER) : ORDER;
		Predicate<WorkItem> inStatus = row -> filter.closedOnly() ? !row.status().active()
				: filter.includeClosed() || row.status().active() || filter.status() != null;
		List<WorkItem> selected = rows.stream()
			.filter(inStatus)
			.filter(row -> filter.status() == null || row.status() == filter.status())
			.filter(row -> matchesPerson(row, filter.person(), filter.role()))
			.filter(row -> filter.focus() == null || filter.focus().includes(row, today))
			.filter(row -> filter.source() == null || matchesSource(row, filter.source()))
			.filter(row -> !filter.attention() || WorkView.of(row, Map.of(), today, this.calendar.zone(), null).needsAttention())
			.filter(row -> filter.shiftOn() == null || inShift(row, filter.shiftOn()))
			.filter(row -> !needsSubjects || matches(row, scopedSubjects.get(row.id()), root, term))
			.filter(row -> marker == null || order.compare(row, marker) > 0)
			.sorted(order).limit(page.limit() + 1L).toList();
		Map<Long, String> peopleById = names(ctx.workspaceId(), selected);
		Map<Long, WorkSourceRepository.Subject> visibleSubjects = needsSubjects ? scopedSubjects : subjects(ctx.workspaceId(), selected);
		return CursorPage.of(selected, page.limit(), row -> List.of(Long.toString(row.id())))
			.map(row -> WorkView.of(row, peopleById, today, this.calendar.zone(), visibleSubjects.get(row.id())));
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	Summary summary(WorkspaceContext ctx, Long placeId) {
		this.repository.lockScope(ctx.workspaceId());
		LocalDate today = this.calendar.today();
		List<WorkItem> rows = this.projection.collect(ctx, today).stream().filter(row -> row.status().active()).toList();
		if (placeId != null) {
			String root = this.places.get(ctx.workspaceId(), placeId).path();
			Map<Long, WorkSourceRepository.Subject> scoped = subjects(ctx.workspaceId(), rows);
			rows = rows.stream().filter(row -> matches(row, scoped.get(row.id()), root, "")).toList();
		}
		return new Summary(count(rows, Focus.BLOCKING, today), count(rows, Focus.OVERDUE, today),
				count(rows, Focus.PENDING, today), count(rows, Focus.UNASSIGNED, today), today);
	}

	private static int count(List<WorkItem> rows, Focus focus, LocalDate today) {
		return Math.toIntExact(rows.stream().filter(row -> focus.includes(row, today)).count());
	}

	private static boolean matchesPerson(WorkItem row, Long person, Role role) {
		if (person == null) return true;
		return switch (role == null ? Role.ANY : role) {
			case ANY -> Objects.equals(row.assigneeId(), person) || Objects.equals(row.coordinatorId(), person)
				|| Objects.equals(row.proposedAssigneeId(), person);
			case ASSIGNEE -> Objects.equals(row.assigneeId(), person);
			case PROPOSED -> Objects.equals(row.proposedAssigneeId(), person);
			case COORDINATOR -> Objects.equals(row.coordinatorId(), person);
		};
	}

	private static boolean matchesSource(WorkItem row, String source) {
		return source.equals(row.sourceKey()) || row.sourceKey() != null && row.sourceKey().startsWith(source + ":")
				|| row.blockingPrepId() != null && ("PLACE_PREP".equals(source) || source.equals("PLACE_PREP:" + row.blockingPrepId()));
	}

	record Filter(WorkStatus status, Long person, String source, Long placeId, String q, LocalDate shiftOn,
			boolean attention, boolean includeClosed, boolean closedOnly, Role role, Focus focus) {
	}

	public enum Role { ANY, ASSIGNEE, PROPOSED, COORDINATOR }

	public enum Focus {
		BLOCKING, OVERDUE, PENDING, UNASSIGNED;

		boolean includes(WorkItem row, LocalDate today) {
			return row.status().active() && switch (this) {
				case BLOCKING -> row.blocksHandover();
				case OVERDUE -> row.dueOn().isBefore(today);
				case PENDING -> row.proposedAssigneeId() != null;
				case UNASSIGNED -> row.assigneeId() == null;
			};
		}
	}

	public record Summary(int blocking, int overdue, int pending, int unassigned, LocalDate onDate) {
	}

	/** Current work to include in a handoff, using the same scope and priority as the live queue. */
	@Transactional
	public List<WorkView> shiftSnapshot(WorkspaceContext ctx, LocalDate day, Long placeId) {
		long ws = ctx.workspaceId();
		this.repository.lockScope(ws);
		LocalDate today = this.calendar.today();
		String root = placeId == null ? null : this.places.get(ws, placeId).path();
		List<WorkItem> candidates = this.projection.collect(ctx, today).stream()
			.filter(row -> inShift(row, day)).sorted(Comparator.comparingInt((WorkItem row) -> priority(row, today)).thenComparing(ORDER))
			.toList();
		Map<Long, WorkSourceRepository.Subject> context = subjects(ws, candidates);
		List<WorkItem> selected = candidates.stream().filter(row -> matches(row, context.get(row.id()), root, "")).toList();
		Map<Long, String> assigned = names(ws, selected);
		return selected.stream().map(row -> WorkView.of(row, assigned, today, this.calendar.zone(), context.get(row.id()))).toList();
	}

	private static int priority(WorkItem item, LocalDate today) {
		if (!item.status().active()) return 5;
		if (item.blocksHandover()) return 0;
		if (item.dueOn().isBefore(today)) return 1;
		if (item.dueOn().equals(today)) return 2;
		return item.proposedAssigneeId() != null ? 3 : 4;
	}

	private static boolean inShift(WorkItem item, LocalDate day) {
		return item.status().active() && (item.blocksHandover() || item.proposedAssigneeId() != null
				|| !item.dueOn().isAfter(day));
	}

	private static boolean matches(WorkItem row, WorkSourceRepository.Subject subject, String root, String term) {
		if (root != null && (subject == null || subject.placePath() == null || !subject.placePath().startsWith(root))) return false;
		return term.isEmpty() || fold(row.title()).contains(term) || fold(row.expectedResult()).contains(term) || (subject != null
				&& (fold(subject.name()).contains(term) || fold(subject.code()).contains(term) || fold(subject.placeName()).contains(term)));
	}

	private static String fold(String value) {
		return value == null ? "" : Normalizer.normalize(value.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
			.replaceAll("\\p{M}+", "").replace('đ', 'd');
	}

	private Map<Long, WorkSourceRepository.Subject> subjects(long ws, List<WorkItem> rows) {
		Map<Long, WorkSourceRepository.Subject> result = new java.util.HashMap<>();
		for (int start = 0; start < rows.size(); start += 500) {
			result.putAll(this.sources.subjects(ws, rows.subList(start, Math.min(start + 500, rows.size()))
				.stream().map(WorkItem::id).toList()));
		}
		return result;
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	WorkView create(WorkspaceContext ctx, WorkRequests.CreateWork request) {
		long ws = ctx.workspaceId();
		this.repository.lockScope(ws);
		requireSubject(ws, request.subjectType(), request.subjectId());
		requirePerson(ws, request.assigneeId());
		requirePerson(ws, request.coordinatorId());
		WorkItem draft = WorkItem.create(request.title().strip(), request.subjectType(), request.subjectId(),
				request.expectedResult().strip(), request.coordinatorId(), request.assigneeId(), request.dueOn())
			.withRepeatDays(request.repeatDays()).withCycleDays(request.cycleDays());
		return view(ws, this.projection.insert(ctx, draft, "CREATED", "Tạo việc theo dõi"));
	}

	/** The caller writes the report-to-work link in the same transaction. */
	public long createForResidentReport(WorkspaceContext ctx, long place, String title, String expectedResult,
			long coordinator, long assignee, LocalDate dueOn) {
		return create(ctx, new WorkRequests.CreateWork(title, "PLACE", place, expectedResult, coordinator, assignee,
			dueOn, null, null)).work().id();
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	WorkView get(WorkspaceContext ctx, long id) {
		long ws = ctx.workspaceId();
		this.repository.lockScope(ws);
		WorkItem row = require(ws, id);
		if (row.sourceKey() != null) {
			row = this.projection.collect(ctx, this.calendar.today()).stream().filter(item -> item.id() == id)
				.findFirst().orElse(row);
		}
		return view(ws, row);
	}

	WorkView costSubject(long ws, long id) {
		return view(ws, require(ws, id));
	}

	WorkView lockCostSubject(long ws, long id) {
		this.repository.lockScope(ws);
		return costSubject(ws, id);
	}

	@Transactional(readOnly = true)
	List<WorkEvent> history(long workspaceId, long id) {
		require(workspaceId, id);
		return this.events.history(workspaceId, id);
	}

	@Transactional(readOnly = true)
	List<WorkSourceRepository.Responsibility> responsibilities(long ws) {
		return this.sources.responsibilities(ws);
	}

	@Transactional
	List<WorkSourceRepository.Responsibility> assignRoom(WorkspaceContext ctx, long placeId, WorkRequests.ResponsibilityUpdate request) {
		long ws = ctx.workspaceId();
		this.places.get(ws, placeId);
		requirePerson(ws, request.coordinatorId());
		requirePerson(ws, request.assigneeId());
		this.sources.assign(ws, placeId, request.coordinatorId(), request.assigneeId());
		return this.sources.responsibilities(ws);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	WorkView change(WorkspaceContext ctx, long id, WorkRequests.Change request) {
		return change(ctx, id, request, false);
	}

	WorkView warrantyResult(WorkspaceContext ctx, long id, WorkAction action, long actor, String note) {
		return change(ctx, id, new WorkRequests.Change(action, costSubject(ctx.workspaceId(), id).work().version(), note,
				null, actor, null, null, null, null, null, null, null), true);
	}

	private WorkView change(WorkspaceContext ctx, long id, WorkRequests.Change request, boolean warranty) {
		long ws = ctx.workspaceId();
		this.repository.lockScope(ws);
		WorkItem previous = require(ws, id);
		if (previous.version() != request.version()) throw ConflictException.versionConflict("Work item", id);
		boolean reopen = request.action() == WorkAction.REOPEN;
		if (previous.status().active() == reopen) throw new ConflictException("Action does not match the work status");
		if (request.action() == WorkAction.COMPLETE || request.action() == WorkAction.DISMISS || reopen) {
			if (!warranty && this.warranties.forHandlingWork(ws, id, true).isPresent()) {
				throw new ConflictException("Ghi kết quả tại hồ sơ bảo hành trước.");
			}
			if (!warranty && reopen && this.warranties.forHandlingWork(ws, id, false)
					.filter(incident -> incident.sourceWorkId() != id).isPresent()) {
				throw new ConflictException("Ghi ca tái phát từ lần sửa gốc hoặc từ lần sửa đã nghiệm thu gần nhất.");
			}
			this.outsourced.find(ws, id).ifPresent(repair -> requireOutsourcedAction(repair.stage(), request.action()));
		}
		requirePerson(ws, request.actorId());
		requirePerson(ws, request.assigneeId());
		LocalDate today = this.calendar.today();
		LocalDate on = request.observedOn() == null ? today : request.observedOn();
		if (on.isAfter(today)) throw new BadRequestException("observedOn must not be after today");
		String reason = request.reason().strip();
		String nextStep = Text.trimToNull(request.nextStep());
		WorkItem changed = switch (request.action()) {
			case START -> previous.withStatus(WorkStatus.IN_PROGRESS).withNextStep(requiredStep(nextStep));
			case NOTE -> previous.withNextStep(nextStep == null ? previous.nextStep() : nextStep);
			case ASSIGN -> previous.withAssigneeId(requiredPerson(request.assigneeId()))
				.withCoordinatorId(request.actorId() == null ? previous.coordinatorId() : request.actorId())
				.withProposedAssigneeId(null);
			case OFFER -> offer(previous, request);
			case ACCEPT -> accept(previous, request.actorId());
			case RESCHEDULE -> reschedule(previous, request.dueOn());
			case SNOOZE -> snooze(previous, today, request.remindOn(), nextStep);
			case BLOCK -> block(ctx, previous, request, reason);
			case SUBMIT -> previous.withStatus(WorkStatus.VERIFY).withResult(reason).withResolvedOn(on);
			case COMPLETE -> complete(ctx, previous, request.actorId(), on, reason);
			case DISMISS -> previous.withStatus(WorkStatus.NOT_APPLICABLE).withResult(reason).withResolvedOn(on)
				.withRemindOn(null).withProposedAssigneeId(null).withIncidentKey(null);
			case REOPEN -> reopen(ctx, previous);
		};
		WorkItem result = previous.equals(changed) ? previous : this.repository.update(ctx, changed);
		String eventReason = request.action() == WorkAction.OFFER ? reason + " (" + request.assigneeId() + ")" : reason;
		if (eventReason.length() > 500) eventReason = eventReason.substring(0, 500);
		this.events.insert(ctx, WorkEvent.of(previous, result, request.action().name(), eventReason, on, null,
				request.actorId(), null));
		return view(ws, result);
	}

	private static void requireOutsourcedAction(OutsourcedRepair.Stage stage, WorkAction action) {
		if (stage == OutsourcedRepair.Stage.CANCELLED) return;
		if ((action == WorkAction.COMPLETE && stage != OutsourcedRepair.Stage.ACCEPTED)
				|| (action == WorkAction.DISMISS && stage != OutsourcedRepair.Stage.ACCEPTED)
				|| (action == WorkAction.REOPEN && stage == OutsourcedRepair.Stage.ACCEPTED)) {
			throw new ConflictException("Xử lý kết quả trong hồ sơ sửa chữa thuê ngoài trước.");
		}
	}

	private static WorkItem offer(WorkItem row, WorkRequests.Change request) {
		long next = requiredPerson(request.assigneeId());
		boolean relinquish = Boolean.TRUE.equals(request.relinquish());
		if (Objects.equals(row.assigneeId(), next)) throw new BadRequestException("Choose a different assignee");
		if (relinquish && request.actorId() == null && row.coordinatorId() == null) {
			throw new BadRequestException("Choose a coordinator to keep responsibility until acceptance");
		}
		Long coordinator = row.coordinatorId() != null ? row.coordinatorId() : request.actorId();
		return row.withCoordinatorId(coordinator).withAssigneeId(relinquish ? coordinator : row.assigneeId())
			.withProposedAssigneeId(next);
	}

	private static WorkItem accept(WorkItem row, Long actor) {
		if (actor == null || !actor.equals(row.proposedAssigneeId())) {
			throw new ConflictException("Only the proposed assignee can accept this work");
		}
		return row.withAssigneeId(actor).withProposedAssigneeId(null);
	}

	private static WorkItem reschedule(WorkItem row, LocalDate date) {
		if (date == null) throw new BadRequestException("Choose the new due date");
		String type = WorkProjection.sourceType(row.sourceKey());
		if ("ARRIVAL".equals(type) || "MOVE_OUT".equals(type) || "DOCUMENT".equals(type)) {
			throw new BadRequestException("Update the date on the linked stay or document");
		}
		return row.withDueOn(date).withRemindOn(row.remindOn() != null && row.remindOn().isAfter(date) ? null : row.remindOn());
	}

	private static WorkItem snooze(WorkItem row, LocalDate today, LocalDate date, String step) {
		if (row.blocksHandover() || row.dueOn().isBefore(today) || "MOVE_OUT".equals(WorkProjection.sourceType(row.sourceKey()))) {
			throw new ConflictException("This work must stay on the priority list");
		}
		if (date == null || !date.isAfter(today) || date.isAfter(row.dueOn())) {
			throw new BadRequestException("Choose a reminder after today and on or before the due date");
		}
		return row.withRemindOn(date).withNextStep(requiredStep(step));
	}

	private WorkItem block(WorkspaceContext ctx, WorkItem row, WorkRequests.Change request, String reason) {
		if (row.blockingPrepId() != null) throw new ConflictException("Work already has a linked preparation condition");
		if ("PLACE_PREP".equals(WorkProjection.sourceType(row.sourceKey()))) {
			throw new ConflictException("This work already follows a preparation condition");
		}
		Long place = request.placeId();
		if (place == null && "PLACE".equals(row.subjectType())) place = row.subjectId();
		if (place == null && "ITEM".equals(row.subjectType())) place = this.items.get(ctx.workspaceId(), row.subjectId()).placeId();
		if (place == null && "STAY".equals(row.subjectType())) place = this.stays.get(ctx.workspaceId(), row.subjectId()).placeId();
		if (place == null) throw new BadRequestException("Choose the place whose handover is blocked");
		long placeId = place;
		Long prepId = request.prepId();
		if (prepId != null) {
			WorkSourceRepository.FollowSource prep = this.sources.follow(ctx.workspaceId(), "PLACE_PREP", prepId)
				.orElseThrow(() -> new BadRequestException("Choose an open preparation condition"));
			if (prep.finishedOn() != null || prep.placeId() != placeId) throw new BadRequestException("Preparation does not match this place");
			if (this.repository.rows(ctx.workspaceId()).stream().anyMatch(item -> Objects.equals(item.blockingPrepId(), request.prepId()))) {
				throw new ConflictException("That preparation condition already belongs to another work item");
			}
		}
		else {
			prepId = this.preps.create(ctx, placeId, new PlacePrepRequest(reason, row.dueOn(), row.assigneeId())).id();
		}
		return row.withBlockingPrepId(prepId).withRemindOn(null);
	}

	private WorkItem complete(WorkspaceContext ctx, WorkItem row, Long actor, LocalDate date, String reason) {
		String type = WorkProjection.sourceType(row.sourceKey());
		if ("ARRIVAL".equals(type) || "MOVE_OUT".equals(type)) {
			throw new ConflictException("Confirm the actual handover on the stay before closing this work");
		}
		if ((row.blockingPrepId() != null || row.status() == WorkStatus.VERIFY || "PLACE_PREP".equals(type)) && actor == null) {
			throw new BadRequestException("Choose who verified the result");
		}
		if ("HANDOVER_ISSUE".equals(type)) {
			long line = WorkProjection.sourceId(row.sourceKey());
			this.sources.follow(ctx.workspaceId(), type, line).filter(source -> source.finishedOn() == null)
				.ifPresent(source -> this.handovers.resolve(ctx, line, new ResolveRequest(source.version(), date, reason, actor)));
		}
		if ("PLACE_PREP".equals(type)) clearPrep(ctx, WorkProjection.sourceId(row.sourceKey()), actor, date, reason);
		if (row.blockingPrepId() != null) clearPrep(ctx, row.blockingPrepId(), actor, date, reason);
		return row.withStatus(WorkStatus.DONE).withResult(reason).withResolvedOn(date).withRemindOn(null)
			.withProposedAssigneeId(null).withIncidentKey(null);
	}

	private void clearPrep(WorkspaceContext ctx, long id, Long actor, LocalDate date, String reason) {
		this.sources.follow(ctx.workspaceId(), "PLACE_PREP", id).filter(source -> source.finishedOn() == null)
			.ifPresent(source -> this.preps.clear(ctx, id, new PlacePrepClearRequest(source.version(), date, reason, actor)));
	}

	private WorkItem reopen(WorkspaceContext ctx, WorkItem row) {
		String source = WorkProjection.sourceType(row.sourceKey());
		if ("HANDOVER_ISSUE".equals(source) && row.status() == WorkStatus.DONE) {
			this.handovers.reopenFollowUp(ctx, WorkProjection.sourceId(row.sourceKey()));
		}
		if ("PLACE_PREP".equals(source)) this.preps.reopen(ctx, WorkProjection.sourceId(row.sourceKey()));
		if (row.blockingPrepId() != null) this.preps.reopen(ctx, row.blockingPrepId());
		if (row.caseKey() != null && this.repository.byIncident(ctx.workspaceId(), row.caseKey()).isPresent()) {
			throw new ConflictException("There is already an open work item for this incident");
		}
		return row.withStatus(row.nextStep() == null ? WorkStatus.OPEN : WorkStatus.IN_PROGRESS).withResult(null)
			.withResolvedOn(null).withRemindOn(null).withIncidentKey(row.caseKey());
	}

	/** Inventory approval calls this in the same transaction as its immutable observation revision. */
	@Transactional
	public long addEvidence(WorkspaceContext ctx, Evidence request) {
		long ws = ctx.workspaceId();
		this.repository.lockScope(ws);
		WorkItem work;
		if (request.workId() != null) {
			work = require(ws, request.workId());
			if (!work.status().active()) throw new ConflictException("Reopen the work before adding evidence for the same incident");
		}
		else {
			requireSubject(ws, request.subjectType(), request.subjectId());
			requirePerson(ws, request.assigneeId());
			work = matchingHandover(ctx, request);
			if (work == null) work = this.repository.byIncident(ws, request.incidentKey()).orElseGet(() -> this.projection.insert(ctx,
					WorkItem.create(request.title(), request.subjectType(), request.subjectId(), request.note(),
							request.coordinatorId(), request.assigneeId(), request.dueOn()).withIncidentKey(request.incidentKey())
						.withCaseKey(request.incidentKey()),
					"CREATED", "Phát sinh từ kiểm kê"));
		}
		WorkItem latest = work;
		if (request.blockingPlaceId() != null && work.blockingPrepId() == null) {
			long prep = this.preps.create(ctx, request.blockingPlaceId(),
					new PlacePrepRequest(request.note(), work.dueOn(), work.assigneeId())).id();
			latest = this.repository.update(ctx, work.withBlockingPrepId(prep).withRemindOn(null));
		}
		this.events.insert(ctx, WorkEvent.of(work, latest, "INVENTORY_EVIDENCE", request.note(), request.observedOn(),
				request.evidenceId(), request.coordinatorId(), request.inventoryId()));
		return latest.id();
	}

	public record Evidence(Long workId, String incidentKey, String title, String subjectType, long subjectId, String note,
			LocalDate observedOn, long evidenceId, long inventoryId, Long assigneeId, Long coordinatorId, LocalDate dueOn,
			Long blockingPlaceId) {
	}

	private WorkItem matchingHandover(WorkspaceContext ctx, Evidence request) {
		String kind = request.incidentKey().split(":", 2)[0];
		if (!"ITEM".equals(request.subjectType()) || !("MISSING".equals(kind) || "DAMAGED".equals(kind))) return null;
		List<String> keys = this.sources.openHandoverKeys(ctx.workspaceId(), request.subjectId(), kind);
		if (keys.size() > 1) throw new ConflictException("Several handovers match; select the work item for this incident");
		if (keys.isEmpty()) return null;
		return this.projection.collect(ctx, this.calendar.today()).stream()
			.filter(row -> keys.contains(row.sourceKey()) && row.status().active()).findFirst().orElse(null);
	}

	private void requireSubject(long ws, String type, long id) {
		switch (type) {
			case "PLACE" -> this.places.get(ws, id);
			case "ITEM" -> this.items.get(ws, id);
			case "PERSON" -> this.people.get(ws, id);
			case "STAY" -> this.stays.get(ws, id);
			default -> throw new BadRequestException("Unknown subject type");
		}
	}

	private void requirePerson(long ws, Long id) {
		if (id != null) this.people.get(ws, id);
	}

	private static long requiredPerson(Long id) {
		if (id == null) throw new BadRequestException("Choose an assignee");
		return id;
	}

	private static String requiredStep(String step) {
		if (step == null) throw new BadRequestException("Describe the next step");
		return step;
	}

	private WorkItem require(long ws, long id) {
		return this.repository.findById(ws, id).orElseThrow(() -> NotFoundException.of("Work item", id));
	}

	private WorkView view(long ws, WorkItem row) {
		return WorkView.of(row, names(ws, List.of(row)), this.calendar.today(), this.calendar.zone(),
				this.sources.subjects(ws, List.of(row.id())).get(row.id()));
	}

	private Map<Long, String> names(long ws, List<WorkItem> rows) {
		return this.people.names(ws, rows.stream().flatMap(row -> Stream.of(row.assigneeId(), row.coordinatorId(),
				row.proposedAssigneeId())).filter(Objects::nonNull).distinct().toList());
	}

}
