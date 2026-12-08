package com.home_platform.registry.cost;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Chi phí theo món: các món chi nhiều nhất của kỳ, và tổng mọi lúc của một món (spec Đợt 12, C6, C9). */
class CostItemsIT extends CostTestData {

	private static final String YEAR_2026 = "items?from=2026-01&to=2026-12";

	@Autowired
	private JdbcClient client;

	@Test
	void biggestFirstWithPlaceAndRemovedFlag() throws Exception {
		long fridge = bought(this.room, "Tủ lạnh", 9_000_000, "2026-02-01");
		long ac = bought(this.room, "Máy lạnh", 8_000_000, "2026-02-01");
		spent(ac, "SERVICE", "2026-05-01", 2_000_000);
		bought(this.room, "Ghế", 100_000, "2026-02-01");
		bought(this.room, "Quà tặng", 0, "2026-02-01");
		bought(this.room, "Năm ngoái", 99_000_000, "2025-12-31");
		action(fridge, "remove", "{\"version\": 1}").andExpect(status().isOk());

		costs(YEAR_2026).andExpect(status().isOk())
			.andExpect(jsonPath("$.items[*].name", contains("Máy lạnh", "Tủ lạnh", "Ghế")))
			.andExpect(jsonPath("$.items[0].itemId").value(String.valueOf(ac)))
			.andExpect(jsonPath("$.items[0].placeId").value(String.valueOf(this.room)))
			.andExpect(jsonPath("$.items[0].placeName").value("P101"))
			.andExpect(jsonPath("$.items[0].service").value("2000000"))
			.andExpect(jsonPath("$.items[0].total").value("10000000"))
			.andExpect(jsonPath("$.items[0].removed").value(false))
			.andExpect(jsonPath("$.items[1].removed").value(true))
			.andExpect(jsonPath("$.more").value(false));
	}

	@Test
	void onlyHundredAndMore() throws Exception {
		StringBuilder rows = new StringBuilder();
		for (int i = 1; i <= 101; i++) {
			rows.append((i > 1) ? ", " : "").append("(:ws, %d, :room, 'Ly', 1, '2026-02-01', :user, :user)".formatted(970000 + i));
		}
		this.client
			.sql("INSERT INTO reg_item (workspace_id, id, place_id, name, purchase_price, purchased_on, created_by, updated_by)"
					+ " VALUES " + rows)
			.param("ws", WS_A)
			.param("room", this.room)
			.param("user", USER)
			.update();

		costs(YEAR_2026).andExpect(jsonPath("$.items", hasSize(100)))
			.andExpect(jsonPath("$.items[0].itemId").value("970001"))
			.andExpect(jsonPath("$.more").value(true));
	}

	@Test
	void itemTotalIsAllTime() throws Exception {
		long ac = bought(this.room, "Máy lạnh", 5_000_000, "2020-02-01");
		spent(ac, "REPAIR", "2026-01-01", 300_000);
		spent(ac, "REPAIR", "2026-02-01", 200_000);
		spent(ac, "SERVICE", "2026-03-01", 50_000);
		bought(this.room, "Khác", 7, "2026-01-01");

		costs("items/" + ac).andExpect(status().isOk())
			.andExpect(jsonPath("$.purchase").value("5000000"))
			.andExpect(jsonPath("$.repair").value("500000"))
			.andExpect(jsonPath("$.service").value("50000"))
			.andExpect(jsonPath("$.total").value("5550000"));
		costs("items/" + item(this.room, "Chưa ghi gì")).andExpect(jsonPath("$.total").value("0"));
		deleteRecord("/items/" + ac, 1);
		costs("items/" + ac).andExpect(status().isNotFound());
	}

	/** Địa điểm xoá được khi đồ trong đó đã gỡ; trang của món vẫn cộng đủ tiền của nó. */
	@Test
	void itemAtADeletedPlaceKeepsItsTotal() throws Exception {
		long shed = place(null, "Nhà kho");
		long ladder = bought(shed, "Thang", 800_000, "2026-01-05");
		action(ladder, "remove", "{\"version\": 1}").andExpect(status().isOk());
		deleteRecord("/places/" + shed, 1);

		costs("items/" + ladder).andExpect(jsonPath("$.total").value("800000"));
		costs(YEAR_2026).andExpect(jsonPath("$.items", hasSize(0)));
	}

}
