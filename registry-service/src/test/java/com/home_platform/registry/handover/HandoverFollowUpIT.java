package com.home_platform.registry.handover;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Theo dõi chênh lệch và đính chính biên bản (spec Đợt 13, H9, H10). */
class HandoverFollowUpIT extends HandoverTestData {

	private long mai;

	@BeforeEach
	void manager() {
		this.mai = person("Mai");
	}

	@Test
	void followUpAndResolve() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);
		checkOut(stay, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 1, "outcome": "MISSING"}, {"baselineLineId": "%s", "qty": 1}]"""
			.formatted(baseline.get(0), baseline.get(1))).andExpect(status().isCreated());
		String handovers = body(get("/occupancies/" + stay + "/handovers"));
		String keys = JsonPath.read(handovers, "$[1].lines[0].id");
		String kettle = JsonPath.read(handovers, "$[1].lines[1].id");
		int version = JsonPath.read(handovers, "$[1].lines[0].version");

		followUp(keys, version, """
				"assigneeId": "%d", "dueOn": "%s", "note": "Gọi thợ khóa\"""".formatted(this.tung, this.today.plusDays(2)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.assigneeName").value("Tùng"))
			.andExpect(jsonPath("$.dueOn").value(this.today.plusDays(2).toString()))
			.andExpect(jsonPath("$.followNote").value("Gọi thợ khóa"));
		resolve(keys, version + 1, this.today).andExpect(status().isOk())
			.andExpect(jsonPath("$.followStatus").value("RESOLVED"))
			.andExpect(jsonPath("$.resolution").value("Đã thay lõi khóa"))
			.andExpect(jsonPath("$.resolvedByName").value("Mai"))
			.andExpect(jsonPath("$.resolvedOn").value(this.today.toString()))
			.andExpect(jsonPath("$.outcome").value("MISSING"))
			.andExpect(jsonPath("$.qty").value(1));
		resolve(keys, version + 2, this.today).andExpect(status().isConflict());
		resolve(kettle, 1, this.today).andExpect(status().isConflict());
		followUp(kettle, 1, "\"note\": \"x\"").andExpect(status().isConflict());
	}

	@Test
	void resolveRules() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);
		checkOut(stay, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 1, "outcome": "DAMAGED"}, {"baselineLineId": "%s", "qty": 1}]"""
			.formatted(baseline.get(0), baseline.get(1))).andExpect(status().isCreated());
		String keys = JsonPath.read(body(get("/occupancies/" + stay + "/handovers")), "$[1].lines[0].id");
		resolve(keys, 1, this.today.plusDays(1)).andExpect(status().isBadRequest());
		this.mvc.perform(asA(post("/handover-lines/" + keys + "/resolve")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": 1, \"resolvedOn\": \"%s\", \"resolution\": \" \"}".formatted(this.today)))
			.andExpect(status().isBadRequest());
		resolve(keys, 7, this.today).andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("VERSION_CONFLICT"));
	}

	@Test
	void correctionKeepsTheConfirmedContent() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);
		checkOut(stay, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 2}, {"baselineLineId": "%s", "qty": 0, "outcome": "UNVERIFIED"}]"""
			.formatted(baseline.get(0), baseline.get(1))).andExpect(status().isCreated());
		String handovers = body(get("/occupancies/" + stay + "/handovers"));
		String checkOutId = JsonPath.read(handovers, "$[1].id");
		int version = JsonPath.read(handovers, "$[1].version");
		String kettle = JsonPath.read(handovers, "$[1].lines[1].id");

		correct(checkOutId, version, null, "[{\"id\": \"%s\", \"qty\": 1, \"outcome\": \"OK\"}]".formatted(kettle))
			.andExpect(status().isBadRequest());
		correct(checkOutId, version, "Tìm thấy ấm trong tủ", """
				[{"id": "%s", "qty": 1, "outcome": "OK"}]""".formatted(kettle))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.version").value(version + 1))
			.andExpect(jsonPath("$.lines[0].qty").value(2))
			.andExpect(jsonPath("$.lines[1].qty").value(1))
			.andExpect(jsonPath("$.lines[1].outcome").value("OK"))
			.andExpect(jsonPath("$.lines[1].followStatus").doesNotExist())
			.andExpect(jsonPath("$.lines[1].label").value("Ấm siêu tốc"));

		String events = body(get("/occupancies/" + stay + "/events"));
		List<String> kinds = JsonPath.read(events, "$[*].kind");
		assertThat(kinds.getLast()).isEqualTo("HANDOVER_CORRECTED");
		assertThat(JsonPath.<String>read(events, "$[-1].reason")).isEqualTo("Tìm thấy ấm trong tủ");
		assertThat(JsonPath.<Integer>read(events, "$[-1].detail.lines[1].qty")).isZero();
		assertThat(JsonPath.<String>read(events, "$[-1].detail.lines[1].outcome")).isEqualTo("UNVERIFIED");
		assertThat(JsonPath.<String>read(events, "$[-1].handoverId")).isEqualTo(checkOutId);

		correct(checkOutId, version + 1, "Mục lạ", "[{\"id\": \"%s\", \"qty\": 1}]".formatted(baseline.get(0)))
			.andExpect(status().isBadRequest());
	}

	@Test
	void draftIsNotCorrected() throws Exception {
		long stay = planned(this.room, this.binh, this.today, this.today.plusDays(3));
		String draft = body(this.mvc.perform(asA(put("/occupancies/" + stay + "/handovers/CHECK_IN/draft"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"lines\": [{\"label\": \"Chìa\", \"qty\": 1}]}")).andExpect(status().isOk()));
		correct(JsonPath.read(draft, "$.id"), 1, "Sửa", "[]").andExpect(status().isConflict());
	}

	@Test
	void correctionReopensAFollowUp() throws Exception {
		long stay = activeWithKeysAndKettle();
		List<String> baseline = baselineLineIds(stay);
		checkOut(stay, this.today, this.today, """
				[{"baselineLineId": "%s", "qty": 2}, {"baselineLineId": "%s", "qty": 1}]"""
			.formatted(baseline.get(0), baseline.get(1))).andExpect(status().isCreated());
		String handovers = body(get("/occupancies/" + stay + "/handovers"));
		String keys = JsonPath.read(handovers, "$[1].lines[0].id");
		correct(JsonPath.read(handovers, "$[1].id"), JsonPath.read(handovers, "$[1].version"), "Đếm lại",
				"[{\"id\": \"%s\", \"qty\": 1, \"outcome\": \"MISSING\"}, {\"label\": \"Remote\", \"qty\": 1}]"
					.formatted(keys))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.lines[0].followStatus").value("OPEN"))
			.andExpect(jsonPath("$.lines[2].label").value("Remote"))
			.andExpect(jsonPath("$.lines[2].outcome").value("EXTRA"));
	}

	private ResultActions followUp(String lineId, int version, String fields) throws Exception {
		return this.mvc.perform(asA(put("/handover-lines/" + lineId + "/follow-up"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d, %s}".formatted(version, fields)));
	}

	private ResultActions resolve(String lineId, int version, LocalDate on) throws Exception {
		return this.mvc.perform(asA(post("/handover-lines/" + lineId + "/resolve"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"version": %d, "resolvedOn": "%s", "resolution": "Đã thay lõi khóa", "resolvedById": "%d"}"""
				.formatted(version, on, this.mai)));
	}

	private ResultActions correct(String handoverId, int version, String reason, String lines) throws Exception {
		String reasonJson = (reason != null) ? "\"" + reason + "\"" : "null";
		return this.mvc.perform(asA(post("/handovers/" + handoverId + "/correct"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d, \"reason\": %s, \"lines\": %s}".formatted(version, reasonJson, lines)));
	}

}
