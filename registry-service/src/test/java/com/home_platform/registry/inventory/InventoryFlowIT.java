package com.home_platform.registry.inventory;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class InventoryFlowIT extends HandoverTestData {

	@Test
	void repeatedScanDoesNotMultiplyAnItemAndFindingItElsewhereDoesNotOpenASecondShortage() throws Exception {
		long other = place(null, "Phòng 305", 2);
		long lamp = item(this.room, "Đèn bàn");
		String code = JsonPath.read(body(get("/items/" + lamp)), "$.code");
		String session = create(other);
		room(session, this.room, "enter").andExpect(status().isOk());
		observe(session, this.room, lamp, "NOT_FOUND", "MANUAL", "null").andExpect(status().isOk());
		room(session, this.room, "counted").andExpect(status().isOk());
		room(session, other, "enter").andExpect(status().isOk());
		observe(session, other, lamp, "OK", "QR", "\"" + code + "\"").andExpect(status().isOk());
		String after = body(observe(session, other, lamp, "OK", "QR", "\"" + code + "\"").andExpect(status().isOk()));
		String found = JsonPath.read(after, "$.observations[2].id");
		String missing = JsonPath.read(after, "$.observations[0].id");
		String first = JsonPath.read(after, "$.observations[1].id");
		this.mvc.perform(asA(get("/inventories/" + session))).andExpect(status().isOk())
			.andExpect(jsonPath("$.observations[2].previousId").value(first))
			.andExpect(jsonPath("$.expected[0].placeId").value(Long.toString(this.room)));
		review(session, this.room, lamp, missing, "MISSING", null, false).andExpect(status().isConflict());
		String reviewed = body(review(session, other, lamp, found, "MISPLACED", null, true).andExpect(status().isOk()));
		String decision = JsonPath.read(reviewed, "$.decisions[0].id");
		String work = JsonPath.read(reviewed, "$.decisions[0].workId");
		review(session, other, lamp, found, "MISPLACED", decision, true).andExpect(status().isOk())
			.andExpect(jsonPath("$.decisions[1].workId").value(work));
		this.mvc.perform(asA(get("/work-items/" + work + "/events"))).andExpect(status().isOk())
			.andExpect(jsonPath("$[1].action").value("INVENTORY_EVIDENCE")).andExpect(jsonPath("$[2].action").value("INVENTORY_EVIDENCE"));
		this.mvc.perform(asB(get("/inventories/" + session))).andExpect(status().isNotFound());
	}

	@Test
	void anUncountedRoomCannotConfirmMissing() throws Exception {
		long other = place(null, "Phòng 305", 2);
		long kettle = item(this.room, "Ấm");
		String session = create(other);
		room(session, this.room, "enter").andExpect(status().isOk());
		String body = body(observe(session, this.room, kettle, "NOT_FOUND", "MANUAL", "null").andExpect(status().isOk()));
		String observation = JsonPath.read(body, "$.observations[0].id");
		review(session, this.room, kettle, observation, "MISSING", null, true).andExpect(status().isConflict());
	}

	@Test
	void retryKeepsOneObservationAndShiftQueueShowsOnlyCurrentUnreviewedRecords() throws Exception {
		long other = place(null, "Phòng 305", 2);
		long kettle = item(this.room, "Ấm");
		String session = create(other);
		String wrongCode = JsonPath.read(body(get("/places/" + other)), "$.code");
		write("/inventories/" + session + "/rooms/" + this.room + "/enter", """
				{"version":%d,"personId":"%d","scannedCode":"%s"}
				""".formatted(version(session), this.binh, wrongCode)).andExpect(status().isConflict());
		room(session, this.room, "enter").andExpect(status().isOk());
		String path = "/inventories/" + session + "/observations";
		String payload = """
				{"version":%d,"placeId":"%d","itemId":"%d","condition":"OK","identification":"MANUAL",
				 "quantity":1,"inspectorId":"%d","note":"Đã nhìn thấy ấm","requestId":"ae985ef0-1d3b-4b3f-be55-fe43c7ab9c15"}
				""".formatted(version(session), this.room, kettle, this.binh);
		String first = body(write(path, payload).andExpect(status().isOk()));
		int version = JsonPath.read(first, "$.inventory.version");
		write(path, payload).andExpect(status().isOk())
			.andExpect(jsonPath("$.observations.length()").value(1))
			.andExpect(jsonPath("$.inventory.version").value(version));
		String second = body(observe(session, this.room, kettle, "OK", "MANUAL", "null").andExpect(status().isOk()));
		String observation = JsonPath.read(second, "$.observations[1].id");
		String queue = "/inventories/review-queue";
		this.mvc.perform(asA(get(queue).param("placeId", Long.toString(this.room)).param("shiftOn", this.today.toString())))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1))
			.andExpect(jsonPath("$.items[0].id").value(observation)).andExpect(jsonPath("$.items[0].inventoryId").value(session))
			.andExpect(jsonPath("$.items[0].inspectorName").value("Bình")).andExpect(jsonPath("$.items[0].managerName").value("Hùng"));
		this.mvc.perform(asA(get(queue).param("placeId", Long.toString(other)).param("shiftOn", this.today.toString())))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
		this.mvc.perform(asA(get(queue).param("shiftOn", this.today.minusDays(1).toString())))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
		this.mvc.perform(asB(get(queue).param("shiftOn", this.today.toString())))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
		review(session, this.room, kettle, observation, "VERIFIED", null, false).andExpect(status().isOk());
		this.mvc.perform(asA(get(queue).param("shiftOn", this.today.toString())))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
	}

	private String create(long secondRoom) throws Exception {
		String created = body(write("/inventories", """
				{"name":"Kiểm kê hai phòng","placeIds":["%d","%d"],"inspectorId":"%d","managerId":"%d"}
				""".formatted(this.room, secondRoom, this.binh, this.hung)).andExpect(status().isCreated()));
		return JsonPath.read(created, "$.inventory.id");
	}

	private ResultActions room(String session, long place, String action) throws Exception {
		return write("/inventories/" + session + "/rooms/" + place + "/" + action,
				"{\"version\":%d,\"personId\":\"%d\"}".formatted(version(session), this.binh));
	}

	private ResultActions observe(String session, long place, long item, String condition, String identification, String code) throws Exception {
		return write("/inventories/" + session + "/observations", """
				{"version":%d,"placeId":"%d","itemId":"%d","condition":"%s","identification":"%s",
				 "scannedCode":%s,"quantity":%d,"inspectorId":"%d","note":"Đã đối chiếu tại phòng"}
				""".formatted(version(session), place, item, condition, identification, code, condition.equals("NOT_FOUND") ? 0 : 1, this.binh));
	}

	private ResultActions review(String session, long place, long item, String observation, String outcome,
			String replaces, boolean work) throws Exception {
		return write("/inventories/" + session + "/decisions", """
				{"version":%d,"placeId":"%d","itemId":"%d","observationId":"%s","outcome":"%s",
				 "note":"Đã kiểm tra cùng người phụ trách","reviewerId":"%d","needsWork":%s,"replacesId":%s}
				""".formatted(version(session), place, item, observation, outcome, this.hung, work,
						replaces == null ? "null" : "\"" + replaces + "\""));
	}

	private int version(String session) throws Exception {
		return JsonPath.read(body(get("/inventories/" + session)), "$.inventory.version");
	}

	private ResultActions write(String path, String data) throws Exception {
		return this.mvc.perform(asA(post(path)).contentType(MediaType.APPLICATION_JSON).content(data));
	}

}
