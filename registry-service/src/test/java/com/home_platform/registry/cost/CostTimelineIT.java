package com.home_platform.registry.cost;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

/** Chi phí theo tháng, theo năm (spec Đợt 12, C3, C4, C5, C8). */
class CostTimelineIT extends CostTestData {

	private static final String YEAR_2026 = "timeline?unit=MONTH&from=2026-01&to=2026-12";

	@Test
	void monthsAreFilledAndSplitByKind() throws Exception {
		long ac = bought(this.room, "Máy lạnh", 1_000_000, "2026-02-10");
		spent(ac, "REPAIR", "2026-02-20", 200_000);
		spent(ac, "SERVICE", "2026-04-01", 50_000);

		costs("timeline?unit=MONTH&from=2026-01&to=2026-04").andExpect(status().isOk())
			.andExpect(jsonPath("$.buckets[*].period", contains("2026-01", "2026-02", "2026-03", "2026-04")))
			.andExpect(jsonPath("$.buckets[1].purchase").value("1000000"))
			.andExpect(jsonPath("$.buckets[1].repair").value("200000"))
			.andExpect(jsonPath("$.buckets[1].service").value("0"))
			.andExpect(jsonPath("$.buckets[1].total").value("1200000"))
			.andExpect(jsonPath("$.buckets[2].total").value("0"))
			.andExpect(jsonPath("$.buckets[3].service").value("50000"))
			.andExpect(jsonPath("$.totals.purchase").value("1000000"))
			.andExpect(jsonPath("$.totals.total").value("1250000"));
	}

	/** Ngày đầu và ngày cuối của kỳ đều tính; ngày liền ngoài thì không. */
	@Test
	void bothEndsAreInside() throws Exception {
		bought(this.room, "Trước", 1, "2026-01-31");
		bought(this.room, "Đầu", 10, "2026-02-01");
		bought(this.room, "Cuối", 100, "2026-02-28");
		bought(this.room, "Sau", 1_000, "2026-03-01");

		costs("timeline?from=2026-02&to=2026-02").andExpect(jsonPath("$.totals.total").value("110"));
	}

	@Test
	void purchaseFallsBackToPlacedAt() throws Exception {
		item("{\"placeId\": \"%d\", \"name\": \"Tủ\", \"purchasePrice\": 700000, \"placedAt\": \"2026-03-05\"}"
			.formatted(this.room));

		costs(YEAR_2026).andExpect(jsonPath("$.buckets[2].purchase").value("700000"))
			.andExpect(jsonPath("$.undated.items").value(0));
	}

	@Test
	void undatedPurchasesOnlyCountForAllTime() throws Exception {
		bought(this.room, "Ghế", 300_000, null);
		bought(this.room, "Quà tặng", 0, null);
		bought(this.room, "Bàn", 100_000, "2026-05-01");

		costs(YEAR_2026).andExpect(jsonPath("$.totals.purchase").value("100000"))
			.andExpect(jsonPath("$.undated.items").value(1))
			.andExpect(jsonPath("$.undated.amount").value("300000"));
		// Chỉ chặn một đầu vẫn là một kỳ, nên khoản không rõ ngày không tính.
		costs("timeline?unit=YEAR&from=2020-01").andExpect(jsonPath("$.totals.purchase").value("100000"));
		costs("timeline?unit=YEAR").andExpect(jsonPath("$.totals.purchase").value("400000"))
			.andExpect(jsonPath("$.buckets[?(@.period == '2026')].purchase", contains("100000")));
	}

	@Test
	void yearsRunFromTheFirstSpendingToThisYear() throws Exception {
		int thisYear = this.businessDate.today().getYear();
		costs("timeline?unit=YEAR").andExpect(jsonPath("$.buckets[*].period", contains(String.valueOf(thisYear))))
			.andExpect(jsonPath("$.totals.total").value("0"));

		spent(item(this.room, "Quạt"), "REPAIR", (thisYear - 2) + "-06-01", 90_000);
		costs("timeline?unit=YEAR")
			.andExpect(jsonPath("$.buckets[*].period",
					contains(String.valueOf(thisYear - 2), String.valueOf(thisYear - 1), String.valueOf(thisYear))))
			.andExpect(jsonPath("$.buckets[0].repair").value("90000"));
	}

