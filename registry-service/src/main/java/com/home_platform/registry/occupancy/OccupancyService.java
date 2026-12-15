package com.home_platform.registry.occupancy;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.person.PersonService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.roomops.RoomOperations.SuspensionNotice;
import com.home_platform.registry.roomops.RoomSuspensionService;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Cư trú: ai ở đâu, từ khi nào tới khi nào. Không có version riêng trong bảng version; lịch
 * sử của cư trú là chính các dòng. Một người không có hai dòng chưa xoá ở cùng một địa điểm
 * với khoảng thời gian giao nhau; ở nhiều nơi cùng lúc thì được.
 */
@Service
public class OccupancyService {

	/** Mã 409: đổi ngày của lượt có quản lý bằng form sửa cũ (spec Đợt 13, H8). */
	public static final String MANAGED_STAY = "MANAGED_STAY";

	private final OccupancyRepository repository;

	private final PlaceService places;

	private final PersonService people;

	private final BusinessDate businessDate;
	private final RoomSuspensionService suspensions;

	OccupancyService(OccupancyRepository repository, PlaceService places, PersonService people,
			BusinessDate businessDate, RoomSuspensionService suspensions) {
		this.repository = repository;
		this.places = places;
		this.people = people;
		this.businessDate = businessDate;
		this.suspensions = suspensions;
	}

	public Occupancy get(long workspaceId, long id) {
		return this.repository.getById(workspaceId, id);
	}

	public OccupancyView view(long workspaceId, long id) {
		return views(workspaceId, List.of(get(workspaceId, id))).get(0);
	}

	/** @throws com.home_platform.common.web.NotFoundException nếu địa điểm không có hoặc đã xoá */
	public CursorPage<OccupancyView> atPlace(long workspaceId, long placeId, OccupancyStatus status,
			CursorRequest page) {
		this.places.get(workspaceId, placeId);
		return withViews(workspaceId,
				this.repository.atPlace(workspaceId, placeId, status, this.businessDate.today(), page));
	}

	/** Người đang ở tại địa điểm gốc hoặc bất kỳ hậu duệ chưa xoá nào, ví dụ cả một toà nhà. */
	public CursorPage<OccupancyView> currentInSubtree(long workspaceId, long rootPlaceId, CursorRequest page) {
		String rootPath = this.places.get(workspaceId, rootPlaceId).path();
		return withViews(workspaceId,
				this.repository.currentInSubtree(workspaceId, rootPath, this.businessDate.today(), page));
	}

	/** Mọi nơi một người đã và đang ở, mới nhất trước. */
	public CursorPage<OccupancyView> ofPerson(long workspaceId, long personId, CursorRequest page) {
		this.people.get(workspaceId, personId);
		return withViews(workspaceId, this.repository.ofPerson(workspaceId, personId, page));
	}

	public List<OccupancyView> currentOfPerson(long workspaceId, long personId) {
		return views(workspaceId,
				this.repository.currentOfPerson(workspaceId, personId, this.businessDate.today()));
	}

	/** Các lần ở mới nhất cho dòng thời gian; {@code truncated} là còn lần ở cũ hơn chưa trả về. */
	public record Timeline(List<OccupancyView> rows, boolean truncated) {
	}

	/** Số lần ở nhiều nhất một dòng thời gian trả về. */
	static final int TIMELINE_LIMIT = 200;

	/** @throws com.home_platform.common.web.NotFoundException nếu địa điểm không có hoặc đã xoá */
	public Timeline timelineAtPlace(long workspaceId, long placeId) {
		this.places.get(workspaceId, placeId);
		return timelineAtPlace(workspaceId, placeId, TIMELINE_LIMIT);
	}

	Timeline timelineAtPlace(long workspaceId, long placeId, int limit) {
		return timeline(workspaceId, this.repository.latestAtPlace(workspaceId, placeId, limit + 1), limit);
	}

	/** @throws com.home_platform.common.web.NotFoundException nếu người không có hoặc đã xoá */
	public Timeline timelineOfPerson(long workspaceId, long personId) {
		this.people.get(workspaceId, personId);
		return timeline(workspaceId, this.repository.latestOfPerson(workspaceId, personId, TIMELINE_LIMIT + 1),
				TIMELINE_LIMIT);
	}

	/** {@code rows} lấy dư một dòng: có dòng thứ {@code limit + 1} là còn lần ở cũ hơn. */
	private Timeline timeline(long workspaceId, List<Occupancy> rows, int limit) {
		boolean truncated = rows.size() > limit;
		return new Timeline(views(workspaceId, truncated ? rows.subList(0, limit) : rows), truncated);
	}

