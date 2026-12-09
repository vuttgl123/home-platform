package com.home_platform.registry.handover;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;

import com.home_platform.registry.occupancy.OccupancyTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Hàm phụ cho các test bàn giao: một phòng sức chứa 2, người ở Bình, người phụ trách Hùng, thợ Tùng. */
public abstract class HandoverTestData extends OccupancyTestData {

	protected long room;

	protected long binh;

	protected long hung;

	protected long tung;

	@BeforeEach
	void handoverPeople() {
		this.room = place(null, "Phòng 201", 2);
		this.binh = person("Bình");
		this.hung = person("Hùng");
		this.tung = person("Tùng");
	}

	/** Lượt đã nhận chỗ với biên bản nhận 2 chìa khóa và 1 ấm siêu tốc. */
	protected long activeWithKeysAndKettle() throws Exception {
		long stay = planned(this.room, this.binh, this.today.minusDays(3), this.today.plusDays(3));
		checkIn(stay, this.today.minusDays(3), """
				[{"label": "Chìa khóa", "qty": 2}, {"label": "Ấm siêu tốc", "qty": 1}]""")
			.andExpect(status().isCreated());
		return stay;
	}

	protected List<String> baselineLineIds(long stay) throws Exception {
		return JsonPath.read(body(get("/occupancies/" + stay + "/handovers")), "$[0].lines[*].id");
	}

	protected ResultActions checkIn(long stay, LocalDate handedOn, String lines) throws Exception {
		return this.mvc.perform(asA(post("/occupancies/" + stay + "/check-in")).contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"version": %d, "handedOn": "%s", "staffId": "%d", "lines": %s}"""
				.formatted(versionOf(stay), handedOn, this.hung, lines)));
	}

	protected ResultActions checkOut(long stay, LocalDate lastDay, LocalDate handedOn, String lines) throws Exception {
		return checkOut(stay, lastDay, handedOn, lines, "");
	}

	/** Trả chỗ; {@code extra} là các trường JSON thêm, bắt đầu bằng dấu phẩy. */
	protected ResultActions checkOut(long stay, LocalDate lastDay, LocalDate handedOn, String lines, String extra)
			throws Exception {
		return this.mvc.perform(asA(post("/occupancies/" + stay + "/check-out")).contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"version": %d, "lastDay": "%s", "handedOn": "%s", "handedTime": "14:30", "staffId": "%d",
					 "lines": %s %s}"""
				.formatted(versionOf(stay), lastDay, handedOn, this.hung, lines, extra)));
	}

	protected ResultActions draft(long stay, Integer version, String lines) throws Exception {
		return this.mvc.perform(asA(put("/occupancies/" + stay + "/handovers/CHECK_OUT/draft"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"version": %s, "lastDay": "%s", "handedOn": "%s", "staffId": "%d", "lines": %s}"""
				.formatted(version, this.today, this.today, this.hung, lines)));
	}

	protected int versionOf(long stay) throws Exception {
		return JsonPath.read(body(get("/occupancies/" + stay)), "$.version");
	}

	protected long item(long placeId, String name) throws Exception {
		return idOf(this.mvc.perform(asA(post("/items")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"placeId\": \"%d\", \"name\": \"%s\"}".formatted(placeId, name)))
			.andExpect(status().isCreated()));
	}

	protected void rename(long itemId, String name) throws Exception {
		int version = JsonPath.read(body(get("/items/" + itemId)), "$.version");
		this.mvc.perform(asA(put("/items/" + itemId)).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": %d, \"name\": \"%s\", \"status\": \"IN_USE\"}".formatted(version, name)))
			.andExpect(status().isOk());
	}

	protected String body(MockHttpServletRequestBuilder request) throws Exception {
		return body(this.mvc.perform(asA(request)));
	}

	protected static String body(ResultActions result) throws Exception {
		return result.andReturn().getResponse().getContentAsString();
	}

}
