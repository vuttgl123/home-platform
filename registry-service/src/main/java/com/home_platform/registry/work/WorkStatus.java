package com.home_platform.registry.work;

public enum WorkStatus {

	OPEN, IN_PROGRESS, VERIFY, DONE, NOT_APPLICABLE;

	public boolean active() {
		return this == OPEN || this == IN_PROGRESS || this == VERIFY;
	}

}
