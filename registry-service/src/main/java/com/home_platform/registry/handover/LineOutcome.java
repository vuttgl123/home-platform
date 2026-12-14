package com.home_platform.registry.handover;

/** Kết quả đối chiếu một mục của biên bản trả (spec Đợt 13, H9). */
public enum LineOutcome {

	OK, MISSING, DAMAGED, REPLACED, UNVERIFIED, EXTRA;

	/** Thiếu, hỏng hay chưa đối chiếu được thì phải theo dõi tới khi xử lý (H10). */
	public boolean opensFollowUp() {
		return this == MISSING || this == DAMAGED || this == UNVERIFIED;
	}

}
