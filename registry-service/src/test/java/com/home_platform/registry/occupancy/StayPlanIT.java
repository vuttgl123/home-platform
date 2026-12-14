package com.home_platform.registry.occupancy;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

/** Xếp chỗ và các phép tính đang ở, giữ chỗ (spec Đợt 13, H1, H3–H7). */
class StayPlanIT extends OccupancyTestData {

	@Test
	void planCreatesAWaitingStay() throws Exception {
		long room = place(null, "201", 2);
		long id = idOf(planStay(room, person("Bình"), this.today.plusDays(3), this.today.plusDays(5), null)
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.stage").value("PLANNED"))
			.andExpect(jsonPath("$.status").value("UPCOMING"))
			.andExpect(jsonPath("$.plannedStartDate").value(this.today.plusDays(3).toString()))
			.andExpect(jsonPath("$.plannedEndDate").value(this.today.plusDays(5).toString()))
			.andExpect(jsonPath("$.startDate").value(this.today.plusDays(3).toString()))
			.andExpect(jsonPath("$.warnings", hasSize(0))));

		this.mvc.perform(asA(get("/occupancies/" + id + "/events")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(1)))
			.andExpect(jsonPath("$[0].kind").value("PLANNED"))
			.andExpect(jsonPath("$[0].toStart").value(this.today.plusDays(3).toString()));
	}

	@Test
	void plannedHoldsButDoesNotLive() throws Exception {
		long room = place(null, "201", 1);
		long binh = person("Bình");
		long id = planned(room, binh, this.today.minusDays(2), this.today.plusDays(2));

		this.mvc.perform(asA(get("/people/" + binh))).andExpect(jsonPath("$.currentOccupancies", hasSize(0)));
		capacity(room, this.today, this.today).andExpect(jsonPath("$.peak").value(1));
		this.mvc.perform(asA(get("/occupancies")).param("placeId", String.valueOf(room)))
			.andExpect(jsonPath("$.items", hasSize(0)));
		this.mvc.perform(asA(get("/occupancies")).param("placeId", String.valueOf(room)).param("status", "UPCOMING"))
			.andExpect(jsonPath("$.items", hasSize(1)));
		this.mvc.perform(asA(get("/occupancies/" + id)))
			.andExpect(jsonPath("$.warnings", hasItem("OVERDUE_ARRIVAL")))
			.andExpect(jsonPath("$.warnings", not(hasItem("ARRIVAL_LAPSED"))));
	}

	@Test
	void lapsedPlanStopsHolding() throws Exception {
		long room = place(null, "201", 1);
		long id = planned(room, person("Bình"), this.today.minusDays(5), this.today.minusDays(1));

		this.mvc.perform(asA(get("/occupancies/" + id)))
			.andExpect(jsonPath("$.warnings", hasItem("OVERDUE_ARRIVAL")))
			.andExpect(jsonPath("$.warnings", hasItem("ARRIVAL_LAPSED")));
		capacity(room, this.today, this.today).andExpect(jsonPath("$.peak").value(0));
	}

	@Test
	void overCapacityNeedsAReason() throws Exception {
		long room = place(null, "201", 1);
		occupancy(room, person("An"), this.today, this.today.plusDays(10));
		long binh = person("Bình");

		planStay(room, binh, this.today.plusDays(5), this.today.plusDays(12), null).andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("OVER_CAPACITY"))
			.andExpect(jsonPath("$.peak").value(1))
			.andExpect(jsonPath("$.fullRanges[0].from").value(this.today.plusDays(5).toString()))
			.andExpect(jsonPath("$.fullRanges[0].to").value(this.today.plusDays(10).toString()));
		long id = idOf(planStay(room, binh, this.today.plusDays(5), this.today.plusDays(12), "Giường phụ")
			.andExpect(status().isCreated()));
		this.mvc.perform(asA(get("/occupancies/" + id + "/events")))
			.andExpect(jsonPath("$[0].reason").value("Giường phụ"));
	}

	@Test
	void zeroCapacityRefuses() throws Exception {
		long store = place(null, "Kho", 0);
		long binh = person("Bình");

		planStay(store, binh, this.today, null, "Cần gấp").andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("PLACE_NOT_FOR_STAYS"));
		planStay(place(null, "Phòng chưa đặt", null), binh, this.today, null, null).andExpect(status().isCreated());
	}

	@Test
	void samePersonCannotHoldTwiceAtOnePlace() throws Exception {
		long room = place(null, "201", 3);
		long other = place(null, "305", 3);
		long binh = person("Bình");
		planned(room, binh, this.today.plusDays(1), this.today.plusDays(5));

		planStay(room, binh, this.today.plusDays(4), this.today.plusDays(8), null).andExpect(status().isConflict());
		planStay(other, binh, this.today.plusDays(4), this.today.plusDays(8), null).andExpect(status().isCreated());
	}

	@Test
	void recordedRowsKeepTheirDateMeaning() throws Exception {
		long room = place(null, "201", 1);
		long id = occupancy(room, person("An"), this.today.minusDays(10), this.today.minusDays(1));

		this.mvc.perform(asA(get("/occupancies/" + id)))
			.andExpect(jsonPath("$.stage").value("RECORDED"))
			.andExpect(jsonPath("$.status").value("PAST"))
			.andExpect(jsonPath("$.warnings", hasSize(0)));
		capacity(room, this.today, this.today).andExpect(jsonPath("$.peak").value(0));
	}

	private ResultActions capacity(long placeId, java.time.LocalDate from, java.time.LocalDate to) throws Exception {
		return this.mvc.perform(asA(get("/places/" + placeId + "/capacity-check")).param("startDate", from.toString())
			.param("endDate", to.toString())).andExpect(status().isOk());
	}

}
