package com.home_platform.registry.work;

import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.registry.work.RepairWarranty.Change;
import com.home_platform.registry.work.RepairWarranty.Intake;
import com.home_platform.registry.work.RepairWarranty.Source;
import com.home_platform.registry.work.RepairWarranty.TermsInput;
import com.home_platform.registry.work.RepairWarranty.View;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class RepairWarrantyController {
	private static final String WORK_WARRANTY = "/work-items/{id}/repair-warranty";
	private final RepairWarrantyService service;

	RepairWarrantyController(RepairWarrantyService service) {
		this.service = service;
	}

	@GetMapping(WORK_WARRANTY)
	View getRepairWarranty(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.get(ctx.workspaceId(), id);
	}

	@GetMapping("/places/{id}/repair-warranty/sources")
	List<Source> repairWarrantySources(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.sources(ctx.workspaceId(), id);
	}

	@PutMapping(WORK_WARRANTY + "/terms")
	View saveRepairWarrantyTerms(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody TermsInput input) {
		return this.service.saveTerms(ctx, id, input);
	}

	@PostMapping(WORK_WARRANTY + "/cases")
	View createRepairWarrantyCase(WorkspaceContext ctx, @PathVariable long id, @Valid @RequestBody Intake input) {
		return this.service.intake(ctx, id, input);
	}

	@PostMapping(WORK_WARRANTY + "/cases/{caseId}/actions")
	View changeRepairWarrantyCase(WorkspaceContext ctx, @PathVariable long id, @PathVariable long caseId,
			@Valid @RequestBody Change input) {
		return this.service.change(ctx, id, caseId, input);
	}
}
