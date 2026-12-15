package com.home_platform.registry.work;

public enum RepairCostReviewStatus {
	AWAITING_COST("Chờ ghi chi thực tế"),
	AWAITING_RECEIPT("Chờ chứng từ"),
	NEEDS_REVIEW("Chờ đối soát"),
	EXCEEDS_APPROVAL("Vượt mức duyệt"),
	NO_APPROVAL("Chưa có mức duyệt"),
	FOLLOW_UP("Đang theo dõi"),
	RECONCILED("Đã đối soát"),
	EXCEPTION("Đã ghi nhận ngoại lệ");

	private final String label;

	RepairCostReviewStatus(String label) { this.label = label; }

	public String label() { return this.label; }

	public static RepairCostReviewStatus assess(Long actual, Long approved, String reference, String currentReview) {
		if ("RECONCILE".equals(currentReview)) return RECONCILED;
		if ("COST_EXCEPTION".equals(currentReview)) return EXCEPTION;
		if ("FOLLOW_UP_COST".equals(currentReview)) return FOLLOW_UP;
		if (actual == null) return AWAITING_COST;
		if (approved == null) return NO_APPROVAL;
		if (actual > approved) return EXCEEDS_APPROVAL;
		return reference == null ? AWAITING_RECEIPT : NEEDS_REVIEW;
	}
}
