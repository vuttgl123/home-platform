package com.home_platform.registry.todo;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Việc cần làm của lượt cư trú và bàn giao (spec Đợt 13, H13). */
class StayTodoIT extends HandoverTestData {

	@Test
	void arrivalShowsSevenDaysAheadAndWhenOverdue() throws Exception {
		long other = place(null, "Phòng 305", 2);
		long soon = planned(this.room, this.binh, this.today.plusDays(7), this.today.plusDays(9));
		planned(this.room, this.hung, this.today.plusDays(8), this.today.plusDays(9));
		long late = planned(other, this.tung, this.today.minusDays(3), this.today.plusDays(3));

		todos("ARRIVAL").andExpect(jsonPath("$.items[*].key", contains("ARRIVAL:" + late, "ARRIVAL:" + soon)))
			.andExpect(jsonPath("$.items[0].dueOn").value(this.today.minusDays(3).toString()))
			.andExpect(jsonPath("$.items[0].subjectType").value("STAY"))
			.andExpect(jsonPath("$.items[0].subjectId").value(String.valueOf(late)))
			.andExpect(jsonPath("$.items[0].subjectName").value("Tùng"))
			.andExpect(jsonPath("$.items[0].context").value("Phòng 305"));
		checkIn(late, this.today, "[]").andExpect(status().isCreated());
		todos("ARRIVAL").andExpect(jsonPath("$.items[*].key", contains("ARRIVAL:" + soon)));
	}

	@Test
	void moveOutCoversActiveStaysUntilConfirmed() throws Exception {
		long overdue = planned(this.room, this.binh, this.today.minusDays(5), this.today.minusDays(2));
		checkIn(overdue, this.today.minusDays(5), "[]").andExpect(status().isCreated());
		long recordedSoon = occupancy(place(null, "Phòng 102", 2), this.hung, this.today.minusDays(10),
				this.today.plusDays(10));
		occupancy(place(null, "Phòng 103", 2), this.tung, this.today.minusDays(10), this.today.minusDays(1));
		long longStay = planned(place(null, "Phòng 104", 2), this.tung, this.today.minusDays(1),
				this.today.plusDays(40));
		checkIn(longStay, this.today.minusDays(1), "[]").andExpect(status().isCreated());

		todos("MOVE_OUT")
			.andExpect(jsonPath("$.items[*].key", contains("MOVE_OUT:" + overdue, "MOVE_OUT:" + recordedSoon)))
			.andExpect(jsonPath("$.items[0].dueOn").value(this.today.minusDays(2).toString()))
			.andExpect(jsonPath("$.items[0].subjectType").value("STAY"));
		this.mvc.perform(asA(post("/occupancies/" + longStay + "/report-return")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d, \"note\": \"Đã dọn\"}".formatted(versionOf(longStay))))
			.andExpect(status().isOk());
		todos("MOVE_OUT").andExpect(jsonPath("$.items[*].key", hasItem("MOVE_OUT:" + longStay)));

		checkOut(overdue, this.today, this.today, "[]").andExpect(status().isCreated());
		todos("MOVE_OUT").andExpect(jsonPath("$.items[*].key", not(hasItem("MOVE_OUT:" + overdue))));
	}

	@Test
	void reviewDocumentIssuePrepAppear() throws Exception {
		Opened opened = openEverything();
		todos("STAY_REVIEW").andExpect(jsonPath("$.items[*].key", contains("STAY_REVIEW:" + opened.stay)))
			.andExpect(jsonPath("$.items[0].dueOn").value(this.today.toString()));
		todos("DOCUMENT").andExpect(jsonPath("$.items[*].key", contains("DOCUMENT:" + opened.document)))
			.andExpect(jsonPath("$.items[0].subjectType").value("STAY"))
			.andExpect(jsonPath("$.items[0].subjectId").value(String.valueOf(opened.stay)))
			.andExpect(jsonPath("$.items[0].dueOn").value(this.today.plusDays(20).toString()))
			.andExpect(jsonPath("$.items[0].context", containsString("Hợp đồng")));
		todos("HANDOVER_ISSUE").andExpect(jsonPath("$.items[*].key", contains("HANDOVER_ISSUE:" + opened.line)))
			.andExpect(jsonPath("$.items[0].subjectType").value("STAY"))
			.andExpect(jsonPath("$.items[0].subjectId").value(String.valueOf(opened.leftStay)))
			.andExpect(jsonPath("$.items[0].dueOn").value(this.today.toString()))
			.andExpect(jsonPath("$.items[0].context", containsString("Chìa khóa")))
			.andExpect(jsonPath("$.items[0].context", containsString("chưa giao người")));
		todos("PLACE_PREP").andExpect(jsonPath("$.items[*].key", contains("PLACE_PREP:" + opened.prep)))
			.andExpect(jsonPath("$.items[0].subjectType").value("PLACE"))
			.andExpect(jsonPath("$.items[0].subjectName").value("Phòng 305"))
			.andExpect(jsonPath("$.items[0].context").value("Thay lõi khóa"));
	}

