package com.home_platform.registry.item;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.home_platform.registry.support.BusinessDate;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

/** Giá mua, ngày mua, nơi mua của món đồ (spec Đợt 12, C1). Tiền là {@code long}, nên JSON ghi thành chuỗi. */
class ItemPurchaseIT extends ItemTestData {

	@Autowired
	private BusinessDate businessDate;

	@Test
	void purchaseIsSavedAndVersioned() throws Exception {
		long id = item("""
				{"placeId": "%d", "name": "Máy lạnh", "purchasePrice": 1250000, "purchasedOn": "2026-02-03",
				 "purchasedFrom": "Điện Máy Xanh"}""".formatted(this.room));
		getItem(id).andExpect(status().isOk())
			.andExpect(jsonPath("$.purchasePrice").value("1250000"))
			.andExpect(jsonPath("$.purchasedOn").value("2026-02-03"))
			.andExpect(jsonPath("$.purchasedFrom").value("Điện Máy Xanh"));

		putItem(id, """
				{"version": 1, "name": "Máy lạnh", "status": "IN_USE", "purchasePrice": 0, "purchasedOn": "2026-02-03",
				 "purchasedFrom": "Điện Máy Xanh"}""")
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.purchasePrice").value("0"));
		this.mvc.perform(asA(get("/items/" + id + "/versions/2")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.snapshot.purchasePrice").value("0"))
			.andExpect(jsonPath("$.snapshot.purchasedFrom").value("Điện Máy Xanh"));
	}

	@Test
	void blankFieldsStayBlank() throws Exception {
		long id = item("{\"placeId\": \"%d\", \"name\": \"Ghế\", \"purchasedFrom\": \"  \"}".formatted(this.room));
		getItem(id).andExpect(jsonPath("$.purchasePrice").doesNotExist())
			.andExpect(jsonPath("$.purchasedOn").doesNotExist())
			.andExpect(jsonPath("$.purchasedFrom").doesNotExist());
	}

	@Test
	void limitsAre400() throws Exception {
		String today = this.businessDate.today().toString();
		String tomorrow = this.businessDate.today().plusDays(1).toString();
		postItem("{\"placeId\": \"%d\", \"name\": \"A\", \"purchasePrice\": -1}".formatted(this.room))
			.andExpect(status().isBadRequest());
		postItem("{\"placeId\": \"%d\", \"name\": \"A\", \"purchasePrice\": 1000000000000}".formatted(this.room))
			.andExpect(status().isBadRequest());
		postItem("{\"placeId\": \"%d\", \"name\": \"A\", \"purchasedFrom\": \"%s\"}".formatted(this.room, "x".repeat(151)))
			.andExpect(status().isBadRequest());
		postItem("{\"placeId\": \"%d\", \"name\": \"A\", \"purchasedOn\": \"%s\"}".formatted(this.room, tomorrow))
			.andExpect(status().isBadRequest());
		postItem("""
				{"placeId": "%d", "name": "A", "purchasePrice": 999999999999, "purchasedOn": "%s",
				 "purchasedFrom": "%s"}""".formatted(this.room, today, "x".repeat(150)))
			.andExpect(status().isCreated());
	}

	@Test
	void editingToAFuturePurchaseDateIs400() throws Exception {
		long id = item(this.room, "Tủ");
		putItem(id, "{\"version\": 1, \"name\": \"Tủ\", \"status\": \"IN_USE\", \"purchasedOn\": \"%s\"}"
			.formatted(this.businessDate.today().plusDays(1)))
			.andExpect(status().isBadRequest());
	}

	@Test
	void replacementCarriesItsOwnPrice() throws Exception {
		long old = item("{\"placeId\": \"%d\", \"name\": \"Tivi\", \"purchasePrice\": 500000}".formatted(this.room));
		String body = action(old, "replace", """
				{"version": 1, "replacement": {"name": "Tivi mới", "purchasePrice": 700000}}""")
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.replacement.purchasePrice").value("700000"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		long fresh = Long.parseLong(JsonPath.read(body, "$.replacement.id"));
		getItem(fresh).andExpect(jsonPath("$.purchasePrice").value("700000"));
		getItem(old).andExpect(jsonPath("$.purchasePrice").value("500000"));
	}

	@Test
	void restoringAVersionBringsThePriceBack() throws Exception {
		long id = item("""
				{"placeId": "%d", "name": "Tủ lạnh", "purchasePrice": 9000000, "purchasedOn": "2025-05-01",
				 "purchasedFrom": "Nguyễn Kim"}""".formatted(this.room));
		putItem(id, "{\"version\": 1, \"name\": \"Tủ lạnh\", \"status\": \"IN_USE\"}").andExpect(status().isOk())
			.andExpect(jsonPath("$.purchasePrice").doesNotExist());
		this.mvc
			.perform(asA(post("/items/" + id + "/versions/1/restore")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"version\": 2}"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.purchasePrice").value("9000000"))
			.andExpect(jsonPath("$.purchasedOn").value("2025-05-01"))
			.andExpect(jsonPath("$.purchasedFrom").value("Nguyễn Kim"));
	}

}
