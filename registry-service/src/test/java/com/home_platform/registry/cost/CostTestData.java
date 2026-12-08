package com.home_platform.registry.cost;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.home_platform.registry.item.ItemTestData;
import com.home_platform.registry.support.BusinessDate;
import com.jayway.jsonpath.JsonPath;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Hàm phụ cho các test chi phí (spec Đợt 12): tạo món có giá, ghi lần sửa có chi phí, gọi {@code /costs}. */
abstract class CostTestData extends ItemTestData {

	@Autowired
	protected BusinessDate businessDate;

	/** Món giá {@code price}, mua ngày {@code purchasedOn} (trống được). */
	protected long bought(long placeId, String name, long price, String purchasedOn) throws Exception {
		return item("{\"placeId\": \"%d\", \"name\": \"%s\", \"purchasePrice\": %d, \"purchasedOn\": %s}".formatted(placeId,
				name, price, (purchasedOn != null) ? '"' + purchasedOn + '"' : null));
	}

	/** Một lần sửa ({@code REPAIR}) hay bảo trì ({@code SERVICE}) tốn {@code cost} đồng; trả về {@code id} của dòng. */
	protected long spent(long itemId, String kind, String doneOn, long cost) throws Exception {
		String body = this.mvc.perform(asA(post("/maintenance")).contentType(MediaType.APPLICATION_JSON).content("""
				{"itemId": "%d", "kind": "%s", "doneOn": "%s", "work": "Việc", "cost": %d}""".formatted(itemId, kind, doneOn,
				cost))).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
		return Long.parseLong(JsonPath.read(body, "$.id"));
	}

	/** {@code GET /costs/} + {@code pathAndQuery}, ví dụ {@code "timeline?from=2026-01&to=2026-04"}. */
	protected ResultActions costs(String pathAndQuery) throws Exception {
		return this.mvc.perform(asA(get("/costs/" + pathAndQuery)));
	}

	protected void deleteRecord(String path, int version) throws Exception {
		this.mvc.perform(asA(delete(path)).param("version", String.valueOf(version))).andExpect(status().isNoContent());
	}

}
