package com.home_platform.registry.capacity;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.CursorPage;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.registry.place.Place;
import com.home_platform.registry.place.PlaceRef;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.place.PlaceStatus;
import com.home_platform.registry.placetype.PlaceType;
import com.home_platform.registry.placetype.PlaceTypeService;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.roomops.RoomOperations.SuspensionNotice;
import com.home_platform.registry.roomops.RoomSuspensionService;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;

/** Sức chứa và chỗ trống (spec Đợt 6, L3 và L4). Chỉ đọc. */
@Service
public class CapacityService {

	private final CapacityRepository repository;

	private final PlaceService places;

	private final PlaceTypeService placeTypes;

	private final BusinessDate businessDate;

	private final PlacePrepService preps;
	private final RoomSuspensionService suspensions;

	CapacityService(CapacityRepository repository, PlaceService places, PlaceTypeService placeTypes,
			BusinessDate businessDate, PlacePrepService preps, RoomSuspensionService suspensions) {
		this.repository = repository;
		this.places = places;
		this.placeTypes = placeTypes;
		this.businessDate = businessDate;
		this.preps = preps;
		this.suspensions = suspensions;
	}

	/** Mã 409: địa điểm có sức chứa 0, không dùng để xếp người (spec Đợt 13, H7). */
	public static final String PLACE_NOT_FOR_STAYS = "PLACE_NOT_FOR_STAYS";

	/** Mã 409: thêm một người thì vượt sức chứa ở ít nhất một ngày, chưa có lý do (spec Đợt 13, H7). */
	public static final String OVER_CAPACITY = "OVER_CAPACITY";

	/**
	 * Địa điểm còn xếp được thêm một người suốt khoảng {@code from} tới {@code to} (spec Đợt 13, H14): có
	 * sức chứa mà đỉnh giữ chỗ trong khoảng còn thấp hơn, hoặc là chỗ cuối cây chưa đặt sức chứa mà không ai
	 * giữ chỗ trong khoảng. Lọc trong bộ nhớ trên từng khúc ứng viên (sắp theo tên trong SQL), nên con trỏ
	 * vẫn là {@code [tên, id]} như mọi danh sách theo tên.
	 * @param from trống là hôm nay
	 * @param to trống là {@code from}
	 * @throws BadRequestException nếu {@code to} trước {@code from} hoặc khoảng dài quá {@value #MAX_RANGE_DAYS} ngày
	 */
	public CursorPage<VacancyResponse> vacancies(long workspaceId, Long placeTypeId, Long rootId, LocalDate from,
			LocalDate to, CursorRequest request) {
		LocalDate today = this.businessDate.today();
		LocalDate first = (from != null) ? from : today;
		LocalDate last = (to != null) ? to : first;
		if (last.isBefore(first)) {
			throw new BadRequestException("to must not be before from");
		}
		if (ChronoUnit.DAYS.between(first, last) >= MAX_RANGE_DAYS) {
			throw new BadRequestException("The range must not be longer than " + MAX_RANGE_DAYS + " days");
		}
		List<Place> matched = new ArrayList<>();
		String cursor = request.cursor();
		int chunk = Math.max(CANDIDATE_CHUNK, request.limit() + 1);
		while (true) {
			CursorPage<Place> candidates = this.places.vacancyCandidates(workspaceId, placeTypeId, rootId,
					new CursorRequest(cursor, chunk));
			Map<Long, List<Stay>> holding = this.repository.holdingStays(workspaceId,
					candidates.items().stream().map(Place::id).toList(), first, last, today);
			for (Place place : candidates.items()) {
				int peak = peak(holding.getOrDefault(place.id(), List.of()), first, last).count();
				boolean fits = (place.capacity() != null) ? peak < place.capacity() : peak == 0;
				if (fits) {
					matched.add(place);
				}
				if (matched.size() > request.limit()) {
					break;
				}
			}
			if (matched.size() > request.limit() || candidates.nextCursor() == null) {
				break;
			}
			cursor = candidates.nextCursor();
		}
		return rows(workspaceId, CursorPage.of(matched, request.limit(),
				place -> List.of(place.name(), String.valueOf(place.id()))), first, last);
	}

	/** Số ngày dài nhất của một khoảng tìm chỗ (H14). */
	static final int MAX_RANGE_DAYS = 366;

	/** Remaining slots per day using the same holding rules as the vacancy list. */
	public Map<Long, Map<LocalDate, Integer>> remainingByDay(long ws, Map<Long, Integer> capacities, LocalDate from, LocalDate to) {
		Map<Long, List<Stay>> held = this.repository.holdingStays(ws, capacities.keySet(), from, to, this.businessDate.today());
		return capacities.entrySet().stream().collect(Collectors.toMap(Map.Entry::getKey, entry ->
			from.datesUntil(to.plusDays(1)).collect(Collectors.toMap(day -> day,
				day -> entry.getValue() - peak(held.getOrDefault(entry.getKey(), List.of()), day, day).count()))));
	}

