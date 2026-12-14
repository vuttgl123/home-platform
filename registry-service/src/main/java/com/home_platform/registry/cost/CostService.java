package com.home_platform.registry.cost;

import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
import java.util.stream.IntStream;
import java.util.stream.Stream;

import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.CursorRequest;
import com.home_platform.registry.cost.CostReconciliation.ReconciliationRow;
import com.home_platform.registry.cost.CostReconciliation.ReconciliationTotals;
import com.home_platform.registry.cost.CostRepository.SpendingDays;
import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.itemcategory.ItemCategoryService;
import com.home_platform.registry.place.Place;
import com.home_platform.registry.place.PlaceRef;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.support.BusinessDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Tiền đã chi cho đồ đạc, cộng theo thời gian, theo địa điểm, theo món (spec Đợt 12). Chỉ đọc. Mỗi hàm đọc trong
 * một transaction nên các con số của một trang khớp nhau.
 */
@Service
@Transactional(readOnly = true)
public class CostService {

	/** Số món của {@link #items}. */
	static final int TOP_ITEMS = 100;

	/** Kỳ dài nhất khi xem theo tháng. */
	static final int MAX_MONTHS = 120;

	/** Số cột nhiều nhất khi xem theo năm: gõ nhầm năm mua 0026 không kéo ra hai nghìn cột. */
	static final int MAX_YEARS = 50;
	private static final int EXPORT_BATCH = 500;

	private final CostRepository repository;
	private final CostReconciliationRepository reconciliation;

	private final PlaceService places;

	private final ItemCategoryService categories;

	private final ItemService items;

	private final BusinessDate businessDate;

	CostService(CostRepository repository, CostReconciliationRepository reconciliation, PlaceService places, ItemCategoryService categories, ItemService items,
			BusinessDate businessDate) {
		this.repository = repository;
		this.reconciliation = reconciliation;
		this.places = places;
		this.categories = categories;
		this.items = items;
		this.businessDate = businessDate;
	}

	/**
	 * Chi phí từng tháng hay từng năm của kỳ.
	 * @param rootId địa điểm đang xem; {@code null} là cả không gian
	 * @param categoryId nhóm đồ; {@code null} là mọi nhóm
	 * @throws BadRequestException nếu xem theo tháng mà thiếu một đầu, hoặc kỳ quá dài
	 * @throws com.home_platform.common.web.NotFoundException nếu địa điểm hay nhóm không có
	 */
	public CostTimelineResponse timeline(long workspaceId, CostUnit unit, CostPeriod period, Long rootId,
			Long categoryId) {
		CostFilter filter = filter(workspaceId, period, rootId, categoryId);
		List<String> periods = switch (unit) {
			case MONTH -> months(period);
			case YEAR -> years(workspaceId, filter);
		};
		Map<String, CostAmounts> found = this.repository.byPeriod(workspaceId, filter, unit);
		return new CostTimelineResponse(
				periods.stream().map(name -> CostBucket.of(name, found.getOrDefault(name, CostAmounts.ZERO))).toList(),
				this.repository.totals(workspaceId, filter), this.repository.undated(workspaceId, filter));
	}

	/** Tháng này và 11 tháng trước của cả không gian, cho Tổng quan (C10). */
	public CostTimelineResponse lastTwelveMonths(long workspaceId) {
		return timeline(workspaceId, CostUnit.MONTH, CostPeriod.lastTwelveMonths(this.businessDate.today()), null, null);
	}

	/**
	 * Chi phí của các địa điểm ngay bên trong {@code rootId} (trống: các địa điểm cấp cao nhất). Một món tính cho nơi
	 * đang đặt nó, kể cả các khoản chi từ trước khi chuyển tới (C7).
	 * @throws com.home_platform.common.web.NotFoundException nếu địa điểm hay nhóm không có
	 */
	public CostPlacesResponse places(long workspaceId, CostPeriod period, Long rootId, Long categoryId) {
		CostFilter filter = filter(workspaceId, period, rootId, categoryId);
		CostAmounts here = null;
		Map<Long, CostAmounts> children = new HashMap<>();
		for (Map.Entry<String, CostAmounts> entry : this.repository.byChildPlace(workspaceId, filter).entrySet()) {
			if (entry.getValue().total() == 0) {
				continue;
			}
			if (entry.getKey().isEmpty()) {
				here = entry.getValue();
			}
			else {
				children.put(Long.valueOf(entry.getKey()), entry.getValue());
			}
		}
		List<CostPlaceRow> rows = this.repository.placeRows(workspaceId, children.keySet(), children)
			.stream()
			.sorted(Comparator.comparingLong(CostPlaceRow::total)
				.reversed()
				.thenComparing(CostPlaceRow::name)
				.thenComparingLong(CostPlaceRow::placeId))
			.toList();
		return new CostPlacesResponse(path(workspaceId, rootId), here, rows);
	}

