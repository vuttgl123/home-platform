package com.home_platform.registry.prep;

import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Stream;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Điều kiện "Cần chuẩn bị" của địa điểm (spec Đợt 13, H10). Còn điều kiện mở thì không nhận chỗ được;
 * hết điều kiện mở là địa điểm sẵn sàng.
 */
@Service
public class PlacePrepService {

	private final PlacePrepRepository repository;

	private final PlaceService places;

	private final PersonService people;

	private final BusinessDate businessDate;

	private final Clock clock;

	PlacePrepService(PlacePrepRepository repository, PlaceService places, PersonService people,
			BusinessDate businessDate, Clock clock) {
		this.repository = repository;
		this.places = places;
		this.people = people;
		this.businessDate = businessDate;
		this.clock = clock;
	}

	/** Địa điểm còn điều kiện chưa xong. */
	@Transactional(readOnly = true)
	public boolean hasOpen(long workspaceId, long placeId) {
		return this.repository.hasOpen(workspaceId, placeId);
	}

	/** Trong {@code placeIds}, những địa điểm còn cần chuẩn bị. */
	@Transactional(readOnly = true)
	public Set<Long> openAmong(long workspaceId, Collection<Long> placeIds) {
		return this.repository.openAmong(workspaceId, placeIds);
	}

	@Transactional(readOnly = true)
	public List<PlacePrepResponse> openConditions(long workspaceId, Collection<Long> placeIds) {
		return responses(workspaceId, this.repository.openConditions(workspaceId, placeIds));
	}

	/** Điều kiện của địa điểm; {@code all} là kể cả điều kiện đã xong. */
	@Transactional(readOnly = true)
	public List<PlacePrepResponse> list(long workspaceId, long placeId, boolean all) {
		this.places.get(workspaceId, placeId);
		return responses(workspaceId, this.repository.ofPlace(workspaceId, placeId, all));
	}

	/** Thêm một điều kiện cho địa điểm. */
	@Transactional
	public PlacePrepResponse create(WorkspaceContext ctx, long placeId, PlacePrepRequest request) {
		long workspaceId = ctx.workspaceId();
		this.places.getForShare(workspaceId, placeId);
		requirePerson(workspaceId, request.assigneeId());
		PlacePrep saved = this.repository.insert(ctx,
				PlacePrep.open(placeId, request.reason(), request.dueOn(), request.assigneeId()));
		return responses(workspaceId, List.of(saved)).getFirst();
	}

	/**
	 * Xác nhận đã xong một điều kiện.
	 * @throws ConflictException nếu điều kiện đã xong, hoặc {@code version} đã khác
	 * @throws BadRequestException nếu ngày xong sau hôm nay
	 */
	@Transactional
	public PlacePrepResponse clear(WorkspaceContext ctx, long id, PlacePrepClearRequest request) {
		long workspaceId = ctx.workspaceId();
		PlacePrep current = this.repository.findByIdForUpdate(workspaceId, id)
			.orElseThrow(() -> NotFoundException.of("Place prep", id));
		if (current.clearedOn() != null) {
			throw new ConflictException("Place prep " + id + " is already cleared");
		}
		if (request.clearedOn().isAfter(this.businessDate.today())) {
			throw new BadRequestException("clearedOn must not be after today");
		}
		requirePerson(workspaceId, request.clearedById());
		PlacePrep saved = this.repository.update(ctx, current.withVersion(request.version())
			.withClearedOn(request.clearedOn())
			.withClearNote(request.note())
			.withClearedById(request.clearedById())
			.withClearedAt(Instant.now(this.clock).truncatedTo(ChronoUnit.MILLIS)));
		return responses(workspaceId, List.of(saved)).getFirst();
	}

	/** Mở lại một điều kiện đã xác nhận nhầm để chặn nhận chỗ cho tới khi phòng thực sự sẵn sàng. */
	@Transactional
	public void reopen(WorkspaceContext ctx, long id) {
		PlacePrep row = this.repository.findByIdForUpdate(ctx.workspaceId(), id)
			.orElseThrow(() -> NotFoundException.of("Place prep", id));
		if (row.clearedOn() != null) {
			this.repository.update(ctx, row.withClearedOn(null).withClearNote(null).withClearedById(null).withClearedAt(null));
		}
	}

	private void requirePerson(long workspaceId, Long personId) {
		if (personId != null) {
			this.people.get(workspaceId, personId);
		}
	}

	private List<PlacePrepResponse> responses(long workspaceId, List<PlacePrep> rows) {
		Map<Long, String> names = this.people.names(workspaceId, rows.stream()
			.flatMap(row -> Stream.of(row.assigneeId(), row.clearedById()))
			.filter(Objects::nonNull)
			.distinct()
			.toList());
		return rows.stream()
			.map(row -> new PlacePrepResponse(row.id(), row.placeId(), row.reason(), row.dueOn(), row.assigneeId(),
					(row.assigneeId() != null) ? names.get(row.assigneeId()) : null, row.clearedOn(), row.clearNote(),
					row.clearedById(), (row.clearedById() != null) ? names.get(row.clearedById()) : null,
					row.clearedAt(), row.createdAt(), row.updatedAt(), row.version()))
			.toList();
	}

}
