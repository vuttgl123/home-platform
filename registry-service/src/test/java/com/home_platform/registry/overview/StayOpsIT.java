package com.home_platform.registry.overview;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import com.home_platform.registry.handover.HandoverTestData;
import org.junit.jupiter.api.Test;

/** Phần "Vận hành cư trú" của Tổng quan (spec Đợt 13, H15). */
class StayOpsIT extends HandoverTestData {

	@Test
	void stayOpsCountsEachQueue() throws Exception {
		this.mvc.perform(asA(get("/overview")))
			.andExpect(jsonPath("$.stays.arrivingSoon").value(0))
			.andExpect(jsonPath("$.stays.overdueArrivals").value(0))
			.andExpect(jsonPath("$.stays.overdueReturns").value(0))
			.andExpect(jsonPath("$.stays.openIssues").value(0))
			.andExpect(jsonPath("$.stays.placesNeedingPrep").value(0));

		planned(this.room, this.binh, this.today.plusDays(2), this.today.plusDays(5));
		planned(this.room, this.binh, this.today.plusDays(20), this.today.plusDays(25));
		planned(place(null, "Phòng 102", 2), this.hung, this.today.minusDays(2), this.today.plusDays(5));
		long overdue = planned(place(null, "Phòng 103", 2), this.tung, this.today.minusDays(5),
				this.today.minusDays(1));
		checkIn(overdue, this.today.minusDays(5), "[]").andExpect(status().isCreated());
		long lan = person("Lan");
		long left = planned(place(null, "Phòng 104", 2), lan, this.today.minusDays(5), this.today.plusDays(5));
		checkIn(left, this.today.minusDays(5), "[{\"label\": \"Chìa\", \"qty\": 1}, {\"label\": \"Thẻ\", \"qty\": 1}]")
			.andExpect(status().isCreated());
		List<String> baseline = baselineLineIds(left);
		checkOut(left, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 0, "outcome": "MISSING"},
				 {"baselineLineId": "%s", "qty": 1, "outcome": "DAMAGED"}]""".formatted(baseline.get(0), baseline.get(1)),
				", \"prep\": {\"reason\": \"Thay khóa\"}")
			.andExpect(status().isCreated());

		this.mvc.perform(asA(get("/overview")))
			.andExpect(jsonPath("$.stays.arrivingSoon").value(1))
			.andExpect(jsonPath("$.stays.overdueArrivals").value(1))
			.andExpect(jsonPath("$.stays.overdueReturns").value(1))
			.andExpect(jsonPath("$.stays.openIssues").value(2))
			.andExpect(jsonPath("$.stays.placesNeedingPrep").value(1));
	}

}
