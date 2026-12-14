package com.home_platform.registry.prep;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Điều kiện "Cần chuẩn bị" của địa điểm (spec Đợt 13, H10). */
class PlacePrepIT extends HandoverTestData {

	@Test
	void checkInWaitsForPreparedPlace() throws Exception {
		long stay = planned(this.room, this.binh, this.today.minusDays(3), this.today.plusDays(3));
		checkIn(stay, this.today.minusDays(3), "[]").andExpect(status().isCreated());
		long next = planned(this.room, this.hung, this.today, this.today.plusDays(5));
		checkOut(stay, this.today, this.today, "[]", ", \"prep\": {\"reason\": \"Thiếu chìa cửa\"}")
			.andExpect(status().isCreated());

		String preps = body(get("/places/" + this.room + "/prep"));
		this.mvc.perform(asA(get("/places/" + this.room + "/prep")))
			.andExpect(jsonPath("$", hasSize(1)))
			.andExpect(jsonPath("$[0].reason").value("Thiếu chìa cửa"))
			.andExpect(jsonPath("$[0].clearedOn").doesNotExist());
		checkIn(next, this.today, "[]").andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("PLACE_NOT_READY"));

		String second = body(addPrep("Sơn lại tường", this.today.plusDays(1)).andExpect(status().isCreated())
			.andExpect(jsonPath("$.assigneeName").value("Tùng")));
		clear(JsonPath.read(preps, "$[0].id"), JsonPath.read(preps, "$[0].version"), this.today)
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.clearedOn").value(this.today.toString()))
			.andExpect(jsonPath("$.clearedByName").value("Hùng"));
		checkIn(next, this.today, "[]").andExpect(status().isConflict());
		clear(JsonPath.read(second, "$.id"), JsonPath.read(second, "$.version"), this.today)
			.andExpect(status().isOk());
		checkIn(next, this.today, "[]").andExpect(status().isCreated());
	}

	@Test
	void clearRules() throws Exception {
		String first = body(addPrep("Thay bóng đèn", null).andExpect(status().isCreated()));
		String second = body(addPrep("Dọn vệ sinh", null).andExpect(status().isCreated()));
		String firstId = JsonPath.read(first, "$.id");
		clear(firstId, 1, this.today).andExpect(status().isOk());
		clear(firstId, 2, this.today).andExpect(status().isConflict());
		clear(JsonPath.read(second, "$.id"), 1, this.today.plusDays(1)).andExpect(status().isBadRequest());
		addPrep(" ", null).andExpect(status().isBadRequest());

		this.mvc.perform(asA(get("/places/" + this.room + "/prep"))).andExpect(jsonPath("$", hasSize(1)));
		this.mvc.perform(asA(get("/places/" + this.room + "/prep")).param("all", "true"))
			.andExpect(jsonPath("$", hasSize(2)));
	}

	private ResultActions addPrep(String reason, LocalDate dueOn) throws Exception {
		String dueJson = (dueOn != null) ? "\"" + dueOn + "\"" : "null";
		return this.mvc.perform(asA(post("/places/" + this.room + "/prep")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"reason\": \"%s\", \"dueOn\": %s, \"assigneeId\": \"%d\"}".formatted(reason, dueJson,
					this.tung)));
	}

	private ResultActions clear(String prepId, int version, LocalDate on) throws Exception {
		return this.mvc.perform(asA(post("/place-preps/" + prepId + "/clear")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d, \"clearedOn\": \"%s\", \"note\": \"Xong\", \"clearedById\": \"%d\"}"
				.formatted(version, on, this.hung)));
	}

}