	@Test
	void replacedDocumentAndResolvedIssueDisappear() throws Exception {
		Opened opened = openEverything();
		this.mvc.perform(asA(post("/stay-documents/" + opened.document + "/renew")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"docType\": \"Hợp đồng\", \"validUntil\": \"%s\"}".formatted(this.today.plusDays(200))))
			.andExpect(status().isCreated());
		this.mvc.perform(asA(post("/handover-lines/" + opened.line + "/resolve")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": 1, \"resolvedOn\": \"%s\", \"resolution\": \"Đã làm chìa mới\"}"
				.formatted(this.today)))
			.andExpect(status().isOk());
		this.mvc.perform(asA(post("/place-preps/" + opened.prep + "/clear")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": 1, \"clearedOn\": \"%s\"}".formatted(this.today)))
			.andExpect(status().isOk());
		todos("DOCUMENT").andExpect(jsonPath("$.items", empty()));
		todos("HANDOVER_ISSUE").andExpect(jsonPath("$.items", empty()));
		todos("PLACE_PREP").andExpect(jsonPath("$.items", empty()));
	}

	/** Một lượt đang ở có mốc xem lại hôm nay và hợp đồng hết hạn sau 20 ngày; một lượt đã trả thiếu chìa. */
	private Opened openEverything() throws Exception {
		long stay = planned(this.room, this.binh, this.today.minusDays(1), this.today.plusDays(60));
		checkIn(stay, this.today.minusDays(1), "[]").andExpect(status().isCreated());
		this.mvc.perform(asA(post("/occupancies/" + stay + "/contact")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d, \"note\": \"Hẹn gia hạn\", \"reviewOn\": \"%s\"}"
				.formatted(versionOf(stay), this.today)))
			.andExpect(status().isOk());
		String document = JsonPath.read(body(this.mvc.perform(asA(post("/occupancies/" + stay + "/documents"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"docType\": \"Hợp đồng\", \"refNo\": \"HĐ-01\", \"validUntil\": \"%s\"}"
				.formatted(this.today.plusDays(20))))
			.andExpect(status().isCreated())), "$.id");

		long other = place(null, "Phòng 305", 2);
		long left = planned(other, this.hung, this.today.minusDays(5), this.today.plusDays(5));
		checkIn(left, this.today.minusDays(5), "[{\"label\": \"Chìa khóa\", \"qty\": 1}]")
			.andExpect(status().isCreated());
		List<String> baseline = baselineLineIds(left);
		checkOut(left, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 0, "outcome": "MISSING"}]""".formatted(baseline.get(0)),
				", \"prep\": {\"reason\": \"Thay lõi khóa\"}")
			.andExpect(status().isCreated());
		String handovers = body(get("/occupancies/" + left + "/handovers"));
		String line = JsonPath.read(handovers, "$[1].lines[0].id");
		String prep = JsonPath.read(body(get("/places/" + other + "/prep")), "$[0].id");
		return new Opened(stay, document, left, line, prep);
	}

	private ResultActions todos(String kind) throws Exception {
		return this.mvc.perform(asA(get("/todos")).param("kind", kind)).andExpect(status().isOk());
	}

	private record Opened(long stay, String document, long leftStay, String line, String prep) {
	}

}