	/** Số địa điểm ứng viên đọc mỗi lần khi tìm chỗ. */
	private static final int CANDIDATE_CHUNK = 200;

	/**
	 * Bảng địa điểm theo bộ lọc (spec Đợt 11, S3), cùng dạng dòng với chỗ trống; tham số như
	 * {@link PlaceService#list}. Số chỗ còn lại tính theo giữ chỗ hôm nay.
	 */
	public CursorPage<VacancyResponse> list(long workspaceId, String q, Long typeId, PlaceStatus status, Long rootId,
			boolean hasRoom, List<String> attr, CursorRequest request) {
		LocalDate today = this.businessDate.today();
		return rows(workspaceId, this.places.list(workspaceId, q, typeId, status, rootId, hasRoom, attr, request),
				today, today);
	}

	/**
	 * Kèm số người đang ở hôm nay, đỉnh giữ chỗ trong khoảng, cần chuẩn bị, tên loại và tổ tiên; mỗi thứ một
	 * câu cho cả trang, không đếm từng dòng.
	 */
	private CursorPage<VacancyResponse> rows(long workspaceId, CursorPage<Place> page, LocalDate from, LocalDate to) {
		List<Long> ids = page.items().stream().map(Place::id).toList();
		Map<Long, Integer> living = this.places.peopleLiving(workspaceId, ids);
		Map<Long, List<Stay>> holding = this.repository.holdingStays(workspaceId, ids, from, to,
				this.businessDate.today());
		Set<Long> needsPrep = this.preps.openAmong(workspaceId, ids);
		var restrictions = this.suspensions.openByPlace(workspaceId, ids);
		Map<Long, String> typeNames = this.placeTypes.list(workspaceId)
			.stream()
			.collect(Collectors.toMap(PlaceType::id, PlaceType::name));
		List<Long> ancestorIds = page.items()
			.stream()
			.flatMap(place -> ancestorIds(place).stream())
			.distinct()
			.toList();
		Map<Long, String> names = this.places.names(workspaceId, ancestorIds);
		return page.map(place -> {
			int occupants = living.getOrDefault(place.id(), 0);
			int peak = peak(holding.getOrDefault(place.id(), List.of()), from, to).count();
			List<PlaceRef> ancestors = ancestorIds(place).stream()
				.map(id -> new PlaceRef(id, names.get(id)))
				.toList();
			Integer free = (place.capacity() != null) ? place.capacity() - peak : null;
			return new VacancyResponse(place.id(), place.code(), place.name(), place.placeTypeId(),
					typeNames.get(place.placeTypeId()), place.status(), ancestors, place.capacity(), occupants, peak,
					free, needsPrep.contains(place.id()), this.suspensions.notices(restrictions.getOrDefault(place.id(), List.of()), from, to));
		});
	}

	private static List<Long> ancestorIds(Place place) {
		List<Long> ids = place.pathIds();
		return ids.subList(0, ids.size() - 1);
	}

	/**
	 * Sức chứa, đỉnh và các khoảng đã đầy của một địa điểm trong khoảng {@code from} tới {@code to}.
	 * @param to {@code null} là không có ngày kết thúc
	 * @param excludeId dòng cư trú không tính (dòng đang sửa)
	 * @throws com.home_platform.common.web.NotFoundException nếu địa điểm không có hoặc đã xoá
	 * @throws BadRequestException nếu {@code to} trước {@code from}
	 */
	public CapacityCheckResponse check(long workspaceId, long placeId, LocalDate from, LocalDate to, Long excludeId) {
		if (to != null && to.isBefore(from)) {
			throw new BadRequestException("endDate must not be before startDate");
		}
		Place place = this.places.get(workspaceId, placeId);
		var active = this.suspensions.openByPlace(workspaceId, List.of(placeId)).getOrDefault(placeId, List.of());
		return check(place, from, to, excludeId, this.suspensions.notices(active, from, to));
	}

	private CapacityCheckResponse check(Place place, LocalDate from, LocalDate to, Long excludeId, List<SuspensionNotice> notices) {
		List<Stay> stays = this.repository.stays(place.workspaceId(), place.id(), from, to, excludeId,
				this.businessDate.today());
		Peak peak = peak(stays, from, to);
		List<DateRange> full = (place.capacity() != null) ? fullRanges(stays, from, to, place.capacity()) : List.of();
		return new CapacityCheckResponse(place.capacity(), peak.count(), peak.date(), full, notices);
	}

