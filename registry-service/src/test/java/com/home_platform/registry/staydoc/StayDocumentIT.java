package com.home_platform.registry.staydoc;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.home_platform.registry.occupancy.OccupancyTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Giấy tờ tham chiếu và tiền cọc của lượt (spec Đợt 13, H12). */
class StayDocumentIT extends OccupancyTestData {

	private long stay;

	@BeforeEach
	void stay() throws Exception {
		this.stay = planned(place(null, "Phòng 201", 2), person("Bình"), this.today, this.today.plusDays(90));
	}

	@Test
	void addEditRenew() throws Exception {
		String contract = body(add(this.stay, """
				{"docType": " Hợp đồng ", "refNo": "HĐ-01", "validFrom": "%s", "validUntil": "%s",
				 "deposit": 5000000, "note": "Cọc một tháng"}""".formatted(this.today, this.today.plusDays(30)))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.docType").value("Hợp đồng"))
			.andExpect(jsonPath("$.deposit").value("5000000"))
			.andExpect(jsonPath("$.replacedBy").doesNotExist()));
		String id = JsonPath.read(contract, "$.id");

		this.mvc.perform(asA(put("/stay-documents/" + id)).contentType(MediaType.APPLICATION_JSON).content("""
				{"version": 1, "docType": "Hợp đồng", "refNo": "HĐ-001", "validFrom": "%s", "validUntil": "%s",
				 "deposit": 5000000}""".formatted(this.today, this.today.plusDays(30))))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.refNo").value("HĐ-001"))
			.andExpect(jsonPath("$.version").value(2));

		String renewed = body(this.mvc.perform(asA(post("/stay-documents/" + id + "/renew"))
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"docType": "Hợp đồng", "refNo": "HĐ-002", "validFrom": "%s", "validUntil": "%s",
					 "deposit": 5000000}""".formatted(this.today.plusDays(31), this.today.plusDays(90))))
			.andExpect(status().isCreated()));
		String renewedId = JsonPath.read(renewed, "$.id");
		this.mvc.perform(asA(get("/occupancies/" + this.stay + "/documents")))
			.andExpect(jsonPath("$", hasSize(2)))
			.andExpect(jsonPath("$[0].id").value(renewedId))
			.andExpect(jsonPath("$[1].id").value(id))
			.andExpect(jsonPath("$[1].replacedBy").value(renewedId));

		this.mvc.perform(asA(delete("/stay-documents/" + renewedId)).param("version", "1"))
			.andExpect(status().isNoContent());
		this.mvc.perform(asA(get("/occupancies/" + this.stay + "/documents"))).andExpect(jsonPath("$", hasSize(1)));
	}

	@Test
	void limitsAre400() throws Exception {
		add(this.stay, "{\"docType\": \"Hợp đồng\", \"validFrom\": \"%s\", \"validUntil\": \"%s\"}"
			.formatted(this.today, this.today.minusDays(1))).andExpect(status().isBadRequest());
		add(this.stay, "{\"docType\": \"Hợp đồng\", \"deposit\": -1}").andExpect(status().isBadRequest());
		add(this.stay, "{\"docType\": \"Hợp đồng\", \"deposit\": 1000000000000}").andExpect(status().isBadRequest());
		add(this.stay, "{\"docType\": \"  \"}").andExpect(status().isBadRequest());
		add(this.stay, "{\"docType\": \"Tạm trú\", \"deposit\": 999999999999}").andExpect(status().isCreated());
	}

	@Test
	void renewingAReplacedDocumentIs409() throws Exception {
		String id = JsonPath.read(body(add(this.stay, "{\"docType\": \"Tạm trú\"}").andExpect(status().isCreated())),
				"$.id");
		renew(id).andExpect(status().isCreated());
		renew(id).andExpect(status().isConflict());
	}

	@Test
	void cancelledStayStillShowsItsDocuments() throws Exception {
		add(this.stay, "{\"docType\": \"Hợp đồng\"}").andExpect(status().isCreated());
		this.mvc.perform(asA(post("/occupancies/" + this.stay + "/cancel")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"version\": 1, \"reason\": \"Không đến\"}")).andExpect(status().isOk());
		this.mvc.perform(asA(get("/occupancies/" + this.stay + "/documents"))).andExpect(jsonPath("$", hasSize(1)));
	}

	private ResultActions add(long stayId, String json) throws Exception {
		return this.mvc.perform(asA(post("/occupancies/" + stayId + "/documents")).contentType(MediaType.APPLICATION_JSON)
			.content(json));
	}

	private ResultActions renew(String id) throws Exception {
		return this.mvc.perform(asA(post("/stay-documents/" + id + "/renew")).contentType(MediaType.APPLICATION_JSON)
			.content("{\"docType\": \"Tạm trú\"}"));
	}

	private static String body(ResultActions result) throws Exception {
		return result.andReturn().getResponse().getContentAsString();
	}

}
