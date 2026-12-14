package com.home_platform.media.attachment;

/** Loại bản ghi bên registry mà một ảnh được gắn vào. */
public enum OwnerType {

	PLACE, PERSON, ITEM, OBSERVATION, HANDOVER_LINE, WORK_COST;

	boolean evidence() {
		return this == OBSERVATION || this == HANDOVER_LINE || this == WORK_COST;
	}

}