	/**
	 * Các món chi nhiều nhất của kỳ.
	 * @throws com.home_platform.common.web.NotFoundException nếu địa điểm hay nhóm không có
	 */
	public CostItemsResponse items(long workspaceId, CostPeriod period, Long rootId, Long categoryId) {
		List<CostItemRow> rows = this.repository.topItems(workspaceId, filter(workspaceId, period, rootId, categoryId),
				TOP_ITEMS + 1);
		return new CostItemsResponse(rows.stream().limit(TOP_ITEMS).toList(), rows.size() > TOP_ITEMS);
	}

	/**
	 * Tổng mọi lúc của một món (C6).
	 * @throws com.home_platform.common.web.NotFoundException nếu món không có hoặc đã xoá
	 */
	public CostAmounts ofItem(long workspaceId, long itemId) {
		this.items.get(workspaceId, itemId);
		return this.repository.ofItem(workspaceId, itemId);
	}

	CostReconciliation reconciliation(long workspaceId, CostPeriod period, Long rootId, Long categoryId, CursorRequest page) {
		return this.reconciliation.report(workspaceId, filter(workspaceId, period, rootId, categoryId), page, this.businessDate.zone());
	}

	public void requireReconciliationScope(long workspaceId, CostPeriod period, Long rootId, Long categoryId) {
		filter(workspaceId, period, rootId, categoryId);
	}

	/** Cùng kỳ, bộ lọc, thứ tự và quy tắc hạch toán như màn hình đối soát. */
	public ReconciliationTotals exportReconciliation(long workspaceId, CostPeriod period, Long rootId, Long categoryId,
			Consumer<ReconciliationRow> write) {
		CostFilter scope = filter(workspaceId, period, rootId, categoryId);
		var zone = this.businessDate.zone();
		String cursor = null;
		do {
			var page = this.reconciliation.page(workspaceId, scope, new CursorRequest(cursor, EXPORT_BATCH), zone);
			page.items().forEach(write);
			cursor = page.nextCursor();
		}
		while (cursor != null);
		return this.reconciliation.totals(workspaceId, scope, zone);
	}

	private CostFilter filter(long workspaceId, CostPeriod period, Long rootId, Long categoryId) {
		if (categoryId != null) {
			this.categories.get(workspaceId, categoryId);
		}
		String rootPath = (rootId != null) ? this.places.get(workspaceId, rootId).path() : CostFilter.EVERYWHERE;
		return new CostFilter(period, rootPath, categoryId);
	}

	private List<PlaceRef> path(long workspaceId, Long rootId) {
		if (rootId == null) {
			return List.of();
		}
		Place root = this.places.get(workspaceId, rootId);
		Map<Long, String> names = this.places.names(workspaceId, root.pathIds());
		return root.pathIds().stream().map(id -> new PlaceRef(id, names.get(id))).toList();
	}

	private static List<String> months(CostPeriod period) {
		if (period.from() == null || period.to() == null) {
			throw new BadRequestException("from and to are required when unit is MONTH");
		}
		long count = period.from().until(period.to(), ChronoUnit.MONTHS) + 1;
		if (count > MAX_MONTHS) {
			throw new BadRequestException("from and to must span at most " + MAX_MONTHS + " months");
		}
		return Stream.iterate(period.from(), month -> month.plusMonths(1)).limit(count).map(YearMonth::toString).toList();
	}

	/**
	 * Các năm của kỳ. Đầu không chặn thì lấy năm của khoản chi đầu tiên; cuối không chặn thì tới năm nay, hay năm của
	 * khoản chi cuối cùng nếu nó còn muộn hơn (ngày đặt có thể ở tương lai).
	 */
	private List<String> years(long workspaceId, CostFilter filter) {
		CostPeriod period = filter.period();
		int thisYear = this.businessDate.today().getYear();
		SpendingDays days = this.repository.spendingDays(workspaceId, filter).orElse(null);
		int last = (period.to() != null) ? period.to().getYear()
				: Math.max(thisYear, (days != null) ? days.last().getYear() : thisYear);
		int first;
		if (period.from() != null) {
			first = period.from().getYear();
			if (last - first + 1 > MAX_YEARS) {
				throw new BadRequestException("from and to must span at most " + MAX_YEARS + " years");
			}
		}
		else {
			first = Math.max((days != null) ? days.first().getYear() : last, last - MAX_YEARS + 1);
		}
		return IntStream.rangeClosed(Math.min(first, last), last).mapToObj("%04d"::formatted).toList();
	}

}
