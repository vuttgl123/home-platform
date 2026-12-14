package com.home_platform.registry.inventory;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.CursorCodec;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.inventory.InventoryRecords.Condition;
import com.home_platform.registry.inventory.InventoryRecords.Decision;
import com.home_platform.registry.inventory.InventoryRecords.Expected;
import com.home_platform.registry.inventory.InventoryRecords.Identification;
import com.home_platform.registry.inventory.InventoryRecords.Inventory;
import com.home_platform.registry.inventory.InventoryRecords.Label;
import com.home_platform.registry.inventory.InventoryRecords.LabelKind;
import com.home_platform.registry.inventory.InventoryRecords.Observation;
import com.home_platform.registry.inventory.InventoryRecords.Outcome;
import com.home_platform.registry.inventory.InventoryRecords.Room;
import com.home_platform.registry.inventory.InventoryRecords.Status;
import com.home_platform.registry.inventory.InventoryRecords.View;
import com.home_platform.registry.item.Item;
import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.support.BusinessDate;
import com.home_platform.registry.support.Text;
import com.home_platform.registry.work.WorkService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryService {

	private final InventoryRepository repository;
	private final ObservationRepository observations;
	private final DecisionRepository decisions;
	private final ItemService items;
	private final PlaceService places;
	private final PersonService people;
	private final WorkService work;
	private final BusinessDate calendar;
	private final Clock clock;

	InventoryService(InventoryRepository repository, ObservationRepository observations, DecisionRepository decisions,
			ItemService items, PlaceService places, PersonService people, WorkService work, BusinessDate calendar, Clock clock) {
		this.repository = repository;
		this.observations = observations;
		this.decisions = decisions;
		this.items = items;
		this.places = places;
		this.people = people;
		this.work = work;
		this.calendar = calendar;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	CursorPage<Inventory> list(long ws, CursorRequest page) {
		return CursorPage.of(this.repository.list(ws, cursor(page, Long.MAX_VALUE), page.limit() + 1), page.limit(),
				row -> List.of(Long.toString(row.id())));
	}

	@Transactional(readOnly = true)
	CursorPage<InventoryRecords.PendingReview> pendingReviews(long ws, LocalDate shiftOn, Long place, CursorRequest page) {
		String path = place == null ? null : this.places.get(ws, place).path();
		Instant until = shiftOn.plusDays(1).atStartOfDay(this.calendar.zone()).toInstant();
		return CursorPage.of(this.observations.pendingReviews(ws, until, path, cursor(page, Long.MAX_VALUE), page.limit() + 1),
				page.limit(), row -> List.of(Long.toString(row.id())));
	}

	@Transactional(readOnly = true)
	public List<InventoryRecords.PendingReview> shiftSnapshot(long ws, LocalDate day, Long place) {
		String path = place == null ? null : this.places.get(ws, place).path();
		Instant until = day.plusDays(1).atStartOfDay(this.calendar.zone()).toInstant();
		return this.observations.pendingReviews(ws, until, path, Long.MAX_VALUE, Integer.MAX_VALUE);
	}

	@Transactional(readOnly = true)
	View get(long ws, long id) {
		return view(this.repository.findById(ws, id).orElseThrow(() -> NotFoundException.of("Inventory", id)));
	}

	@Transactional
	View create(WorkspaceContext ctx, InventoryRequests.CreateInventory request) {
		long ws = ctx.workspaceId();
		this.people.get(ws, request.inspectorId());
		this.people.get(ws, request.managerId());
		List<Long> placeIds = request.placeIds().stream().distinct().sorted().toList();
		placeIds.forEach(place -> this.places.getForShare(ws, place));
		Inventory inventory = this.repository.insert(ctx,
				Inventory.open(request.name().strip(), this.clock.instant(), request.inspectorId(), request.managerId()));
		this.repository.snapshot(ws, inventory.id(), placeIds);
		return view(inventory);
	}

	@Transactional
	View enter(WorkspaceContext ctx, long id, long place, InventoryRequests.RoomCheck request) {
		Inventory inventory = editable(ctx, id, request.version());
		this.people.get(ctx.workspaceId(), request.personId());
		room(inventory, place);
		if (request.scannedCode() != null && identify(ctx.workspaceId(), LabelKind.PLACE, request.scannedCode()).id() != place) {
			throw new ConflictException("The label identifies another place; verify the room before counting");
		}
		this.repository.enter(ctx.workspaceId(), id, place, request.personId(), this.clock.instant());
		return view(this.repository.update(ctx, inventory));
	}

	@Transactional
	View finishRoom(WorkspaceContext ctx, long id, long place, InventoryRequests.RoomCheck request) {
		Inventory inventory = editable(ctx, id, request.version());
		checkEntered(room(inventory, place), request.personId());
		this.repository.count(ctx.workspaceId(), id, place, this.clock.instant());
		return view(this.repository.update(ctx, inventory));
	}

	@Transactional
	View observe(WorkspaceContext ctx, long id, InventoryRequests.Observe request) {
		long ws = ctx.workspaceId();
		Inventory inventory = this.repository.findByIdForUpdate(ws, id)
			.orElseThrow(() -> NotFoundException.of("Inventory", id));
		List<Observation> prior = this.observations.list(ws, id);
		if (request.requestId() != null && prior.stream().anyMatch(row -> request.requestId().equalsIgnoreCase(row.requestId()))) {
			return view(inventory);
		}
		if (inventory.version() != request.version()) throw ConflictException.versionConflict("Inventory", id);
		if (inventory.status() == Status.CONFIRMED) throw new ConflictException("This inventory is already confirmed");
		checkEntered(room(inventory, request.placeId()), request.inspectorId());
		String note = Text.trimToNull(request.note());
		Item item = request.itemId() == null ? null : this.items.get(ws, request.itemId());
		checkIdentification(ws, request, item, note);
		Instant time = request.observedAt() == null ? this.clock.instant() : request.observedAt();
		if (time.isAfter(this.clock.instant()) || time.isBefore(inventory.snapshotAt())) {
			throw new BadRequestException("Observation time must be between the snapshot and now");
		}
		Long previousId = previousObservation(prior, request);
		if (Boolean.TRUE.equals(request.requireUnchanged()) && !Objects.equals(previousId, request.previousId())) {
			ConflictException error = new ConflictException("A newer observation must be reviewed before replacing it");
			error.getBody().setProperty(ConflictException.CODE_PROPERTY, "OBSERVATION_CHANGED");
			throw error;
		}
		String name = item == null ? Text.trimToNull(request.itemName()) : item.name();
		Integer qty = request.condition() == Condition.NOT_FOUND ? 0 : request.quantity();
		Observation observation = new Observation(0, 0, id, request.placeId(), request.itemId(), name, qty,
				request.condition(), request.identification(), note, time, request.inspectorId(), previousId,
				request.requestId(), null, 0, null, 0, 0, null);
		this.observations.insert(ctx, observation);
		return view(this.repository.update(ctx, inventory));
	}

	private void checkIdentification(long ws, InventoryRequests.Observe request, Item item, String note) {
		if (request.identification() == Identification.QR) {
			if (item == null || request.scannedCode() == null || identify(ws, LabelKind.ITEM, request.scannedCode()).id() != item.id()) {
				throw new ConflictException("The scanned label does not match the selected item");
			}
		}
		else if (note == null) throw new BadRequestException("Describe how the item was identified or why it needs verification");
		if (request.condition() == Condition.UNVERIFIED || request.identification() == Identification.UNVERIFIED) {
			if (request.condition() != Condition.UNVERIFIED || request.identification() != Identification.UNVERIFIED || note == null) {
				throw new BadRequestException("Unverified observations need a reason and an unverified identification");
			}
		}
		else if (item == null || (request.condition() != Condition.NOT_FOUND && (request.quantity() == null || request.quantity() <= 0))) {
			throw new BadRequestException("Choose the item and enter the quantity actually observed");
		}
	}

	private static Long previousObservation(List<Observation> prior, InventoryRequests.Observe request) {
		if (request.previousId() != null) {
			Observation previous = prior.stream().filter(row -> row.id() == request.previousId()).findFirst()
				.orElseThrow(() -> new BadRequestException("Choose an observation in this inventory"));
			if (previous.placeId() != request.placeId() || prior.stream().anyMatch(row -> Objects.equals(row.previousId(), previous.id()))) {
				throw new ConflictException("Only the latest observation for this room can be corrected");
			}
			return previous.id();
		}
		if (request.itemId() == null) return null;
		return currentObservations(prior).stream().filter(row -> row.placeId() == request.placeId()
				&& Objects.equals(row.itemId(), request.itemId())).reduce((left, right) -> right).map(Observation::id).orElse(null);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	View review(WorkspaceContext ctx, long id, InventoryRequests.Review request) {
		Inventory inventory = locked(ctx, id, request.version());
		long ws = ctx.workspaceId();
		requireManager(inventory, request.reviewerId());
		Room room = room(inventory, request.placeId());
		List<Decision> history = this.decisions.list(ws, id);
		Decision previous = previousDecision(request, inventory, history);
		List<Observation> current = currentObservations(this.observations.list(ws, id));
		Observation observed = validateObservation(request, current);
		Expected expected = request.itemId() == null ? null : this.repository.expected(ws, id).stream()
			.filter(row -> row.itemId() == request.itemId()).findFirst().orElse(null);
		Integer quantity = validateOutcome(request, room, observed, expected, current);
		String note = request.note().strip();
		Instant now = this.clock.instant();
		Decision decision = this.decisions.insert(ctx, new Decision(0, 0, id, request.itemId(), room.placeId(),
				request.observationId(), request.outcome(), quantity, note, request.reviewerId(), now, request.replacesId(),
				null, null, 0, null, 0, 0, null));
		if (Boolean.TRUE.equals(request.needsWork())) {
			long linked = linkWork(ctx, request, decision, observed, expected, room, previous);
			this.decisions.update(ctx, decision.withWorkId(linked));
		}
		else if (request.workId() != null || Boolean.TRUE.equals(request.blocksHandover())) {
			throw new BadRequestException("Select follow-up before linking or blocking handover");
		}
		return view(this.repository.update(ctx, inventory));
	}

	private static Decision previousDecision(InventoryRequests.Review request, Inventory session, List<Decision> history) {
		Set<Long> replaced = history.stream().map(Decision::replacesId).filter(Objects::nonNull).collect(Collectors.toSet());
		if (request.replacesId() != null) {
			return history.stream().filter(row -> row.id() == request.replacesId() && !replaced.contains(row.id())
					&& row.placeId() == request.placeId() && Objects.equals(row.itemId(), request.itemId()))
				.findFirst().orElseThrow(() -> new ConflictException("Choose the current decision on this item to correct it"));
		}
		if (session.status() == Status.CONFIRMED) throw new ConflictException("A confirmed inventory changes only by correction");
		boolean exists = history.stream().anyMatch(row -> !replaced.contains(row.id()) && row.outcome() == request.outcome()
				&& row.placeId() == request.placeId() && Objects.equals(row.itemId(), request.itemId())
				&& (request.itemId() != null || Objects.equals(row.observationId(), request.observationId())));
		if (exists) throw new ConflictException("That result is already confirmed; use a correction");
		return null;
	}

	private static Observation validateObservation(InventoryRequests.Review request, List<Observation> current) {
		if (request.observationId() == null) return null;
		return current.stream().filter(row -> row.id() == request.observationId() && row.placeId() == request.placeId()
				&& Objects.equals(row.itemId(), request.itemId())).findFirst()
			.orElseThrow(() -> new BadRequestException("Choose a current observation for the right item and room"));
	}

	private static Integer validateOutcome(InventoryRequests.Review request, Room room, Observation row, Expected expected,
			List<Observation> current) {
		if (request.outcome() == Outcome.MISSING) {
			if (expected == null || expected.placeId() != room.placeId() || room.countedAt() == null) {
				throw new ConflictException("Verify the expected item and finish counting its room before confirming it missing");
			}
			if (row == null || row.conditionState() == Condition.UNVERIFIED) {
				throw new BadRequestException("Record an identified observation before confirming a shortage");
			}
			int actual = actualQuantity(current, expected);
			if (actual >= expected.quantity()) throw new ConflictException("The item has already been found; review its actual location");
			int shortfall = expected.quantity() - actual;
			if (request.quantity() != null && request.quantity() != shortfall) throw new BadRequestException("Use the verified shortfall");
			return shortfall;
		}
		if (row == null) throw new BadRequestException("Choose the observation that supports this result");
		boolean found = row.itemId() != null && row.quantity() != null && row.quantity() > 0
				&& row.conditionState() != Condition.UNVERIFIED;
		if ((request.outcome() == Outcome.VERIFIED || request.outcome() == Outcome.DAMAGED || request.outcome() == Outcome.MISPLACED) && !found) {
			throw new BadRequestException("Confirm identification and quantity first");
		}
		if (request.outcome() == Outcome.DAMAGED && row.conditionState() != Condition.DAMAGED) {
			throw new BadRequestException("Record the observed damage first");
		}
		if (request.outcome() == Outcome.MISPLACED && (expected == null || expected.placeId() == row.placeId())) {
			throw new BadRequestException("Confirm both the expected place and the different actual place");
		}
		if (request.quantity() != null && (row.quantity() == null || request.quantity() > row.quantity())) {
			throw new BadRequestException("Quantity must not exceed what was observed");
		}
		return request.quantity() == null ? row.quantity() : request.quantity();
	}

	private static List<Observation> currentObservations(List<Observation> history) {
		Set<Long> replaced = history.stream().map(Observation::previousId).filter(Objects::nonNull).collect(Collectors.toSet());
		return history.stream().filter(row -> !replaced.contains(row.id())).toList();
	}

	private static int actualQuantity(List<Observation> rows, Expected expected) {
		Map<Long, Observation> lastByPlace = new HashMap<>();
		Observation last = null;
		for (Observation row : rows) {
			if (row.itemId() == null || row.itemId() != expected.itemId() || row.quantity() == null || row.conditionState() == Condition.UNVERIFIED) continue;
			lastByPlace.put(row.placeId(), row);
			if (row.quantity() > 0) last = row;
			else if (last != null && last.placeId() == row.placeId()) last = null;
		}
		if (expected.quantity() == 1) return last == null ? 0 : 1;
		return lastByPlace.values().stream().mapToInt(Observation::quantity).sum();
	}

	private long linkWork(WorkspaceContext ctx, InventoryRequests.Review request, Decision decision, Observation observed,
			Expected expected, Room room, Decision previous) {
		boolean discrepancy = request.outcome() == Outcome.MISSING || request.outcome() == Outcome.DAMAGED
				|| request.outcome() == Outcome.MISPLACED;
		boolean blocksHandover = Boolean.TRUE.equals(request.blocksHandover());
		if (!discrepancy && blocksHandover) throw new BadRequestException("Only a confirmed discrepancy can block handover");
		if (request.assigneeId() != null) this.people.get(ctx.workspaceId(), request.assigneeId());
		Long link = request.workId() != null ? request.workId() : previous == null ? null : previous.workId();
		String name = expected != null ? expected.name() : observed != null && observed.itemName() != null ? observed.itemName() : room.name();
		String label = switch (request.outcome()) {
			case MISSING -> "Thiếu đồ";
			case DAMAGED -> "Đồ hỏng";
			case MISPLACED -> "Sai vị trí";
			default -> "Xác minh kiểm kê";
		};
		String title = label + " · " + name;
		if (title.length() > 200) title = title.substring(0, 200);
		String key = request.outcome().name() + ":" + (request.itemId() == null ? "observation:" + decision.id() : request.itemId());
		String subject = request.itemId() == null ? "PLACE" : "ITEM";
		long subjectId = request.itemId() == null ? room.placeId() : request.itemId();
		LocalDate due = request.dueOn() == null ? this.calendar.today() : request.dueOn();
		LocalDate observedOn = observed == null ? this.calendar.today() : observed.observedAt().atZone(this.calendar.zone()).toLocalDate();
		return this.work.addEvidence(ctx, new WorkService.Evidence(link, key, title, subject, subjectId, decision.note(), observedOn,
				decision.id(), decision.inventoryId(), request.assigneeId(), decision.reviewerId(), due,
				blocksHandover ? room.placeId() : null));
	}

	@Transactional
	View submit(WorkspaceContext ctx, long id, InventoryRequests.Phase request) {
		Inventory inventory = locked(ctx, id, request.version());
		if (inventory.status() != Status.OPEN || (inventory.inspectorId() != request.personId() && inventory.managerId() != request.personId())) {
			throw new ConflictException("Only the inspector or manager can submit an open inventory");
		}
		return view(this.repository.update(ctx, inventory.withStatus(Status.SUBMITTED)));
	}

	@Transactional
	View confirm(WorkspaceContext ctx, long id, InventoryRequests.Phase request) {
		Inventory inventory = locked(ctx, id, request.version());
		requireManager(inventory, request.personId());
		if (inventory.status() != Status.SUBMITTED) throw new ConflictException("Submit the inventory before confirming it");
		View current = view(inventory);
		Set<Long> amended = current.decisions().stream().map(Decision::replacesId).filter(Objects::nonNull).collect(Collectors.toSet());
		Set<Long> reviewed = current.decisions().stream().filter(row -> !amended.contains(row.id())).map(Decision::observationId)
			.filter(Objects::nonNull).collect(Collectors.toSet());
		long pending = currentObservations(current.observations()).stream().filter(row -> !reviewed.contains(row.id())).count();
		long unchecked = current.rooms().stream().filter(row -> row.countedAt() == null).count();
		if (pending > 0 || unchecked > 0) {
			ConflictException error = new ConflictException("Complete room counting and review all current observations before confirming the inventory");
			error.getBody().setProperty(ConflictException.CODE_PROPERTY, "INVENTORY_INCOMPLETE");
			error.getBody().setProperty("pendingReviews", pending);
			error.getBody().setProperty("uncheckedRooms", unchecked);
			throw error;
		}
		return view(this.repository.update(ctx, inventory.withStatus(Status.CONFIRMED).withReviewedAt(this.clock.instant())));
	}

	@Transactional(readOnly = true)
	Label identify(long ws, LabelKind kind, String code) {
		return this.repository.identify(ws, kind, code.strip()).orElseThrow(() -> new NotFoundException("Current label not found"));
	}

	@Transactional(readOnly = true)
	CursorPage<Label> labels(long ws, LabelKind kind, Long root, Long category, CursorRequest page) {
		if (root != null) this.places.get(ws, root);
		return CursorPage.of(this.repository.labels(ws, kind, root, category, cursor(page, 0), page.limit() + 1), page.limit(),
				row -> List.of(Long.toString(row.id())));
	}

	private static long cursor(CursorRequest page, long initial) {
		if (page.cursor() == null) return initial;
		List<String> parts = CursorCodec.decode(page.cursor());
		if (parts.size() != 1 || !parts.getFirst().matches("[0-9]{1,18}")) throw new BadRequestException("Invalid inventory cursor");
		return Long.parseLong(parts.getFirst());
	}

	private Inventory editable(WorkspaceContext ctx, long id, int version) {
		Inventory inventory = locked(ctx, id, version);
		if (inventory.status() == Status.CONFIRMED) throw new ConflictException("This inventory is already confirmed");
		return inventory;
	}

	private Inventory locked(WorkspaceContext ctx, long id, int version) {
		Inventory inventory = this.repository.findByIdForUpdate(ctx.workspaceId(), id)
			.orElseThrow(() -> NotFoundException.of("Inventory", id));
		if (inventory.version() != version) throw ConflictException.versionConflict("Inventory", id);
		return inventory;
	}

	private Room room(Inventory inventory, long place) {
		return this.repository.rooms(inventory.workspaceId(), inventory.id()).stream().filter(row -> row.placeId() == place)
			.findFirst().orElseThrow(() -> new BadRequestException("The place is outside this inventory"));
	}

	private static void checkEntered(Room room, long person) {
		if (room.enteredBy() == null || room.enteredBy() != person) throw new ConflictException("Confirm the actual room before counting");
	}

	private static void requireManager(Inventory inventory, long person) {
		if (inventory.managerId() != person) throw new ConflictException("The assigned manager must review this inventory");
	}

	private View view(Inventory inventory) {
		long ws = inventory.workspaceId();
		long id = inventory.id();
		return new View(inventory, this.repository.rooms(ws, id), this.repository.expected(ws, id),
				this.observations.list(ws, id), this.decisions.list(ws, id));
	}

}