	/**
	 * Kiểm tra có thể thêm một người giữ chỗ từ {@code from} tới {@code to} không (spec Đợt 13, H7).
	 * Sức chứa trống thì không chặn.
	 * @param overCapacityReason lý do chấp nhận vượt sức chứa; trống là chưa chấp nhận
	 * @return kết quả kiểm tra, để ghi vào nhật ký khi đã vượt mà có lý do
	 * @throws ConflictException {@value #PLACE_NOT_FOR_STAYS} khi sức chứa là 0;
	 * {@value #OVER_CAPACITY} kèm {@code peak} và {@code fullRanges} khi vượt mà không có lý do
	 */
	public CapacityCheckResponse requireRoom(long workspaceId, long placeId, LocalDate from, LocalDate to,
			Long excludeId, String overCapacityReason) {
		Place place = this.places.getForShare(workspaceId, placeId);
		var notices = this.suspensions.requireBookable(workspaceId, placeId, from, to, false);
		if (place.capacity() != null && place.capacity() == 0) {
			ConflictException ex = new ConflictException("Place " + placeId + " does not take stays");
			ex.getBody().setProperty(ConflictException.CODE_PROPERTY, PLACE_NOT_FOR_STAYS);
			throw ex;
		}
		CapacityCheckResponse result = check(place, from, to, excludeId, notices);
		if (over(result) && (overCapacityReason == null || overCapacityReason.isBlank())) {
			ConflictException ex = new ConflictException("Place " + placeId + " is full on some days of the range");
			ex.getBody().setProperty(ConflictException.CODE_PROPERTY, OVER_CAPACITY);
			ex.getBody().setProperty("peak", result.peak());
			ex.getBody().setProperty("fullRanges", result.fullRanges());
			throw ex;
		}
		return result;
	}

	/** Thêm một người thì vượt sức chứa. */
	public static boolean over(CapacityCheckResponse result) {
		return result.capacity() != null && result.peak() + 1 > result.capacity();
	}

	/**
	 * Các khoảng ngày trong {@code [from, to]} mà số người khác nhau giữ chỗ đạt ít nhất
	 * {@code capacity}; các ngày liền nhau gộp thành một khoảng. Số người chỉ đổi vào ngày một lượt bắt
	 * đầu hay ngày sau ngày cuối của một lượt, nên chỉ cần xét các ngày đó.
	 * @param to {@code null} là không có ngày cuối; khoảng cuối khi đó có thể mở
	 */
	static List<DateRange> fullRanges(List<Stay> stays, LocalDate from, LocalDate to, int capacity) {
		TreeSet<LocalDate> points = new TreeSet<>();
		points.add(from);
		for (Stay stay : stays) {
			if (stay.start().isAfter(from) && (to == null || !stay.start().isAfter(to))) {
				points.add(stay.start());
			}
			if (stay.end() != null) {
				LocalDate after = stay.end().plusDays(1);
				if (after.isAfter(from) && (to == null || !after.isAfter(to))) {
					points.add(after);
				}
			}
		}
		List<DateRange> ranges = new ArrayList<>();
		LocalDate runStart = null;
		for (LocalDate day : points) {
			boolean full = stays.stream()
				.filter(stay -> !stay.start().isAfter(day) && (stay.end() == null || !stay.end().isBefore(day)))
				.mapToLong(Stay::personId)
				.distinct()
				.count() >= capacity;
			if (full && runStart == null) {
				runStart = day;
			}
			else if (!full && runStart != null) {
				ranges.add(new DateRange(runStart, day.minusDays(1)));
				runStart = null;
			}
		}
		if (runStart != null) {
			ranges.add(new DateRange(runStart, to));
		}
		return ranges;
	}

	/**
	 * Số người khác nhau nhiều nhất có mặt cùng một ngày trong khoảng, và ngày đầu tiên đạt số đó. Số
	 * người chỉ tăng vào ngày một lần ở bắt đầu, nên chỉ cần xét ngày {@code from} và các ngày bắt
	 * đầu nằm trong khoảng.
	 * @param to {@code null} là không có ngày kết thúc
	 */
	static Peak peak(List<Stay> stays, LocalDate from, LocalDate to) {
		TreeSet<LocalDate> days = new TreeSet<>();
		days.add(from);
		for (Stay stay : stays) {
			if (!stay.start().isBefore(from) && (to == null || !stay.start().isAfter(to))) {
				days.add(stay.start());
			}
		}
		Peak best = new Peak(0, null);
		for (LocalDate day : days) {
			long count = stays.stream()
				.filter(stay -> !stay.start().isAfter(day) && (stay.end() == null || !stay.end().isBefore(day)))
				.mapToLong(Stay::personId)
				.distinct()
				.count();
			if (count > best.count()) {
				best = new Peak((int) count, day);
			}
		}
		return best;
	}

}
