package com.home_platform.registry.staydoc;

import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Giấy tờ của lượt (spec Đợt 13, H12). */
@RestController
class StayDocumentController {

	private final StayDocumentService service;

	StayDocumentController(StayDocumentService service) {
		this.service = service;
	}

	/** Giấy tờ của lượt, mới nhất trước. */
	@GetMapping("/occupancies/{id}/documents")
	List<StayDocumentResponse> list(WorkspaceContext ctx, @PathVariable long id) {
		return this.service.list(ctx.workspaceId(), id).stream().map(StayDocumentResponse::of).toList();
	}

	@PostMapping("/occupancies/{id}/documents")
	@ResponseStatus(HttpStatus.CREATED)
	StayDocumentResponse create(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayDocumentRequest request) {
		return StayDocumentResponse.of(this.service.create(ctx, id, request));
	}

	/** Sửa lỗi gõ. */
	@PutMapping("/stay-documents/{id}")
	StayDocumentResponse update(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayDocumentUpdateRequest request) {
		return StayDocumentResponse.of(this.service.update(ctx, id, request));
	}

	/** Gia hạn: trả dòng mới. */
	@PostMapping("/stay-documents/{id}/renew")
	@ResponseStatus(HttpStatus.CREATED)
	StayDocumentResponse renew(WorkspaceContext ctx, @PathVariable long id,
			@Valid @RequestBody StayDocumentRequest request) {
		return StayDocumentResponse.of(this.service.renew(ctx, id, request));
	}

	@DeleteMapping("/stay-documents/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(WorkspaceContext ctx, @PathVariable long id, @RequestParam int version) {
		this.service.delete(ctx, id, version);
	}

}
