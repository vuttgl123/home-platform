package com.home_platform.registry.work;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

final class RepairWarranty {
	enum TermsStatus { CONFIRMED, NONE, UNCONFIRMED }
	enum DeadlineBasis { DETECTED, NOTIFIED }
	enum Eligibility { IN_PERIOD, OUTSIDE_PERIOD, NEEDS_EVIDENCE, NO_WARRANTY }
	enum Stage { VERIFYING, WAITING_VENDOR, REPAIRING, INSPECTING, CLOSED, DISMISSED }
	enum Classification { ORIGINAL_FAULT, NEW_OCCURRENCE }
	enum Coverage { FULL, PARTIAL, REFUSED, EXPIRED, IN_HOUSE }
	enum Action { INTAKE, CLASSIFY, ADD_REPORT, CONTACT, UPDATE, DECIDE, PLAN_SPEND, BOOK, FINISHED,
		EMERGENCY_FINISHED, INSPECT_FAIL, INSPECT_PASS, DISMISS, REVIEW_ORIGINAL_COST }

	@Schema(name = "RepairWarrantyTermsInput")
	record TermsInput(@NotNull @Min(0) Integer version, @NotNull Integer inspectionSequence, @NotNull TermsStatus status,
			@Size(max = 200) String vendor, @Size(max = 300) String contact, @Size(max = 500) String scope,
			LocalDate startsOn, LocalDate endsOn, DeadlineBasis deadlineBasis, @NotBlank @Size(max = 500) String reference,
			@NotNull Long actorId) { }

	@Schema(name = "RepairWarrantyTerms")
	record Terms(int revision, int inspectionSequence, TermsStatus status, String vendor, String contact, String scope,
			LocalDate startsOn, LocalDate endsOn, DeadlineBasis deadlineBasis, String reference, long actorId, String actorName,
			long recordedBy, Instant recordedAt) { }

	@Schema(name = "RepairWarrantyIntake")
	record Intake(@NotNull Integer inspectionSequence, @NotBlank @Size(max = 160) String fault,
			@NotBlank @Size(max = 500) String note, @NotNull Long reporterId, @NotNull Long ownerId, @NotNull Long actorId,
			@NotNull Instant detectedAt, @NotNull Instant reviewAt, @NotNull Boolean blocksHandover, Long reportId) { }

	@Schema(name = "RepairWarrantyChange")
	record Change(@NotNull @Min(1) Integer version, @NotNull Action action, @NotNull Long actorId,
			@NotBlank @Size(max = 500) String note, Classification classification, Coverage coverage, Long ownerId, Long reportId,
			Instant notifiedAt, Instant reviewAt, Instant appointmentAt, LocalDate dueOn,
			@Size(max = 500) String expectedResult, Integer quoteRevision) { }

	@Schema(name = "RepairWarrantyCase")
	record Case(long id, long sourceWorkId, int inspectionSequence, Integer termsRevision, long placeId, Long workId,
			Long spendWorkId, int version, Stage stage, Classification classification, Coverage coverage, String fault,
			long reporterId, long ownerId, Instant detectedAt, Instant reviewAt, Instant notifiedAt, Instant appointmentAt,
			Integer bookedQuote, boolean blocksHandover) {

		boolean open() { return stage != Stage.CLOSED && stage != Stage.DISMISSED; }

		Case next(Stage nextStage, Classification nextClass, Coverage nextCoverage, Long work, Long spend,
				long owner, Instant review, Instant notified, Instant appointment, Integer quote) {
			return new Case(id, sourceWorkId, inspectionSequence, termsRevision, placeId, work, spend,
					version + 1, nextStage, nextClass, nextCoverage, fault, reporterId, owner,
					detectedAt, review, notified, appointment, quote, blocksHandover);
		}
	}

	@Schema(name = "RepairWarrantyEvent")
	record Event(int sequence, Action action, long actorId, String actorName, long recordedBy, Instant occurredAt, String note,
			Coverage coverage, Long reportId, Instant notifiedAt, Instant appointmentAt, Instant reviewAt, long ownerId,
			Integer bookedQuote) { }

	@Schema(name = "RepairWarrantyCaseDetail")
	record CaseDetail(Case incident, Terms terms, Eligibility eligibility, String ownerName, String reporterName,
			List<Long> reports, List<Event> events) { }

	@Schema(name = "RepairWarrantyView")
	record View(Integer inspectionSequence, String vendor, String contact, List<Terms> terms, List<CaseDetail> cases) { }

	@Schema(name = "RepairWarrantySource")
	record Source(long workId, String title, LocalDate resolvedOn) { }

	private RepairWarranty() { }
}
