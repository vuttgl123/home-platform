package com.home_platform.registry.handover;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

/** Nhận chỗ, trả chỗ và biên bản (spec Đợt 13, H8, H9). */
class HandoverIT extends HandoverTestData {

	@Test
	void checkInStartsTheStay() throws Exception {
		codeRule("ITEM", 0, "QT", 3, false);
		long fan = item(this.room, "Quạt");
		String fanCode = JsonPath.read(body(get("/items/" + fan)), "$.code");
		long stay = planned(this.room, this.binh, this.today.minusDays(2), this.today.plusDays(3));

		checkIn(stay, this.today.minusDays(1), """
				[{"itemId": "%d", "qty": 1, "condition": "Chạy tốt"}, {"label": "Chìa khóa", "qty": 2}]"""
			.formatted(fan)).andExpect(status().isCreated())
			.andExpect(jsonPath("$.stage").value("ACTIVE"))
			.andExpect(jsonPath("$.startDate").value(this.today.minusDays(1).toString()))
			.andExpect(jsonPath("$.plannedStartDate").value(this.today.minusDays(2).toString()));

		rename(fan, "Quạt trần");
		this.mvc.perform(asA(get("/occupancies/" + stay + "/handovers")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(1)))
			.andExpect(jsonPath("$[0].kind").value("CHECK_IN"))
			.andExpect(jsonPath("$[0].status").value("CONFIRMED"))
			.andExpect(jsonPath("$[0].staffName").value("Hùng"))
			.andExpect(jsonPath("$[0].counterpart").value("Bình"))
			.andExpect(jsonPath("$[0].lines[0].label").value("Quạt"))
			.andExpect(jsonPath("$[0].lines[0].itemCode").value(fanCode))
			.andExpect(jsonPath("$[0].lines[0].condition").value("Chạy tốt"))
			.andExpect(jsonPath("$[0].lines[1].label").value("Chìa khóa"))
			.andExpect(jsonPath("$[0].lines[1].qty").value(2));
		String events = body(get("/occupancies/" + stay + "/events"));
		assertThat(JsonPath.<List<String>>read(events, "$[*].kind")).containsExactly("PLANNED", "CHECKED_IN");
		assertThat(JsonPath.<String>read(events, "$[1].handoverId")).isNotNull();
	}

	@Test
	void checkInRules() throws Exception {
		long stay = planned(this.room, this.binh, this.today.minusDays(5), this.today.minusDays(2));
		checkIn(stay, this.today.plusDays(1), "[]").andExpect(status().isBadRequest());
		checkIn(stay, this.today.minusDays(1), "[]").andExpect(status().isConflict())
			.andExpect(jsonPath("$.detail").value(containsString("Reschedule first")));
		checkIn(stay, this.today.minusDays(3), "[{\"qty\": 1}]").andExpect(status().isBadRequest());
		checkIn(stay, this.today.minusDays(3), "[{\"label\": \"Chìa\", \"qty\": -1}]")
			.andExpect(status().isBadRequest());
		checkIn(stay, this.today.minusDays(3), "[]").andExpect(status().isCreated());
		checkIn(stay, this.today.minusDays(3), "[]").andExpect(status().isConflict());
	}

	@Test
	void overdueActiveHoldsFutureDays() throws Exception {
		long stay = planned(this.room, this.binh, this.today.minusDays(5), this.today.minusDays(1));
		checkIn(stay, this.today.minusDays(5), "[]").andExpect(status().isCreated());

		this.mvc.perform(asA(get("/occupancies/" + stay)))
			.andExpect(jsonPath("$.status").value("CURRENT"))
			.andExpect(jsonPath("$.warnings", hasItem("OVERDUE_RETURN")));
		LocalDate later = this.today.plusDays(30);
		this.mvc.perform(asA(get("/places/" + this.room + "/capacity-check").param("startDate", later.toString())
			.param("endDate", later.toString()))).andExpect(jsonPath("$.peak").value(1));
	}

