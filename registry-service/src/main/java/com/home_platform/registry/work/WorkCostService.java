package com.home_platform.registry.work;

import java.time.LocalDate;
import java.util.Objects;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.item.ItemService;
import com.home_platform.registry.maintenance.MaintenanceService;
import com.home_platform.registry.support.BusinessDate;
import com.home_platform.registry.support.Text;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
class WorkCostService {

	private final WorkCostRepository costs;
	private final WorkService work;
	private final MaintenanceService maintenance;
	private final ItemService items;
	private final BusinessDate dates;
	private final RepairWarrantyRepository warranties;

	WorkCostService(WorkCostRepository costs, WorkService work, MaintenanceService maintenance, ItemService items, BusinessDate dates,
			RepairWarrantyRepository warranties) {
		this.costs = costs;
		this.work = work;
		this.maintenance = maintenance;
		this.items = items;
		this.dates = dates;
		this.warranties = warranties;
	}

	@Transactional(readOnly = true)
	Cost get(long ws, long id) {
		WorkView row = this.work.costSubject(ws, id);
		return this.costs.find(ws, id).orElseGet(() -> new Cost(0, row.placeId(), null, null, null, null, null, null, null));
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	Cost save(WorkspaceContext ctx, long id, CostInput input) {
		long ws = ctx.workspaceId();
		WorkView work = this.work.lockCostSubject(ws, id);
		Cost existing = this.costs.find(ws, id).orElse(null);
		if (input.actual() != null || input.maintenanceId() != null) {
			this.warranties.forHandlingWork(ws, id, false).ifPresent(incident -> {
				if (incident.sourceWorkId() != id && !Objects.equals(incident.spendWorkId(), id)) {
					throw new ConflictException("Chọn phương án có chi phí trên hồ sơ bảo hành để ghi khoản chi phát sinh.");
				}
			});
		}
		if (input.version() != (existing == null ? 0 : existing.version())) throw ConflictException.versionConflict("Work cost", id);
		Long place = existing == null ? work.placeId() : existing.placeId();
		if (place == null) throw new BadRequestException("This work must have a location before costs can be recorded");
		if ((input.actual() == null) != (input.spentOn() == null) || (input.maintenanceId() != null && input.actual() != null)) {
			throw new BadRequestException("Record an amount and date, or link an existing maintenance expense");
		}
		if (input.spentOn() != null && input.spentOn().isAfter(this.dates.today())) throw new BadRequestException("Expense date must not be after today");
		if (input.maintenanceId() != null && (existing == null || !input.maintenanceId().equals(existing.maintenanceId()))) {
			var entry = this.maintenance.get(ws, input.maintenanceId());
			if (entry.cost() == null) throw new BadRequestException("Choose a maintenance entry with an actual amount");
			if ("ITEM".equals(work.work().subjectType()) && entry.itemId() != work.work().subjectId()) {
				throw new BadRequestException("Choose a maintenance entry of the item on this work record");
			}
			if (this.items.get(ws, entry.itemId()).placeId() != place) throw new BadRequestException("Choose a maintenance entry at this location");
		}
		try {
			this.costs.save(ctx, id, place, input, Text.trimToNull(input.reference()));
		}
		catch (DuplicateKeyException error) {
			throw new ConflictException("This maintenance expense is already linked to another work record");
		}
		return this.costs.find(ws, id).orElseThrow(() -> NotFoundException.of("Work cost", id));
	}

	record Cost(int version, Long placeId, Long estimate, Long actual, LocalDate spentOn,
			Long maintenanceId, Long maintenanceItemId, String maintenanceTitle, String reference) { }

	record CostInput(@Min(0) int version, @Min(0) @Max(ItemService.MAX_AMOUNT) Long estimate,
			@Min(0) @Max(ItemService.MAX_AMOUNT) Long actual, LocalDate spentOn, Long maintenanceId, @Size(max = 500) String reference) { }
}
