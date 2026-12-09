package com.home_platform.registry.capacity;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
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
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;

/** Sức chứa và chỗ trống (spec Đợt 6, L3 và L4). Chỉ đọc. */
@Service
public class CapacityService {

	private final CapacityRepository repository;

	private final PlaceService places;

	private final PlaceTypeService placeTypes;

	private final BusinessDate businessDate;

	CapacityService(CapacityRepository repository, PlaceService places, PlaceTypeService placeTypes,
			BusinessDate businessDate) {
		this.repository = repository;
		this.places = places;
		this.placeTypes = placeTypes;
		this.businessDate = businessDate;
	}

	/** Mã 409: địa điểm có sức chứa 0, không dùng để xếp người (spec Đợt 13, H7). */
	public static final String PLACE_NOT_FOR_STAYS = "PLACE_NOT_FOR_STAYS";

	/** Mã 409: thêm một người thì vượt sức chứa ở ít nhất một ngày, chưa có lý do (spec Đợt 13, H7). */
	public static final String OVER_CAPACITY = "OVER_CAPACITY";

	/**
	 * Địa điểm còn chỗ hôm nay, theo tên, kèm số người đang ở, tên loại và tổ tiên. Mỗi trang chạy
	 * một câu lọc và một câu đếm, không đếm từng dòng.
	 * @throws com.home_platform.common.web.NotFoundException nếu {@code rootId} không có hoặc đã xoá
	 */
	public CursorPage<VacancyResponse> vacancies(long workspaceId, Long placeTypeId, Long rootId,
			CursorRequest request) {
		return rows(workspaceId, this.places.vacancies(workspaceId, placeTypeId, rootId, request));
	}

	/**
	 * Bảng địa điểm theo bộ lọc (spec Đợt 11, S3), cùng dạng dòng với chỗ trống; tham số như
	 * {@link PlaceService#list}.
	 */
	public CursorPage<VacancyResponse> list(long workspaceId, String q, Long typeId, PlaceStatus status, Long rootId,
			boolean hasRoom, List<String> attr, CursorRequest request) {
		return rows(workspaceId, this.places.list(workspaceId, q, typeId, status, rootId, hasRoom, attr, request));
	}

	/** Kèm số người đang ở, tên loại và tổ tiên; mỗi trang một câu đếm và một câu tên, không đếm từng dòng. */
	private CursorPage<VacancyResponse> rows(long workspaceId, CursorPage<Place> page) {
		Map<Long, Integer> living = this.places.peopleLiving(workspaceId,
				page.items().stream().map(Place::id).toList());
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
			List<PlaceRef> ancestors = ancestorIds(place).stream()
				.map(id -> new PlaceRef(id, names.get(id)))
				.toList();
			Integer free = (place.capacity() != null) ? place.capacity() - occupants : null;
			return new VacancyResponse(place.id(), place.code(), place.name(), place.placeTypeId(),
					typeNames.get(place.placeTypeId()), place.status(), ancestors, place.capacity(), occupants, free);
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
		return check(this.places.get(workspaceId, placeId), from, to, excludeId);
	}

	private CapacityCheckResponse check(Place place, LocalDate from, LocalDate to, Long excludeId) {
		List<Stay> stays = this.repository.stays(place.workspaceId(), place.id(), from, to, excludeId,
				this.businessDate.today());
		Peak peak = peak(stays, from, to);
		List<DateRange> full = (place.capacity() != null) ? fullRanges(stays, from, to, place.capacity()) : List.of();
		return new CapacityCheckResponse(place.capacity(), peak.count(), peak.date(), full);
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
		Place place = this.places.get(workspaceId, placeId);
		if (place.capacity() != null && place.capacity() == 0) {
			ConflictException ex = new ConflictException("Place " + placeId + " does not take stays");
			ex.getBody().setProperty(ConflictException.CODE_PROPERTY, PLACE_NOT_FOR_STAYS);
			throw ex;
		}
		CapacityCheckResponse result = check(place, from, to, excludeId);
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
