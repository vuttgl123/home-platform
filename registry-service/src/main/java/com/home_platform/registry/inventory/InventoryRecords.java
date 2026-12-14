package com.home_platform.registry.inventory;

import java.time.Instant;
import java.util.List;

import lombok.With;

public final class InventoryRecords {

	private InventoryRecords() {
	}

	public enum Status { OPEN, SUBMITTED, CONFIRMED }
	public enum Condition { OK, DAMAGED, NOT_FOUND, UNVERIFIED }
	public enum Identification { QR, MANUAL, UNVERIFIED }
	public enum Outcome { VERIFIED, MISSING, DAMAGED, MISPLACED, EXPLAINED, UNVERIFIED }
	public enum LabelKind { PLACE, ITEM }

	@With
	public record Inventory(long workspaceId, long id, String name, Instant snapshotAt, long inspectorId, long managerId,
			Status status, Instant reviewedAt, Instant createdAt, long createdBy, Instant updatedAt, long updatedBy,
			int version, Instant deletedAt) {

		static Inventory open(String name, Instant snapshotAt, long inspector, long manager) {
			return new Inventory(0, 0, name, snapshotAt, inspector, manager, Status.OPEN, null, null, 0, null, 0, 0, null);
		}

	}

	public record Room(long placeId, String name, String code, Long enteredBy, Instant enteredAt, Instant countedAt) {
	}

	public record Expected(long itemId, long placeId, String name, String code, int quantity, String status) {
	}

	public record Observation(long workspaceId, long id, long inventoryId, long placeId, Long itemId, String itemName,
			Integer quantity, Condition conditionState, Identification identification, String note, Instant observedAt,
			long inspectorId, Long previousId, String requestId, Instant createdAt, long createdBy, Instant updatedAt, long updatedBy,
			int version, Instant deletedAt) {
	}

	@With
	public record Decision(long workspaceId, long id, long inventoryId, Long itemId, long placeId, Long observationId,
			Outcome outcome, Integer quantity, String note, long reviewerId, Instant reviewedAt, Long replacesId, Long workId,
			Instant createdAt, long createdBy, Instant updatedAt, long updatedBy, int version, Instant deletedAt) {
	}

	public record View(Inventory inventory, List<Room> rooms, List<Expected> expected, List<Observation> observations,
			List<Decision> decisions) {
	}

	public record PendingReview(Long id, Long inventoryId, String inventoryName, Long placeId, String placeName,
			String itemName, Condition condition, Integer quantity, String note, Instant observedAt,
			String inspectorName, String managerName) {
	}

	public record Label(long id, String code, String name, LabelKind kind, Long placeId, String placeName,
			Integer quantity) {
	}

}
