package com.home_platform.registry.prep;

import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** "Cần chuẩn bị" của địa điểm (spec Đợt 13, H10). */
@RestController
class PlacePrepController {

	private final PlacePrepService service;

	PlacePrepController(PlacePrepService service) {
		this.service = service;
	}

	/** Điều kiện của địa điểm; mặc định chỉ điều kiện còn mở. */
	@GetMapping("/places/{id}/prep")
	List<PlacePrepResponse> list(WorkspaceContext ctx, @PathVariable long id,
			@RequestParam(defaultValue = "false") boolean all) {
		return this.service.list(ctx.workspaceId(), id, all);
	}

	/** Thêm một điều kiện. */
	@PostMapping("/places/{id}/prep")
	@ResponseStatus(HttpStatus.CREATED)
	PlacePrepResponse create(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody PlacePrepRequest request) {
		return this.service.create(ctx, id, request);
	}

	/** Xác nhận đã xong một điều kiện. */
	@PostMapping("/place-preps/{id}/clear")
	PlacePrepResponse clear(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody PlacePrepClearRequest request) {
		return this.service.clear(ctx, id, request);
	}

}