	/** Gõ nhầm năm 0026 không kéo ra hai nghìn cột; tổng vẫn đủ. */
	@Test
	void aMistypedYearDoesNotStretchTheChart() throws Exception {
		bought(this.room, "Tủ", 500_000, "0026-03-01");

		costs("timeline?unit=YEAR").andExpect(jsonPath("$.buckets", hasSize(50)))
			.andExpect(jsonPath("$.totals.total").value("500000"));
	}

	@Test
	void deletedThingsAreNotCounted() throws Exception {
		long kept = bought(this.room, "Giường", 1_000, "2026-01-05");
		long entry = spent(kept, "REPAIR", "2026-01-06", 20_000);
		deleteRecord("/maintenance/" + entry, 1);
		action(kept, "remove", "{\"version\": 1}").andExpect(status().isOk());
		long gone = bought(this.room, "Nệm", 300_000, "2026-01-05");
		spent(gone, "REPAIR", "2026-01-06", 400_000);
		deleteRecord("/items/" + gone, 1);
		// Địa điểm chỉ xoá được khi đồ trong đó đã gỡ.
		long shed = place(null, "Nhà kho");
		long stored = bought(shed, "Thang", 5_000_000, "2026-01-05");
		action(stored, "remove", "{\"version\": 1}").andExpect(status().isOk());
		deleteRecord("/places/" + shed, 1);

		costs(YEAR_2026).andExpect(jsonPath("$.totals.total").value("1000"));
		costs("timeline?unit=YEAR").andExpect(jsonPath("$.totals.total").value("1000"));
	}

	@Test
	void filtersByBuildingAndCategory() throws Exception {
		long a = place(null, "Toà A");
		long a1 = place(a, "Tầng 1");
		long b = place(null, "Toà B");
		long cooling = category("Điện lạnh");
		item("{\"placeId\": \"%d\", \"name\": \"Máy lạnh\", \"categoryId\": \"%d\", \"purchasePrice\": 900, \"purchasedOn\": \"2026-01-01\"}"
			.formatted(a1, cooling));
		bought(a, "Thang máy", 70, "2026-01-01");
		bought(b, "Cổng", 5, "2026-01-01");

		costs(YEAR_2026 + "&rootId=" + a).andExpect(jsonPath("$.totals.total").value("970"));
		costs(YEAR_2026 + "&categoryId=" + cooling).andExpect(jsonPath("$.totals.total").value("900"));
		costs(YEAR_2026 + "&categoryId=" + cooling + "&rootId=" + b).andExpect(jsonPath("$.totals.total").value("0"));
	}

	@Test
	void badRequestsAre400() throws Exception {
		costs("timeline?unit=MONTH&from=2026-01").andExpect(status().isBadRequest());
		costs("timeline").andExpect(status().isBadRequest());
		costs("timeline?from=2016-01&to=2026-12").andExpect(status().isBadRequest());
		costs("timeline?from=2017-01&to=2026-12").andExpect(status().isOk()).andExpect(jsonPath("$.buckets", hasSize(120)));
		costs("timeline?unit=YEAR&from=1900-01&to=2026-12").andExpect(status().isBadRequest());
		costs("timeline?from=2026-05&to=2026-01").andExpect(status().isBadRequest());
		costs("timeline?from=2026-13&to=2026-14").andExpect(status().isBadRequest());
		costs("timeline?unit=WEEK&from=2026-01&to=2026-02").andExpect(status().isBadRequest());
		costs(YEAR_2026 + "&rootId=1").andExpect(status().isNotFound());
		costs(YEAR_2026 + "&categoryId=1").andExpect(status().isNotFound());
	}

	@Test
	void otherWorkspaceSeesNothing() throws Exception {
		bought(this.room, "Tủ", 500_000, "2026-03-01");
		this.mvc.perform(asB(get("/costs/" + YEAR_2026)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.totals.total").value("0"));
	}

}
