package com.home_platform.registry.work;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

final class WorkRequests {

	private WorkRequests() {
	}

	record CreateWork(@NotBlank @Size(max = 200) String title, @Pattern(regexp = "ITEM|PLACE|PERSON|STAY") @NotNull String subjectType,
			@NotNull Long subjectId, @NotBlank @Size(max = 500) String expectedResult, Long coordinatorId,
			@NotNull Long assigneeId, @NotNull LocalDate dueOn, @Min(1) @Max(366) Integer repeatDays,
			@Min(1) @Max(366) Integer cycleDays) {
	}

	record Change(@NotNull WorkAction action, @NotNull Integer version, @NotBlank @Size(max = 500) String reason,
			@Size(max = 500) String nextStep, Long actorId, Long assigneeId, LocalDate dueOn, LocalDate remindOn,
			LocalDate observedOn, Long placeId, Long prepId, Boolean relinquish) {
	}

	record ResponsibilityUpdate(@NotNull Long coordinatorId, Long assigneeId) {
	}

}
