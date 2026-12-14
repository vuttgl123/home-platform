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

	private ResultActions action(String id, int version, String action, String reason, String extra) throws Exception {
		return write("/work-items/" + id + "/actions", """
				{"version":%d,"action":"%s","reason":"%s",%s}
				""".formatted(version, action, reason, extra));
	}

	private ResultActions write(String path, String data) throws Exception {
		return this.mvc.perform(asA(post(path)).contentType(MediaType.APPLICATION_JSON).content(data));
	}

}
