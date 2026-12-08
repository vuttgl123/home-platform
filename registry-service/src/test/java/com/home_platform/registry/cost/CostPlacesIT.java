package com.home_platform.registry.cost;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

/** Chi phí theo địa điểm, đi sâu từ toà xuống phòng (spec Đợt 12, C7, C9). */
class CostPlacesIT extends CostTestData {

	private static final String YEAR_2026 = "places?from=2026-01&to=2026-12";

	@Test
	void topLevelPlacesBiggestFirst() throws Exception {
		long a = place(null, "Toà A");
		bought(place(a, "Tầng 1"), "Tủ", 900_000, "2026-02-01");
		long b = place(null, "Toà B");
		long gate = bought(b, "Cổng", 1_000_000, "2026-02-01");
		spent(gate, "REPAIR", "2026-03-01", 200_000);
		place(null, "Toà C");

		costs(YEAR_2026).andExpect(status().isOk())
			.andExpect(jsonPath("$.path", hasSize(0)))
			.andExpect(jsonPath("$.here").doesNotExist())
			.andExpect(jsonPath("$.places[*].name", contains("Toà B", "Toà A")))
			.andExpect(jsonPath("$.places[0].placeId").value(String.valueOf(b)))
			.andExpect(jsonPath("$.places[0].placeTypeName").value("T"))
			.andExpect(jsonPath("$.places[0].hasChildren").value(false))
			.andExpect(jsonPath("$.places[0].purchase").value("1000000"))
			.andExpect(jsonPath("$.places[0].repair").value("200000"))
			.andExpect(jsonPath("$.places[0].total").value("1200000"))
			.andExpect(jsonPath("$.places[1].hasChildren").value(true))
			.andExpect(jsonPath("$.places[1].total").value("900000"));
	}

	@Test
	void drillingDownSumsTheSubtree() throws Exception {
		long a = place(null, "Toà A");
		long floor = place(a, "Tầng 1");
		long p101 = place(floor, "P101");
		bought(p101, "Giường", 400_000, "2026-02-01");
		bought(floor, "Đèn hành lang", 100_000, "2026-02-01");

		costs(YEAR_2026 + "&rootId=" + floor).andExpect(status().isOk())
			.andExpect(jsonPath("$.path[*].name", contains("Toà A", "Tầng 1")))
			.andExpect(jsonPath("$.path[0].id").value(String.valueOf(a)))
			.andExpect(jsonPath("$.places", hasSize(1)))
			.andExpect(jsonPath("$.places[0].name").value("P101"))
			.andExpect(jsonPath("$.places[0].hasChildren").value(false))
			.andExpect(jsonPath("$.places[0].total").value("400000"))
			.andExpect(jsonPath("$.here.total").value("100000"));
		costs(YEAR_2026 + "&rootId=" + a).andExpect(jsonPath("$.places[0].total").value("500000"))
			.andExpect(jsonPath("$.here").doesNotExist());
		costs(YEAR_2026 + "&rootId=1").andExpect(status().isNotFound());
	}

	@Test
	void movedItemTakesItsCostsAlong() throws Exception {
		long a = place(null, "Toà A");
		long b = place(null, "Toà B");
		long ac = bought(a, "Máy lạnh", 500_000, "2026-02-01");
		spent(ac, "REPAIR", "2026-03-01", 100_000);
		action(ac, "move", "{\"version\": 1, \"placeId\": \"" + b + "\"}").andExpect(status().isOk());

		costs(YEAR_2026).andExpect(jsonPath("$.places[*].name", contains("Toà B")))
			.andExpect(jsonPath("$.places[0].total").value("600000"));
	}

	/** Món không rõ ngày có trong "Mọi lúc", không có trong một kỳ; món 0 đ không tạo ra dòng nào. */
	@Test
	void allTimeIncludesUndatedAndZeroMakesNoRow() throws Exception {
		bought(place(null, "Toà A"), "Tủ", 300_000, null);
		bought(place(null, "Toà B"), "Quà tặng", 0, "2026-02-01");

		costs(YEAR_2026).andExpect(jsonPath("$.places", hasSize(0)));
		costs("places").andExpect(jsonPath("$.places[*].name", contains("Toà A")));
	}

}
