package com.home_platform.registry.shift;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.YearMonth;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class OperationsFollowupIT extends HandoverTestData {

	@Test
	void twoDayScheduleShowsEveryOpenBlockerAndTimelineKeepsBothPrepEvents() throws Exception {
		long waiting = planned(this.room, this.binh, this.today.plusDays(1), this.today.plusDays(4));
		String prep = body(write("/places/" + this.room + "/prep", "{\"reason\":\"Thay khóa\"}").andExpect(status().isCreated()));
		String prepId = JsonPath.read(prep, "$.id");
		write("/places/" + this.room + "/prep", "{\"reason\":\"Kiểm tra đèn\"}").andExpect(status().isCreated());
		this.mvc.perform(asA(get("/handover-schedule").param("from", this.today.toString()).param("days", "2")))
			.andExpect(status().isOk()).andExpect(jsonPath("$[0].stayId").value(Long.toString(waiting)))
			.andExpect(jsonPath("$[0].free").value(1)).andExpect(jsonPath("$[0].blockers.length()").value(2));
		write("/place-preps/" + prepId + "/clear", "{\"version\":1,\"clearedOn\":\"" + this.today + "\"}")
			.andExpect(status().isOk());
		this.mvc.perform(asA(get("/handover-schedule").param("from", this.today.toString()).param("days", "2")))
			.andExpect(status().isOk()).andExpect(jsonPath("$[0].blockers[0].reason").value("Kiểm tra đèn"));
		String route = "/places/" + this.room + "/operations-timeline";
		String page = body(this.mvc.perform(asA(get(route).param("group", "PREPARATION").param("limit", "1")))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items[0].kind").value("CLEARED")));
		String cursor = JsonPath.read(page, "$.nextCursor");
		this.mvc.perform(asA(get(route).param("group", "PREPARATION").param("cursor", cursor)))
			.andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(2));
		this.mvc.perform(asB(get(route))).andExpect(status().isNotFound());
	}

	@Test
	void requiredChecklistBlocksCheckInAndRetainsItsTemplateAndSingleIssue() throws Exception {
		String type = JsonPath.read(body(get("/places/" + this.room)), "$.placeTypeId");
		String templatePath = "/place-types/" + type + "/handover-checklist";
		update(templatePath, "{\"version\":0,\"rules\":[{\"label\":\"Đối chiếu chìa\",\"required\":true}]}")
			.andExpect(status().isOk());
		long stay = planned(this.room, this.binh, this.today, this.today.plusDays(2));
		String route = "/occupancies/" + stay + "/readiness-checklist";
		this.mvc.perform(asA(get("/handover-schedule").param("from", this.today.toString()).param("days", "2")))
			.andExpect(status().isOk()).andExpect(jsonPath("$[0].checklistRemaining").value(1));
		checkIn(stay, this.today, "[]").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("CHECKLIST_INCOMPLETE"));
		update(route, "{\"version\":0,\"templateVersion\":1,\"answers\":[{\"position\":0,\"outcome\":\"FAIL\"}]}")
			.andExpect(status().isOk()).andExpect(jsonPath("$.version").value(1));
		String issue = body(write(route + "/0/issue", "{}").andExpect(status().isOk()));
		String prepId = JsonPath.read(issue, "$.steps[0].prepId");
		write(route + "/0/issue", "{}").andExpect(status().isOk()).andExpect(jsonPath("$.steps[0].prepId").value(prepId));
		update(templatePath, "{\"version\":1,\"rules\":[{\"label\":\"Mục áp dụng cho ca mới\",\"required\":true}]}").andExpect(status().isOk());
		update(route, "{\"version\":2,\"templateVersion\":1,\"answers\":[{\"position\":0,\"outcome\":\"PASS\"}]}")
			.andExpect(status().isOk()).andExpect(jsonPath("$.steps[0].label").value("Đối chiếu chìa"));
		this.mvc.perform(asA(get("/handover-schedule").param("from", this.today.toString()).param("days", "2")))
			.andExpect(status().isOk()).andExpect(jsonPath("$[0].checklistRemaining").value(0));
		checkIn(stay, this.today, "[]").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("PLACE_NOT_READY"));
		write("/place-preps/" + prepId + "/clear", "{\"version\":1,\"clearedOn\":\"" + this.today + "\"}").andExpect(status().isOk());
		checkIn(stay, this.today, "[]").andExpect(status().isCreated());
	}

	@Test
	void workCostTotalsIncludeDirectSpendingAndNeverCountLinkedMaintenanceTwice() throws Exception {
		long item = item(this.room, "Khóa phòng");
		String body = body(write("/work-items", """
				{"title":"Thay khóa","subjectType":"PLACE","subjectId":"%d","assigneeId":"%d",
				 "expectedResult":"Khóa hoạt động","dueOn":"%s"}
				""".formatted(this.room, this.hung, this.today)).andExpect(status().isCreated()));
		String work = JsonPath.read(body, "$.work.id");
		String repair = body(write("/maintenance", """
				{"itemId":"%d","kind":"REPAIR","doneOn":"%s","work":"Thay lõi khóa","cost":"180000"}
				""".formatted(item, this.today)).andExpect(status().isCreated()));
		String maintenance = JsonPath.read(repair, "$.id");
		String route = "/work-items/" + work + "/cost";
		update(route, """
				{"version":0,"estimate":"225000","actual":"20000","spentOn":"%s"}
				""".formatted(this.today)).andExpect(status().isOk());
		String month = YearMonth.from(this.today).toString();
		this.mvc.perform(asA(get("/costs/timeline").param("rootId", Long.toString(this.room)).param("from", month).param("to", month)))
			.andExpect(status().isOk()).andExpect(jsonPath("$.totals.operation").value("20000"));
		update(route, "{\"version\":1,\"estimate\":\"225000\",\"maintenanceId\":\"" + maintenance + "\"}")
			.andExpect(status().isOk()).andExpect(jsonPath("$.actual").value("180000"));
		this.mvc.perform(asA(get("/costs/timeline").param("rootId", Long.toString(this.room)).param("from", month).param("to", month)))
			.andExpect(status().isOk()).andExpect(jsonPath("$.totals.total").value("180000"));
		update(route, "{\"version\":1,\"estimate\":\"225000\"}").andExpect(status().isConflict());
		this.mvc.perform(asB(get(route))).andExpect(status().isNotFound());
	}

	private ResultActions write(String path, String body) throws Exception {
		return this.mvc.perform(asA(post(path)).contentType(MediaType.APPLICATION_JSON).content(body));
	}

	private ResultActions update(String path, String body) throws Exception {
		return this.mvc.perform(asA(put(path)).contentType(MediaType.APPLICATION_JSON).content(body));
	}
}
