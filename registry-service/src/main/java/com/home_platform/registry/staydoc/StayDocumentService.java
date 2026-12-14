package com.home_platform.registry.staydoc;

import java.time.LocalDate;
import java.util.List;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.occupancy.OccupancyService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Giấy tờ tham chiếu của lượt (spec Đợt 13, H12): thêm, sửa lỗi gõ, gia hạn, xoá. */
@Service
public class StayDocumentService {

	private final StayDocumentRepository repository;

	private final OccupancyService occupancies;

	StayDocumentService(StayDocumentRepository repository, OccupancyService occupancies) {
		this.repository = repository;
		this.occupancies = occupancies;
	}

	@Transactional(readOnly = true)
	public List<StayDocument> list(long workspaceId, long occupancyId) {
		this.occupancies.get(workspaceId, occupancyId);
		return this.repository.ofStay(workspaceId, occupancyId);
	}

	@Transactional
	public StayDocument create(WorkspaceContext ctx, long occupancyId, StayDocumentRequest request) {
		this.occupancies.get(ctx.workspaceId(), occupancyId);
		requireOrdered(request.validFrom(), request.validUntil());
		return this.repository.insert(ctx, StayDocument.of(occupancyId, request));
	}

	@Transactional
	public StayDocument update(WorkspaceContext ctx, long id, StayDocumentUpdateRequest request) {
		StayDocument current = lock(ctx.workspaceId(), id);
		requireOrdered(request.validFrom(), request.validUntil());
		return this.repository.update(ctx, current.withVersion(request.version())
			.withDocType(request.docType())
			.withRefNo(request.refNo())
			.withValidFrom(request.validFrom())
			.withValidUntil(request.validUntil())
			.withDeposit(request.deposit())
			.withNote(request.note()));
	}

	/**
	 * Gia hạn: dòng mới cho cùng lượt, dòng cũ trỏ tới dòng mới và vẫn tra được.
	 * @throws ConflictException nếu giấy tờ đã được thay
	 */
	@Transactional
	public StayDocument renew(WorkspaceContext ctx, long id, StayDocumentRequest request) {
		StayDocument current = lock(ctx.workspaceId(), id);
		if (current.replacedBy() != null) {
			throw new ConflictException("Stay document " + id + " was already renewed by " + current.replacedBy());
		}
		requireOrdered(request.validFrom(), request.validUntil());
		StayDocument renewed = this.repository.insert(ctx, StayDocument.of(current.occupancyId(), request));
		this.repository.update(ctx, current.withReplacedBy(renewed.id()));
		return renewed;
	}

	/** Xoá một giấy tờ nhập nhầm; dòng nó thay (nếu có) lại thành giấy tờ hiện hành. */
	@Transactional
	public void delete(WorkspaceContext ctx, long id, int version) {
		lock(ctx.workspaceId(), id);
		this.repository.softDelete(ctx, id, version);
		for (StayDocument previous : this.repository.replacedBy(ctx.workspaceId(), id)) {
			this.repository.update(ctx, previous.withReplacedBy(null));
		}
	}

	private StayDocument lock(long workspaceId, long id) {
		return this.repository.findByIdForUpdate(workspaceId, id)
			.orElseThrow(() -> NotFoundException.of("Stay document", id));
	}

	private static void requireOrdered(LocalDate from, LocalDate until) {
		if (from != null && until != null && until.isBefore(from)) {
			throw new BadRequestException("validUntil must not be before validFrom");
		}
	}

}
