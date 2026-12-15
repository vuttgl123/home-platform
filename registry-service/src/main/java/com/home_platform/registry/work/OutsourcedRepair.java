package com.home_platform.registry.work;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import com.home_platform.registry.item.ItemService;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

final class OutsourcedRepair {

	enum Stage { ASSESSING, APPROVED, BOOKED, VERIFYING, REWORK, ACCEPTED, CANCELLED }

	enum Action {
		START, ADD_QUOTE, SELECT_QUOTE, APPROVE, DECLINE, BOOK, CLEAR_BOOKING, PROGRESS, FINISHED,
		EMERGENCY_FINISHED, INSPECT_PASS, INSPECT_FAIL, CANCEL, REOPEN, WARRANTY_REOPEN, FOLLOW_UP_COST, RECONCILE, COST_EXCEPTION
	}

	@Schema(name = "OutsourcedQuoteInput")
	record QuoteInput(@NotBlank @Size(max = 200) String vendor, @NotBlank @Size(max = 300) String contact,
			@Size(max = 200) String reference, @NotBlank @Size(max = 500) String scope,
			@NotBlank @Size(max = 500) String priceBasis, @NotNull @Min(0) @Max(ItemService.MAX_AMOUNT) Long amount,
			@NotNull LocalDate validThrough, Instant proposedAt) { }

	@Schema(name = "OutsourcedRepairChange")
	record Change(@NotNull @Min(0) Integer version, @NotNull Action action, @NotNull Long actorId,
			@NotBlank @Size(max = 500) String note, Long approverId, Integer quoteRevision, @Valid QuoteInput quote,
			Instant appointmentAt, LocalDate reviewOn, @Size(max = 500) String receipt) { }

	record State(int version, Stage stage, long approverId, Integer selectedQuote, Integer approvedQuote, Instant appointmentAt) {
		State next(Stage stage, Integer selected, Integer approved, Instant appointment) {
			return new State(version + 1, stage, approverId, selected, approved, appointment);
		}
	}

	@Schema(name = "OutsourcedQuote")
	record Quote(int revision, String vendor, String contact, String reference, String scope, String priceBasis,
			long amount, LocalDate validThrough, Instant proposedAt) { }

	@Schema(name = "OutsourcedRepairEvent")
	record Event(int sequence, Action action, long actorId, String actorName, long recordedBy, Instant occurredAt,
			String note, Integer quoteRevision, Instant appointmentAt, LocalDate reviewOn, Integer costVersion,
			Long actual, LocalDate spentOn, String receipt) { }

	@Schema(name = "OutsourcedRepairDetail")
	record Detail(int version, Stage stage, long approverId, String approverName, Integer selectedQuote,
			Integer approvedQuote, Instant appointmentAt, List<Quote> quotes, List<Event> events, Review review) { }

	@Schema(name = "OutsourcedRepairReview")
	record Review(RepairCostReviewStatus status, Long approved, Long actual, Long difference, String reference, Event lastReview) { }

	@Schema(name = "OutsourcedRepairView")
	record View(Detail repair) { }

	private OutsourcedRepair() { }
}