	@Test
	void checkOutEndsTheStayAndOpensIssues() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);

		checkOut(stay, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 1, "outcome": "MISSING", "assigneeId": "%d", "dueOn": "%s"},
				 {"baselineLineId": "%s", "qty": 0, "outcome": "UNVERIFIED"},
				 {"label": "Ghế nhựa", "qty": 1, "outcome": "EXTRA"}]"""
			.formatted(baseline.get(0), this.tung, this.today.plusDays(1), baseline.get(1)))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.stage").value("ENDED"))
			.andExpect(jsonPath("$.endDate").value(this.today.toString()));

		this.mvc.perform(asA(get("/occupancies/" + stay + "/handovers")))
			.andExpect(jsonPath("$", hasSize(2)))
			.andExpect(jsonPath("$[1].kind").value("CHECK_OUT"))
			.andExpect(jsonPath("$[1].noBaseline").value(false))
			.andExpect(jsonPath("$[1].lastDay").value(this.today.toString()))
			.andExpect(jsonPath("$[1].lines[0].label").value("Chìa khóa"))
			.andExpect(jsonPath("$[1].lines[0].expectedQty").value(2))
			.andExpect(jsonPath("$[1].lines[0].followStatus").value("OPEN"))
			.andExpect(jsonPath("$[1].lines[0].assigneeName").value("Tùng"))
			.andExpect(jsonPath("$[1].lines[1].expectedQty").value(1))
			.andExpect(jsonPath("$[1].lines[1].followStatus").value("OPEN"))
			.andExpect(jsonPath("$[1].lines[2].followStatus").doesNotExist());
		LocalDate tomorrow = this.today.plusDays(1);
		this.mvc.perform(asA(get("/places/" + this.room + "/capacity-check").param("startDate", tomorrow.toString())
			.param("endDate", tomorrow.toString()))).andExpect(jsonPath("$.peak").value(0));
	}

	@Test
	void checkOutMustAccountForEveryCheckInLine() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);
		checkOut(stay, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 2, "outcome": "OK"}]""".formatted(baseline.get(0)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.detail").value("every check-in line must be accounted for"));
		checkOut(stay, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 2}, {"baselineLineId": "%s", "qty": 2},
				 {"baselineLineId": "%s", "qty": 1}]""".formatted(baseline.get(0), baseline.get(0), baseline.get(1)))
			.andExpect(status().isBadRequest());
	}

	@Test
	void checkOutRules() throws Exception {
		long waiting = planned(this.room, this.binh, this.today, this.today.plusDays(3));
		checkOut(waiting, this.today, this.today, "[]").andExpect(status().isConflict());

		long stay = planned(this.room, this.hung, this.today.minusDays(3), this.today.plusDays(3));
		checkIn(stay, this.today.minusDays(2), "[]").andExpect(status().isCreated());
		checkOut(stay, this.today.minusDays(3), this.today, "[]").andExpect(status().isBadRequest());
		checkOut(stay, this.today.plusDays(1), this.today.plusDays(1), "[]").andExpect(status().isBadRequest());
		checkOut(stay, this.today, this.today.minusDays(1), "[]").andExpect(status().isBadRequest());
		checkOut(stay, this.today.minusDays(1), this.today, "[]").andExpect(status().isCreated());
	}

	@Test
	void recordedStayCanBeCheckedOut() throws Exception {
		long stay = occupancy(this.room, this.binh, this.today.minusDays(10), null);
		checkOut(stay, this.today, this.today, "[{\"label\": \"Thẻ từ\", \"qty\": 1}]")
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.stage").value("ENDED"))
			.andExpect(jsonPath("$.endDate").value(this.today.toString()));
		this.mvc.perform(asA(get("/occupancies/" + stay + "/handovers")))
			.andExpect(jsonPath("$[0].kind").value("CHECK_OUT"))
			.andExpect(jsonPath("$[0].noBaseline").value(true));
	}

	@Test
	void draftDoesNotEndTheStay() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);
		String lines = """
				[{"baselineLineId": "%s", "qty": 1, "outcome": "MISSING"}, {"baselineLineId": "%s", "qty": 1}]"""
			.formatted(baseline.get(0), baseline.get(1));

		String draft = body(draft(stay, null, lines).andExpect(status().isOk()));
		this.mvc.perform(asA(get("/occupancies/" + stay)))
			.andExpect(jsonPath("$.stage").value("ACTIVE"))
			.andExpect(jsonPath("$.warnings", hasItem("RETURN_PENDING")));
		this.mvc.perform(asA(get("/occupancies/" + stay + "/handovers")))
			.andExpect(jsonPath("$[1].status").value("DRAFT"))
			.andExpect(jsonPath("$[*].lines[*].followStatus", not(hasItem("OPEN"))));
		draft(stay, 99, lines).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("VERSION_CONFLICT"));
		int draftVersion = JsonPath.read(draft, "$.version");
		draft(stay, draftVersion, lines).andExpect(status().isOk()).andExpect(jsonPath("$.version").value(2));

		checkOut(stay, this.today, this.today, lines).andExpect(status().isCreated());
		this.mvc.perform(asA(get("/occupancies/" + stay + "/handovers")))
			.andExpect(jsonPath("$", hasSize(2)))
			.andExpect(jsonPath("$[*].status", not(hasItem("DRAFT"))));
	}

	@Test
	void draftKeepsWhoFollowsUp() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);
		String lines = """
				[{"baselineLineId": "%s", "qty": 1, "outcome": "MISSING", "assigneeId": "%d", "dueOn": "%s"},
				 {"baselineLineId": "%s", "qty": 1}]"""
			.formatted(baseline.get(0), this.hung, this.today.plusDays(3), baseline.get(1));

		draft(stay, null, lines).andExpect(status().isOk())
			.andExpect(jsonPath("$.lines[0].followStatus").doesNotExist())
			.andExpect(jsonPath("$.lines[0].assigneeId").value(String.valueOf(this.hung)))
			.andExpect(jsonPath("$.lines[0].assigneeName").value("Hùng"))
			.andExpect(jsonPath("$.lines[0].dueOn").value(this.today.plusDays(3).toString()))
			.andExpect(jsonPath("$.lines[1].assigneeId").doesNotExist());
	}

	@Test
	void draftCanBeDiscarded() throws Exception {
		long stay = planned(this.room, this.binh, this.today, this.today.plusDays(3));
		String draft = body(this.mvc.perform(asA(put("/occupancies/" + stay + "/handovers/CHECK_IN/draft"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"handedOn\": \"%s\", \"lines\": [{\"label\": \"Chìa\", \"qty\": 1}]}".formatted(this.today)))
			.andExpect(status().isOk()));
		int version = JsonPath.read(draft, "$.version");
		this.mvc.perform(asA(delete("/occupancies/" + stay + "/handovers/CHECK_IN/draft"))
			.param("version", String.valueOf(version))).andExpect(status().isNoContent());
		this.mvc.perform(asA(get("/occupancies/" + stay + "/handovers"))).andExpect(jsonPath("$", hasSize(0)));
	}

}
