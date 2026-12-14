package com.home_platform.registry.shift;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class OperationsNextIT extends HandoverTestData {

	@Test
	void submittedObservationsStayReviewableUntilCountingAndReviewBothFinish() throws Exception {
		long lamp = item(this.room, "Đèn bàn");
		String created = body(write("/inventories", """
				{"name":"Một phòng chưa xong","placeIds":["%d"],"inspectorId":"%d","managerId":"%d"}
				""".formatted(this.room, this.binh, this.hung)).andExpect(status().isCreated()));
		String path = "/inventories/" + JsonPath.read(created, "$.inventory.id");
		String roomPath = path + "/rooms/" + this.room;
		write(roomPath + "/enter", phase(path, this.binh)).andExpect(status().isOk());
		String observed = body(write(path + "/observations", """
				{"version":%d,"placeId":"%d","itemId":"%d","condition":"OK","identification":"MANUAL",
				 "quantity":1,"inspectorId":"%d","note":"Đã thấy trên bàn"}
				""".formatted(version(path), this.room, lamp, this.binh)).andExpect(status().isOk()));
		String observation = JsonPath.read(observed, "$.observations[0].id");
		write(path + "/submit", phase(path, this.binh)).andExpect(status().isOk());
		write(path + "/confirm", phase(path, this.hung)).andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("INVENTORY_INCOMPLETE"))
			.andExpect(jsonPath("$.pendingReviews").value(1)).andExpect(jsonPath("$.uncheckedRooms").value(1));
		this.mvc.perform(asA(get("/inventories/review-queue").param("shiftOn", this.today.toString())))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items[0].id").value(observation));
		write(roomPath + "/counted", phase(path, this.binh)).andExpect(status().isOk());
		write(path + "/decisions", """
				{"version":%d,"placeId":"%d","itemId":"%d","observationId":"%s","outcome":"VERIFIED",
				 "note":"Xác nhận đúng tem","reviewerId":"%d"}
				""".formatted(version(path), this.room, lamp, observation, this.hung)).andExpect(status().isOk());
		write(path + "/confirm", phase(path, this.hung)).andExpect(status().isOk())
			.andExpect(jsonPath("$.inventory.status").value("CONFIRMED"));
	}

	@Test
	void summaryFiltersMatchAndShiftPreservesExactlyWhatWasClosed() throws Exception {
		String work = body(write("/work-items", """
				{"title":"Thu hồi ấm","subjectType":"PLACE","subjectId":"%d","assigneeId":"%d",
				 "expectedResult":"Trả về kho","dueOn":"%s"}
				""".formatted(this.room, this.binh, this.today.minusDays(1))).andExpect(status().isCreated()));
		String workId = JsonPath.read(work, "$.work.id");
		this.mvc.perform(asA(get("/work-items/summary").param("placeId", Long.toString(this.room))))
			.andExpect(status().isOk()).andExpect(jsonPath("$.overdue").value(1));
		this.mvc.perform(asA(get("/work-items").param("focus", "OVERDUE").param("personId", Long.toString(this.binh)).param("role", "ASSIGNEE")))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items[0].work.id").value(workId));
		String fingerprint = previewFingerprint();
		write("/work-items/" + workId + "/actions", """
			{"version":1,"action":"NOTE","reason":"Đã tìm được mã tem","nextStep":"Đối chiếu cùng Hùng"}
			""").andExpect(status().isOk());
		write("/shift-handoffs", close(fingerprint)).andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("SHIFT_CHANGED"));
		String renewed = previewFingerprint();
		String packet = body(write("/shift-handoffs", close(renewed)).andExpect(status().isOk()));
		String id = JsonPath.read(packet, "$.summary.id");
		write("/shift-handoffs", close(renewed)).andExpect(status().isOk()).andExpect(jsonPath("$.summary.id").value(id));
		write("/work-items/" + workId + "/actions", """
			{"version":2,"action":"COMPLETE","reason":"Đã thu hồi ấm","actorId":"%d"}
			""".formatted(this.hung)).andExpect(status().isOk());
		write("/shift-handoffs/" + id + "/notes", """
			{"actorId":"%d","note":"Đã nhận xác nhận từ kho sau ca"}
			""".formatted(this.hung)).andExpect(status().isOk())
			.andExpect(jsonPath("$.snapshot.work[0].work.status").value("OPEN"))
			.andExpect(jsonPath("$.snapshot.work[0].evidenceNote").value("Đã tìm được mã tem"))
			.andExpect(jsonPath("$.notes[0].note").value("Đã nhận xác nhận từ kho sau ca"));
		this.mvc.perform(asB(get("/shift-handoffs/" + id))).andExpect(status().isNotFound());
	}

	@Test
	void scheduleSeparatesFreeCapacityAndReadinessAndPrintRetainsEarlierRevision() throws Exception {
		long waiting = planned(this.room, this.binh, this.today.plusDays(1), this.today.plusDays(4));
		write("/places/" + this.room + "/prep", """
			{"reason":"Thay khóa","assigneeId":"%d"}
			""".formatted(this.tung)).andExpect(status().isCreated());
		this.mvc.perform(asA(get("/handover-schedule").param("from", this.today.toString()).param("placeId", Long.toString(this.room))))
			.andExpect(status().isOk()).andExpect(jsonPath("$[0].stayId").value(Long.toString(waiting)))
			.andExpect(jsonPath("$[0].free").value(1)).andExpect(jsonPath("$[0].needsPrep").value(true));
		long room = place(null, "Phòng không có điều kiện", 2);
		long stay = planned(room, this.hung, this.today.minusDays(1), this.today.plusDays(3));
		checkIn(stay, this.today, "[{\"label\":\"Chìa khóa\",\"qty\":1}]").andExpect(status().isCreated());
		String route = "/occupancies/" + stay + "/handovers";
		String handovers = body(get(route));
		String handover = JsonPath.read(handovers, "$[0].id");
		String line = JsonPath.read(handovers, "$[0].lines[0].id");
		int version = JsonPath.read(handovers, "$[0].version");
		write("/handovers/" + handover + "/correct", """
			{"version":%d,"reason":"Kiểm lại chìa khóa","lines":[{"id":"%s","qty":2}]}
			""".formatted(version, line)).andExpect(status().isOk());
		this.mvc.perform(asA(get(route + "/" + handover + "/versions/" + version)))
			.andExpect(status().isOk()).andExpect(jsonPath("$.lines[0].qty").value(1));
		this.mvc.perform(asA(get(route + "/" + handover + "/versions/" + (version + 1))))
			.andExpect(status().isOk()).andExpect(jsonPath("$.lines[0].qty").value(2));
	}

	private String previewFingerprint() throws Exception {
		return JsonPath.read(body(get("/shift-handoffs/preview").param("shiftOn", this.today.toString())
			.param("placeId", Long.toString(this.room))), "$.fingerprint");
	}

	private String close(String fingerprint) {
		return """
			{"shiftOn":"%s","placeId":"%d","outgoingId":"%d","incomingId":"%d","fingerprint":"%s",
			 "requestId":"98c64944-c973-4d9b-b9bc-42652d603126","note":"Ca sáng"}
			""".formatted(this.today, this.room, this.binh, this.hung, fingerprint);
	}

	private String phase(String path, long person) throws Exception {
		return "{\"version\":%d,\"personId\":\"%d\"}".formatted(version(path), person);
	}

	private int version(String path) throws Exception {
		return JsonPath.read(body(get(path)), "$.inventory.version");
	}

	private ResultActions write(String path, String body) throws Exception {
		return this.mvc.perform(asA(post(path)).contentType(MediaType.APPLICATION_JSON).content(body));
	}
}
