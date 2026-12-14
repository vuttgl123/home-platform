package com.home_platform.registry.shift;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.id.IdGenerator;
import com.home_platform.common.json.StorageJson;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.CursorCodec;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.inventory.InventoryRecords.PendingReview;
import com.home_platform.registry.inventory.InventoryService;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.support.Text;
import com.home_platform.registry.work.WorkService;
import com.home_platform.registry.work.WorkView;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
class ShiftHandoffService {

	private final ShiftHandoffRepository repository;
	private final IdGenerator ids;
	private final StorageJson json;
	private final WorkService work;
	private final InventoryService inventories;
	private final PersonService people;
	private final PlaceService places;

	ShiftHandoffService(ShiftHandoffRepository repository, IdGenerator ids, StorageJson json, WorkService work,
			InventoryService inventories, PersonService people, PlaceService places) {
		this.repository = repository;
		this.ids = ids;
		this.json = json;
		this.work = work;
		this.inventories = inventories;
		this.people = people;
		this.places = places;
	}

	@Transactional(readOnly = true)
	CursorPage<PacketSummary> list(WorkspaceContext ctx, LocalDate shiftOn, Long placeId, CursorRequest page) {
		var rows = this.repository.list(ctx.workspaceId(), shiftOn, placeId, beforeId(page.cursor()), page.limit() + 1);
		return CursorPage.of(rows, page.limit(), row -> List.of(Long.toString(row.id())));
	}

	@Transactional
	Preview preview(WorkspaceContext ctx, LocalDate day, Long place) {
		Snapshot rows = snapshot(ctx, day, place);
		return new Preview(fingerprint(this.json.write(new ScopedSnapshot(day, place, rows))), rows);
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	Packet close(WorkspaceContext ctx, CloseRequest request) {
		long ws = ctx.workspaceId();
		Optional<Long> existing = this.repository.findByRequest(ws, request.requestId());
		if (existing.isPresent()) return get(ws, existing.get());
		if (request.outgoingId().equals(request.incomingId())) {
			throw new BadRequestException("Choose different people to hand over and receive the shift");
		}
		String place = request.placeId() == null ? null : this.places.get(ws, request.placeId()).name();
		var outgoing = this.people.get(ws, request.outgoingId());
		var incoming = this.people.get(ws, request.incomingId());
		Snapshot snapshot = snapshot(ctx, request.shiftOn(), request.placeId());
		existing = this.repository.findByRequest(ws, request.requestId());
		if (existing.isPresent()) return get(ws, existing.get());
		if (!fingerprint(this.json.write(new ScopedSnapshot(request.shiftOn(), request.placeId(), snapshot))).equals(request.fingerprint())) {
			ConflictException error = new ConflictException("Shift records changed. Review the refreshed preview before closing.");
			error.getBody().setProperty(ConflictException.CODE_PROPERTY, "SHIFT_CHANGED");
			throw error;
		}
		long id = this.ids.nextId();
		this.repository.insert(ctx, id, request, place, outgoing.fullName(), incoming.fullName(), Text.trimToNull(request.note()), snapshot);
		return get(ws, id);
	}

	@Transactional(readOnly = true)
	Packet get(long ws, long id) {
		var entry = this.repository.find(ws, id).orElseThrow(() -> NotFoundException.of("Shift handoff", id));
		return new Packet(entry.summary(), entry.snapshot(), this.repository.notes(ws, id));
	}

	@Transactional
	Packet annotate(WorkspaceContext ctx, long id, NoteRequest request) {
		long ws = ctx.workspaceId();
		get(ws, id);
		var actor = this.people.get(ws, request.actorId());
		this.repository.addNote(ctx, id, this.ids.nextId(), actor.id(), actor.fullName(), request.note().strip());
		return get(ws, id);
	}

	private Snapshot snapshot(WorkspaceContext ctx, LocalDate day, Long place) {
		return new Snapshot(this.work.shiftSnapshot(ctx, day, place), this.inventories.shiftSnapshot(ctx.workspaceId(), day, place));
	}

	private static long beforeId(String cursor) {
		if (cursor == null) return Long.MAX_VALUE;
		List<String> parts = CursorCodec.decode(cursor);
		if (parts.size() != 1 || !parts.getFirst().matches("[0-9]{1,18}")) throw new BadRequestException("Invalid shift cursor");
		return Long.parseLong(parts.getFirst());
	}

	private static String fingerprint(String input) {
		try {
			return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(input.getBytes(StandardCharsets.UTF_8)));
		}
		catch (NoSuchAlgorithmException ex) {
			throw new IllegalStateException(ex);
		}
	}

	record CloseRequest(@NotNull LocalDate shiftOn, Long placeId, @NotNull Long outgoingId, @NotNull Long incomingId,
			@Size(max = 1000) String note, @NotBlank @Pattern(regexp = "[0-9a-f]{64}") String fingerprint,
			@NotBlank @Pattern(regexp = "[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}") String requestId) {
	}

	record NoteRequest(@NotNull Long actorId, @NotBlank @Size(max = 1000) String note) {
	}

	record Preview(String fingerprint, Snapshot snapshot) {
	}

	record Snapshot(List<WorkView> work, List<PendingReview> reviews) {
	}

	private record ScopedSnapshot(LocalDate day, Long placeId, Snapshot snapshot) {
	}

	record PacketSummary(long id, LocalDate shiftOn, Long placeId, String placeName, String outgoingName,
			String incomingName, String note, Instant createdAt) {
	}

	record Packet(PacketSummary summary, Snapshot snapshot, List<Note> notes) {
	}

	record Note(long id, String actorName, String note, Instant createdAt) {
	}
}
