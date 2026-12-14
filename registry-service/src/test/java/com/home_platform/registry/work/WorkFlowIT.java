package com.home_platform.registry.work;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class WorkFlowIT extends HandoverTestData {

	@Test
	void transferRetainsSnoozeAndReopenRetainsDeadline() throws Exception {
		String created = body(write("/work-items", """
				{"title":"Thu hồi ấm","subjectType":"PLACE","subjectId":"%d","coordinatorId":"%d",
				 "assigneeId":"%d","expectedResult":"Đối chiếu ấm","dueOn":"%s"}
				""".formatted(this.room, this.hung, this.binh, this.today.plusDays(3))).andExpect(status().isCreated()));
		String id = JsonPath.read(created, "$.work.id");
		action(id, 1, "START", "Đã gọi", "\"nextStep\":\"Chờ mang ấm\"").andExpect(status().isOk());
		action(id, 2, "SNOOZE", "Đã hẹn", "\"remindOn\":\"%s\",\"nextStep\":\"Đối chiếu khi nhận\"".formatted(this.today.plusDays(2)))
			.andExpect(status().isOk()).andExpect(jsonPath("$.snoozed").value(true));
		action(id, 3, "OFFER", "Đổi ca", "\"assigneeId\":\"%d\"".formatted(this.tung)).andExpect(status().isOk())
			.andExpect(jsonPath("$.work.assigneeId").value(Long.toString(this.binh)))
			.andExpect(jsonPath("$.needsAttention").value(true));
		action(id, 4, "ACCEPT", "Đã nhận ca", "\"actorId\":\"%d\"".formatted(this.tung)).andExpect(status().isOk())
			.andExpect(jsonPath("$.work.assigneeId").value(Long.toString(this.tung)))
			.andExpect(jsonPath("$.work.remindOn").value(this.today.plusDays(2).toString()));
		action(id, 5, "COMPLETE", "Ghi đã nhận", "\"actorId\":\"%d\"".formatted(this.hung)).andExpect(status().isOk());
		action(id, 6, "REOPEN", "Chưa nhận", "\"actorId\":\"%d\"".formatted(this.hung)).andExpect(status().isOk())
			.andExpect(jsonPath("$.work.status").value("IN_PROGRESS"))
			.andExpect(jsonPath("$.work.dueOn").value(this.today.plusDays(3).toString()));
		action(id, 6, "NOTE", "Ghi từ màn cũ", "\"nextStep\":\"Kiểm lại\"").andExpect(status().isConflict());
		this.mvc.perform(asA(get("/work-items/" + id + "/events"))).andExpect(status().isOk())
			.andExpect(jsonPath("$[5].action").value("COMPLETE")).andExpect(jsonPath("$[6].action").value("REOPEN"));
		this.mvc.perform(asB(get("/work-items/" + id))).andExpect(status().isNotFound());
	}

	@Test
	void anArrivalClosesFromActualHandoverAndKeepsItsId() throws Exception {
		long stay = planned(this.room, this.binh, this.today.minusDays(2), this.today.plusDays(3));
		String response = body(get("/work-items").param("source", "ARRIVAL:" + stay));
		String workId = JsonPath.read(response, "$.items[0].work.id");
		checkIn(stay, this.today, "[]").andExpect(status().isCreated());
		this.mvc.perform(asA(get("/work-items").param("source", "ARRIVAL:" + stay).param("includeClosed", "true")))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items[0].work.id").value(workId))
			.andExpect(jsonPath("$.items[0].work.status").value("DONE"))
			.andExpect(jsonPath("$.items[0].work.resolvedOn").value(this.today.toString()));
	}

	@Test
	void openPreparationStaysInThePriorityQueueEvenBeforeItsDeadline() throws Exception {
		String prep = body(write("/places/" + this.room + "/prep", """
				{"reason":"Thay lõi khóa","assigneeId":"%d","dueOn":"%s"}
				""".formatted(this.tung, this.today.plusDays(3))).andExpect(status().isCreated()));
		String prepId = JsonPath.read(prep, "$.id");
		String response = body(get("/work-items").param("source", "PLACE_PREP:" + prepId).param("attention", "true"));
		String workId = JsonPath.read(response, "$.items[0].work.id");
		action(workId, 1, "SNOOZE", "Chờ phản hồi",
				"\"remindOn\":\"%s\",\"nextStep\":\"Kiểm tra lại\"".formatted(this.today.plusDays(1)))
			.andExpect(status().isConflict());
	}

	@Test
	void priorityOrdersTheRoomBlockerAndShiftKeepsItsScopeAndLatestEvidence() throws Exception {
		long other = place(null, "Phòng 305", 2);
		String overdue = createPlaceWork(this.room, "Thu hồi ấm", -1);
		String dueToday = createPlaceWork(this.room, "Gọi người ở", 0);
		String transfer = createPlaceWork(this.room, "Giao chìa khóa", 3);
		String blocker = createPlaceWork(this.room, "Thay khóa cửa", 6);
		createPlaceWork(other, "Việc của phòng khác", -2);
		String blocked = body(action(blocker, 1, "BLOCK", "Không mở được cửa", "\"placeId\":\"%d\"".formatted(this.room))
			.andExpect(status().isOk()));
		String prep = JsonPath.read(blocked, "$.work.blockingPrepId");
		action(blocker, 2, "NOTE", "Đã hẹn thợ", "\"nextStep\":\"Thay khóa sáng mai\",\"actorId\":\"%d\"".formatted(this.binh))
			.andExpect(status().isOk());
		action(transfer, 1, "OFFER", "Đổi ca", "\"assigneeId\":\"%d\"".formatted(this.tung)).andExpect(status().isOk());
		String room = Long.toString(this.room);
		this.mvc.perform(asA(get("/work-items").param("attention", "true").param("placeId", room)))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(4))
			.andExpect(jsonPath("$.items[0].work.id").value(blocker)).andExpect(jsonPath("$.items[1].work.id").value(overdue))
			.andExpect(jsonPath("$.items[2].work.id").value(dueToday)).andExpect(jsonPath("$.items[3].work.id").value(transfer));
		this.mvc.perform(asA(get("/work-items").param("source", "PLACE_PREP:" + prep).param("q", "thay khoa").param("shiftOn", this.today.toString())))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1))
			.andExpect(jsonPath("$.items[0].work.id").value(blocker)).andExpect(jsonPath("$.items[0].placeName").value("Phòng 201"))
			.andExpect(jsonPath("$.items[0].evidenceNote").value("Đã hẹn thợ")).andExpect(jsonPath("$.items[0].evidenceActor").value("Bình"));
		action(overdue, 1, "COMPLETE", "Đã nhận lại", "\"actorId\":\"%d\"".formatted(this.hung)).andExpect(status().isOk());
		this.mvc.perform(asA(get("/work-items").param("closedOnly", "true").param("placeId", room)))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1)).andExpect(jsonPath("$.items[0].work.id").value(overdue));
	}

	private String createPlaceWork(long place, String title, int days) throws Exception {
		return JsonPath.read(body(write("/work-items", """
				{"title":"%s","subjectType":"PLACE","subjectId":"%d","assigneeId":"%d","expectedResult":"Xác nhận",
				 "dueOn":"%s"}
				""".formatted(title, place, this.binh, this.today.plusDays(days))).andExpect(status().isCreated())), "$.work.id");
	}

	private ResultActions action(String id, int version, String action, String reason, String extra) throws Exception {
		return write("/work-items/" + id + "/actions", """
				{"version":%d,"action":"%s","reason":"%s",%s}
				""".formatted(version, action, reason, extra));
	}

	private ResultActions write(String path, String data) throws Exception {
		return this.mvc.perform(asA(post(path)).contentType(MediaType.APPLICATION_JSON).content(data));
	}

}
