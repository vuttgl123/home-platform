package com.home_platform.registry.inventory;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import static com.home_platform.registry.inventory.InventoryRecords.Condition;
import static com.home_platform.registry.inventory.InventoryRecords.Identification;
import static com.home_platform.registry.inventory.InventoryRecords.Outcome;

final class InventoryRequests {

	private InventoryRequests() {
	}

	record CreateInventory(@NotBlank @Size(max = 200) String name,
			@NotNull @Size(min = 1, max = 100) List<@NotNull Long> placeIds, @NotNull Long inspectorId,
			@NotNull Long managerId) {
	}

	record RoomCheck(@NotNull Integer version, @NotNull Long personId, @Size(max = 50) String scannedCode) {
	}

	record Observe(@NotNull Integer version, @NotNull Long placeId, Long itemId, @Size(max = 200) String itemName,
			@Min(0) @Max(1_000_000) Integer quantity, @NotNull Condition condition, @NotNull Identification identification,
			@Size(max = 50) String scannedCode, @Size(max = 500) String note, @NotNull Long inspectorId,
			Instant observedAt, Long previousId, Boolean requireUnchanged,
			@Pattern(regexp = "[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}") String requestId) {
	}

	record Review(@NotNull Integer version, @NotNull Long placeId, Long itemId, Long observationId,
			@NotNull Outcome outcome, @Min(0) @Max(1_000_000) Integer quantity, @NotBlank @Size(max = 500) String note,
			@NotNull Long reviewerId, Long replacesId, Boolean needsWork, Long workId, Long assigneeId, LocalDate dueOn,
			Boolean blocksHandover) {
	}

	record Phase(@NotNull Integer version, @NotNull Long personId) {
	}

}