	private CursorPage<OccupancyView> withViews(long workspaceId, CursorPage<Occupancy> page) {
		return new CursorPage<>(views(workspaceId, page.items()), page.nextCursor());
	}

	/**
	 * Gắn tên địa điểm, tên người, trạng thái, cảnh báo hôm nay và lượt sau vào từng dòng; mọi thứ lấy
	 * theo lô.
	 */
	List<OccupancyView> views(long workspaceId, List<Occupancy> rows) {
		Map<Long, String> placeNames = this.places.names(workspaceId,
				rows.stream().map(Occupancy::placeId).distinct().toList());
		Map<Long, String> personNames = this.people.names(workspaceId,
				rows.stream().map(Occupancy::personId).distinct().toList());
		List<Long> ids = rows.stream().map(Occupancy::id).toList();
		Map<Long, Long> next = this.repository.nextIds(workspaceId, ids);
		Set<Long> draftCheckOut = this.repository.withDraftCheckOut(workspaceId,
				rows.stream().filter(row -> row.stage() == OccupancyStage.ACTIVE).map(Occupancy::id).toList());
		LocalDate today = this.businessDate.today();
		return rows.stream()
			.map(row -> new OccupancyView(row, placeNames.get(row.placeId()), personNames.get(row.personId()),
					OccupancyStatus.of(row, today), warnings(row, draftCheckOut.contains(row.id()), today),
					next.get(row.id())))
			.toList();
	}

	/** Cảnh báo của một lượt hôm nay (spec Đợt 13, H6). */
	static List<StayWarning> warnings(Occupancy row, boolean draftCheckOut, LocalDate today) {
		List<StayWarning> warnings = new ArrayList<>();
		if (row.stage() == OccupancyStage.PLANNED) {
			if (row.startDate().isBefore(today)) {
				warnings.add(StayWarning.OVERDUE_ARRIVAL);
			}
			if (row.endDate() != null && row.endDate().isBefore(today)) {
				warnings.add(StayWarning.ARRIVAL_LAPSED);
			}
		}
		if (row.stage() == OccupancyStage.ACTIVE) {
			if (row.endDate() != null && row.endDate().isBefore(today)) {
				warnings.add(StayWarning.OVERDUE_RETURN);
			}
			if (row.returnReportedAt() != null || draftCheckOut) {
				warnings.add(StayWarning.RETURN_PENDING);
			}
		}
		if ((row.stage() == OccupancyStage.PLANNED || row.stage() == OccupancyStage.ACTIVE)
				&& row.reviewOn() != null && !row.reviewOn().isAfter(today)) {
			warnings.add(StayWarning.REVIEW_DUE);
		}
		return warnings;
	}

	/** @throws com.home_platform.common.web.NotFoundException nếu địa điểm hoặc người không có hay đã xoá */
	@Transactional
	public Occupancy create(WorkspaceContext ctx, OccupancyCreateRequest request) {
		requireNotNewOwner(request.relation(), null);
		this.places.getForShare(ctx.workspaceId(), request.placeId());
		this.people.getForUpdate(ctx.workspaceId(), request.personId());
		requireValidRange(ctx.workspaceId(), request.personId(), request.placeId(), request.startDate(),
				request.endDate(), 0);
		var notices = futureRestrictions(ctx.workspaceId(), request.placeId(), request.startDate(), request.endDate());
		Occupancy saved = this.repository.insert(ctx, Occupancy.recorded(request.placeId(), request.personId(),
				request.relation(), request.startDate(), request.endDate(), request.note()));
		this.suspensions.rememberConditionalStay(ctx.workspaceId(), saved.id(), saved.startDate(), saved.endDate(), notices);
		return saved;
	}

