package com.home_platform.registry.occupancy;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Đổi kế hoạch của lượt và luật của form cũ với lượt có quản lý (spec Đợt 13, H7, H8). */
class StayChangeIT extends HandoverTestData {

	@Test
	void rescheduleKeepsTheOldPlan() throws Exception {
		long stay = planned(this.room, this.binh, this.today.plusDays(1), this.today.plusDays(5));
		change(stay, "reschedule", """
				"plannedStartDate": "%s", "plannedEndDate": "%s", "reason": "Khách đổi ngày bay\""""
			.formatted(this.today.plusDays(2), this.today.plusDays(5)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.plannedStartDate").value(this.today.plusDays(2).toString()))
			.andExpect(jsonPath("$.startDate").value(this.today.plusDays(2).toString()));
		String events = body(get("/occupancies/" + stay + "/events"));
		assertThat(JsonPath.<String>read(events, "$[1].kind")).isEqualTo("RESCHEDULED");
		assertThat(JsonPath.<String>read(events, "$[1].fromStart")).isEqualTo(this.today.plusDays(1).toString());
		assertThat(JsonPath.<String>read(events, "$[1].toStart")).isEqualTo(this.today.plusDays(2).toString());
		assertThat(JsonPath.<String>read(events, "$[1].reason")).isEqualTo("Khách đổi ngày bay");

		long full = place(null, "Phòng 305", 1);
		planned(full, this.hung, this.today, this.today.plusDays(10));
		change(stay, "reschedule", """
				"placeId": "%d", "plannedStartDate": "%s", "plannedEndDate": "%s", "reason": "Đổi phòng\""""
			.formatted(full, this.today.plusDays(2), this.today.plusDays(5)))
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("OVER_CAPACITY"));
		this.mvc.perform(asA(get("/occupancies/" + stay)))
			.andExpect(jsonPath("$.placeId").value(String.valueOf(this.room)))
			.andExpect(jsonPath("$.plannedStartDate").value(this.today.plusDays(2).toString()));
		change(stay, "reschedule", """
				"plannedStartDate": "%s", "plannedEndDate": "%s", "reason": " \""""
			.formatted(this.today.plusDays(3), this.today.plusDays(5))).andExpect(status().isBadRequest());
	}

	@Test
	void extendChecksOnlyTheAddedDays() throws Exception {
		long single = place(null, "Phòng 102", 1);
		long stay = planned(single, this.binh, this.today.minusDays(1), this.today.plusDays(3));
		checkIn(stay, this.today.minusDays(1), "[]").andExpect(status().isCreated());
		planned(single, this.hung, this.today.plusDays(5), this.today.plusDays(8));

		change(stay, "extend", "\"plannedEndDate\": \"%s\", \"reason\": \"Chờ giấy tờ\"".formatted(this.today.plusDays(4)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.plannedEndDate").value(this.today.plusDays(4).toString()))
			.andExpect(jsonPath("$.endDate").value(this.today.plusDays(4).toString()));
		change(stay, "extend", "\"plannedEndDate\": \"%s\", \"reason\": \"Ở thêm\"".formatted(this.today.plusDays(6)))
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("OVER_CAPACITY"));
		String events = body(get("/occupancies/" + stay + "/events"));
		assertThat(JsonPath.<String>read(events, "$[-1].kind")).isEqualTo("EXTENDED");
		assertThat(JsonPath.<String>read(events, "$[-1].fromEnd")).isEqualTo(this.today.plusDays(3).toString());
	}

	@Test
	void contactSetsAReview() throws Exception {
		long stay = planned(this.room, this.binh, this.today.plusDays(3), this.today.plusDays(6));
		change(stay, "contact", "\"note\": \"Gọi không nghe máy\", \"reviewOn\": \"%s\"".formatted(this.today))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.reviewOn").value(this.today.toString()))
			.andExpect(jsonPath("$.warnings", hasItem("REVIEW_DUE")));
		String events = body(get("/occupancies/" + stay + "/events"));
		assertThat(JsonPath.<String>read(events, "$[-1].kind")).isEqualTo("CONTACT");
		assertThat(JsonPath.<String>read(events, "$[-1].reason")).isEqualTo("Gọi không nghe máy");
		assertThat(JsonPath.<String>read(events, "$[-1].reviewOn")).isEqualTo(this.today.toString());
		change(stay, "contact", "\"note\": \" \"").andExpect(status().isBadRequest());
	}

	@Test
	void reportReturnWarns() throws Exception {
		long stay = activeWithKeysAndKettle();
		change(stay, "report-return", "\"note\": \"Đã dọn đồ, chìa để ở lễ tân\"")
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.stage").value("ACTIVE"))
			.andExpect(jsonPath("$.warnings", hasItem("RETURN_PENDING")))
			.andExpect(jsonPath("$.returnReportedAt").exists())
			.andExpect(jsonPath("$.returnNote").value("Đã dọn đồ, chìa để ở lễ tân"));
		long waiting = planned(this.room, this.hung, this.today, this.today.plusDays(2));
		change(waiting, "report-return", "\"note\": null").andExpect(status().isConflict());
	}

	@Test
	void cancelFreesTheSlotAndReinstateChecksAgain() throws Exception {
		long single = place(null, "Phòng 103", 1);
		long stay = planned(single, this.binh, this.today.plusDays(1), this.today.plusDays(5));
		change(stay, "cancel", "\"reason\": \"Khách báo không đến\"")
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.stage").value("CANCELLED"))
			.andExpect(jsonPath("$.status").value("CANCELLED"));
		this.mvc.perform(asA(get("/places/" + single + "/capacity-check"))
			.param("startDate", this.today.plusDays(1).toString())
			.param("endDate", this.today.plusDays(5).toString())).andExpect(jsonPath("$.peak").value(0));

		planned(single, this.hung, this.today.plusDays(2), this.today.plusDays(4));
		change(stay, "reinstate", "\"reason\": \"Hủy nhầm\"").andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("OVER_CAPACITY"));
		change(stay, "reinstate", "\"reason\": \"Hủy nhầm\", \"overCapacityReason\": \"Ở ghép tạm hai đêm\"")
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.stage").value("PLANNED"));
		String events = body(get("/occupancies/" + stay + "/events"));
		assertThat(JsonPath.<List<String>>read(events, "$[*].kind")).containsExactly("PLANNED", "CANCELLED",
				"REINSTATED");
		assertThat(JsonPath.<String>read(events, "$[2].reason")).isEqualTo("Hủy nhầm");
		assertThat(JsonPath.<String>read(events, "$[2].detail.overCapacityReason")).isEqualTo("Ở ghép tạm hai đêm");

		long active = activeWithKeysAndKettle();
		change(active, "cancel", "\"reason\": \"Thử\"").andExpect(status().isConflict());
	}

	@Test
	void moveLinksTwoStays() throws Exception {
		long a = activeWithKeysAndKettle();
		long other = place(null, "Phòng 305", 2);
		String moved = body(change(a, "move", """
				"placeId": "%d", "plannedStartDate": "%s", "plannedEndDate": "%s", "leaveOn": "%s",
				"reason": "Phòng 201 hỏng điều hòa\""""
			.formatted(other, this.today.plusDays(1), this.today.plusDays(4), this.today.plusDays(1)))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.stage").value("PLANNED"))
			.andExpect(jsonPath("$.placeId").value(String.valueOf(other)))
			.andExpect(jsonPath("$.previousId").value(String.valueOf(a))));
		long b = Long.parseLong(JsonPath.read(moved, "$.id"));
		this.mvc.perform(asA(get("/occupancies/" + a)))
			.andExpect(jsonPath("$.nextId").value(String.valueOf(b)))
			.andExpect(jsonPath("$.plannedEndDate").value(this.today.plusDays(1).toString()))
			.andExpect(jsonPath("$.endDate").value(this.today.plusDays(1).toString()));
		String events = body(get("/occupancies/" + a + "/events"));
		assertThat(JsonPath.<String>read(events, "$[-1].kind")).isEqualTo("MOVE_PLANNED");

		checkIn(b, this.today, "[]").andExpect(status().isCreated()).andExpect(jsonPath("$.stage").value("ACTIVE"));
		List<String> baseline = baselineLineIds(a);
		checkOut(a, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 2}, {"baselineLineId": "%s", "qty": 1}]"""
			.formatted(baseline.get(0), baseline.get(1))).andExpect(status().isCreated())
			.andExpect(jsonPath("$.stage").value("ENDED"));
		change(b, "move", """
				"placeId": "%d", "plannedStartDate": "%s", "leaveOn": "%s", "reason": "Về chỗ cũ\""""
			.formatted(other, this.today.plusDays(2), this.today.plusDays(2))).andExpect(status().isBadRequest());
	}

	@Test
	void correctFixesActualDates() throws Exception {
		long stay = planned(this.room, this.binh, this.today.minusDays(10), this.today.minusDays(2));
		checkIn(stay, this.today.minusDays(10), "[]").andExpect(status().isCreated());
		checkOut(stay, this.today.minusDays(3), this.today.minusDays(3), "[]").andExpect(status().isCreated());

		change(stay, "correct", "\"endDate\": \"%s\", \"reason\": \"Ghi nhầm ngày\"".formatted(this.today.minusDays(2)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.endDate").value(this.today.minusDays(2).toString()))
			.andExpect(jsonPath("$.stage").value("ENDED"));
		String events = body(get("/occupancies/" + stay + "/events"));
		assertThat(JsonPath.<String>read(events, "$[-1].kind")).isEqualTo("CORRECTED");
		assertThat(JsonPath.<String>read(events, "$[-1].fromEnd")).isEqualTo(this.today.minusDays(3).toString());
		assertThat(JsonPath.<String>read(events, "$[-1].toEnd")).isEqualTo(this.today.minusDays(2).toString());

		occupancy(this.room, this.binh, this.today.minusDays(1), this.today);
		change(stay, "correct", "\"endDate\": \"%s\", \"reason\": \"Sai\"".formatted(this.today.minusDays(1)))
			.andExpect(status().isConflict());
		change(stay, "correct", "\"endDate\": \"%s\", \"reason\": \"Sai\"".formatted(this.today.plusDays(1)))
			.andExpect(status().isBadRequest());
	}

	@Test
	void oldEditsRespectManagedStays() throws Exception {
		long waiting = planned(this.room, this.binh, this.today.plusDays(1), this.today.plusDays(5));
		putOld(waiting, this.today.plusDays(2), this.today.plusDays(5), null).andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("MANAGED_STAY"));
		putOld(waiting, this.today.plusDays(1), this.today.plusDays(5), "Khách quen")
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.note").value("Khách quen"));

		long active = planned(this.room, this.hung, this.today.minusDays(1), this.today.plusDays(2));
		checkIn(active, this.today.minusDays(1), "[]").andExpect(status().isCreated());
		this.mvc.perform(asA(post("/occupancies/" + active + "/end")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d}".formatted(versionOf(active)))).andExpect(status().isConflict());
		this.mvc.perform(asA(delete("/occupancies/" + active)).param("version", String.valueOf(versionOf(active))))
			.andExpect(status().isConflict());
		this.mvc.perform(asA(delete("/occupancies/" + waiting)).param("version", String.valueOf(versionOf(waiting))))
			.andExpect(status().isNoContent());
	}

	private ResultActions change(long stay, String action, String fields) throws Exception {
		return this.mvc.perform(asA(post("/occupancies/" + stay + "/" + action)).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d, %s}".formatted(versionOf(stay), fields)));
	}

	private ResultActions putOld(long stay, LocalDate start, LocalDate end, String note) throws Exception {
		String noteJson = (note != null) ? "\"" + note + "\"" : "null";
		return this.mvc.perform(asA(put("/occupancies/" + stay)).contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"version": %d, "relation": "RESIDENT", "startDate": "%s", "endDate": "%s", "note": %s}"""
				.formatted(versionOf(stay), start, end, noteJson)));
	}

}
