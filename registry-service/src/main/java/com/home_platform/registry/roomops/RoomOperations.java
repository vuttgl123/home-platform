package com.home_platform.registry.roomops;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.With;

public final class RoomOperations {

	private RoomOperations() {
	}

	public enum Channel { PHONE, MESSAGE, IN_PERSON }
	public enum Severity { UNASSESSED, ROUTINE, HANDOVER, URGENT }
	public enum ReportStatus { RECEIVED, VERIFYING, IN_PROGRESS, AWAITING_REPLY, CLOSED }
	public enum ReplyOutcome { NOTIFIED, UNREACHABLE }
	public enum ReportAction { VERIFY, NOTE, OFFER, TAKE_OVER, ACCEPT, CREATE_WORK, LINK_WORK, READY_TO_REPLY, CLOSE, REOPEN }
	public enum SuspensionState { TEMPORARY, CONFIRMED, RELEASED, CANCELLED }
	public enum SuspensionAction { CONFIRM, RESCHEDULE, RELEASE, CANCEL }
	public enum Restriction { BLOCKED, CONDITIONAL }

	public record CreateReport(@NotBlank @Pattern(regexp = "[A-Za-z0-9-]{10,64}") String requestKey,
			@Positive Long placeId, @Positive Long occupancyId, @NotNull @Positive Long reporterId,
			@NotNull @Positive Long ownerId, @NotNull Channel channel, @NotBlank @Size(max = 1000) String description,
			@NotNull Instant receivedAt, Instant observedAt, @NotNull Instant nextUpdateAt) {
	}

	@With
	public record Report(long id, Long placeId, String placeName, Long occupancyId, long reporterId, String reporterName,
			long ownerId, String ownerName, Long proposedOwnerId, String proposedOwnerName, Channel channel, String description,
			Instant receivedAt, Instant observedAt, Instant nextUpdateAt, Severity severity, ReportStatus status,
			ReplyOutcome replyOutcome, int version) {
	}

	public record ChangeReport(@Positive int version, @NotNull @Positive Long actorId, @NotNull ReportAction action,
			@NotBlank @Size(max = 1000) String note, @Positive Long placeId, @Positive Long occupancyId, Severity severity,
			Instant nextUpdateAt, @Positive Long personId, @Positive Long workId, @Size(max = 200) String title,
			@Size(max = 500) String expectedResult, LocalDate dueOn, ReplyOutcome replyOutcome) {
	}

	public record ReportWork(long id, String title, String status, LocalDate dueOn, String assigneeName) {
		boolean done() {
			return "DONE".equals(this.status) || "NOT_APPLICABLE".equals(this.status);
		}
	}

	public record ReportDetail(Report report, List<ReportWork> work, List<ReportWork> availableWork,
			List<Suspension> suspensions, List<Event> events) {
	}

	public record CreateSuspension(@NotNull @Positive Long placeId, @Positive Long reportId, @NotNull @Positive Long ownerId,
			@NotNull @Positive Long actorId, @NotBlank @Size(max = 500) String reason, @NotNull LocalDate startsOn,
			LocalDate expectedThrough, @NotNull Instant reviewAt, Boolean temporary) {
		boolean temporaryBlock() {
			return Boolean.TRUE.equals(this.temporary);
		}
	}

	@With
	public record Suspension(long id, long placeId, String placeName, Long reportId, long ownerId, String ownerName,
			String reason, LocalDate startsOn, LocalDate expectedThrough, Instant reviewAt, SuspensionState state,
			Instant createdAt, Instant closedAt, int version) {
		boolean open() {
			return this.state == SuspensionState.TEMPORARY || this.state == SuspensionState.CONFIRMED;
		}
	}

	public record ChangeSuspension(@Positive int version, @NotNull @Positive Long actorId, @NotNull SuspensionAction action,
			@NotBlank @Size(max = 1000) String note, @Positive Long ownerId, LocalDate expectedThrough, Instant reviewAt) {
	}

	@With
	public record AffectedStay(long id, String personName, String stage, LocalDate startDate, LocalDate endDate, Long previousId,
			Restriction restriction, long placeId, String placeName, LocalDate originalStart, LocalDate originalEnd,
			Instant firstSeenAt) {
	}

	public record SuspensionDetail(Suspension suspension, List<AffectedStay> affected, List<Event> events) {
	}

	public record SuspensionNotice(long id, String reason, LocalDate startsOn, LocalDate expectedThrough,
			Instant reviewAt, String ownerName, Restriction restriction) {
	}

	public record Event(long id, long actorId, String actorName, String action, String note, LocalDate oldExpectedThrough,
			LocalDate newExpectedThrough, Instant at) {
	}
}