	/**
	 * Sửa một dòng nhập nhầm. Địa điểm và người của dòng phải chưa bị xoá: nếu không, sửa ngày có
	 * thể biến một dòng đã rời thành "đang ở" tại một địa điểm (hoặc cho một người) đã xoá.
	 * @throws ConflictException nếu địa điểm hoặc người đã bị xoá, hoặc khoảng thời gian mới giao dòng khác
	 */
	@Transactional
	public Occupancy update(WorkspaceContext ctx, long id, OccupancyUpdateRequest request) {
		long workspaceId = ctx.workspaceId();
		Occupancy current = this.repository.findByIdForUpdate(workspaceId, id)
			.orElseThrow(() -> NotFoundException.of("Occupancy", id));
		requireNotNewOwner(request.relation(), current.relation());
		if (this.places.findForShare(workspaceId, current.placeId()).isEmpty()) {
			throw new ConflictException("Restore place " + current.placeId() + " first");
		}
		if (this.people.findForUpdate(workspaceId, current.personId()).isEmpty()) {
			throw new ConflictException("Restore person " + current.personId() + " first");
		}
		if (current.stage().managed()) {
			if (!request.startDate().equals(current.startDate())
					|| !Objects.equals(request.endDate(), current.endDate())) {
				ConflictException ex = new ConflictException(
						"Occupancy " + id + " is a managed stay; change its dates with reschedule, extend or correct");
				ex.getBody().setProperty(ConflictException.CODE_PROPERTY, MANAGED_STAY);
				throw ex;
			}
			return this.repository.update(ctx,
					current.withVersion(request.version()).withRelation(request.relation()).withNote(request.note()));
		}
		requireValidRange(ctx.workspaceId(), current.personId(), current.placeId(), request.startDate(),
				request.endDate(), id);
		boolean changedDates = !request.startDate().equals(current.startDate()) || !Objects.equals(request.endDate(), current.endDate());
		var notices = changedDates ? futureRestrictions(workspaceId, current.placeId(), request.startDate(), request.endDate())
			: List.<SuspensionNotice>of();
		Occupancy saved = this.repository.update(ctx, current.withVersion(request.version())
			.withRelation(request.relation())
			.withStartDate(request.startDate())
			.withEndDate(request.endDate())
			.withNote(request.note()));
		this.suspensions.rememberConditionalStay(workspaceId, id, saved.startDate(), saved.endDate(), notices);
		return saved;
	}

	private List<SuspensionNotice> futureRestrictions(long ws, long place, LocalDate start, LocalDate end) {
		return start.isAfter(this.businessDate.today()) ? this.suspensions.requireBookable(ws, place, start, end, false) : List.of();
	}

	/**
	 * Chuyển đi: đặt ngày cuối cùng còn ở. Cách kết thúc cư trú bình thường; dòng không bị xoá.
	 * @throws ConflictException nếu dòng đã có ngày kết thúc
	 */
	@Transactional
	public Occupancy end(WorkspaceContext ctx, long id, OccupancyEndRequest request) {
		Occupancy current = get(ctx.workspaceId(), id);
		if (current.stage().managed()) {
			throw new ConflictException("Occupancy " + id + " is a managed stay; check it out instead");
		}
		if (current.endDate() != null) {
			throw new ConflictException("Occupancy " + id + " has already ended");
		}
		LocalDate endDate = (request.endDate() != null) ? request.endDate() : this.businessDate.today();
		requireOrdered(current.startDate(), endDate);
		return this.repository.update(ctx, current.withVersion(request.version()).withEndDate(endDate));
	}

	/**
	 * Xoá mềm; chỉ dành cho dòng nhập nhầm. Người chuyển đi thì dùng {@link #end}.
	 * @throws ConflictException nếu lượt đã có biên bản xác nhận (dùng đính chính)
	 */
	@Transactional
	public void delete(WorkspaceContext ctx, long id, int version) {
		get(ctx.workspaceId(), id);
		if (this.repository.hasConfirmedHandover(ctx.workspaceId(), id)) {
			throw new ConflictException("Occupancy " + id + " has a confirmed handover; correct it instead");
		}
		this.repository.softDelete(ctx, id, version);
	}

	void requireValidRange(long workspaceId, long personId, long placeId, LocalDate start, LocalDate end,
			long selfId) {
		requireOrdered(start, end);
		if (this.repository.overlaps(workspaceId, personId, placeId, start, end, selfId, this.businessDate.today())) {
			throw new ConflictException("Person " + personId + " already has an overlapping occupancy at this place");
		}
	}

	/**
	 * Chủ được ghi ở bảng sở hữu, không còn là một quan hệ cư trú. Dòng đang là OWNER (có từ trước)
	 * vẫn sửa được và giữ quan hệ đó; không dòng nào mới trở thành OWNER.
	 * @param existing quan hệ hiện tại của dòng đang sửa; {@code null} khi tạo
	 */
	static void requireNotNewOwner(Relation requested, Relation existing) {
		if (requested == Relation.OWNER && existing != Relation.OWNER) {
			throw new BadRequestException("relation OWNER is no longer accepted; record an ownership instead");
		}
	}

	static void requireOrdered(LocalDate start, LocalDate end) {
		if (end != null && end.isBefore(start)) {
			throw new BadRequestException("endDate must not be before startDate");
		}
	}

}
