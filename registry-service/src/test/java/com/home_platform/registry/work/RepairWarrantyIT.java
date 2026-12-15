package com.home_platform.registry.work;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.ByteArrayInputStream;
import java.time.Instant;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.dhatim.fastexcel.reader.ReadableWorkbook;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.json.JsonMapper;

class RepairWarrantyIT extends HandoverTestData {
	private static final JsonMapper JSON = JsonMapper.builder().build();

	@ParameterizedTest(name = "phòng 305 có chi phí phát sinh = {0}")
	@ValueSource(booleans = {false, true})
	void room305ReopensAfterWarrantyInspectionAndCountsEachExpenseOnce(boolean paid) throws Exception {
		Original original = original305();
		String linh = waitFor305(person("Linh"), original.mai());
		waitFor305(person("Hòa"), original.mai());
		String offer = read(action("/stay-waitlist/" + linh + "/actions", 1, original.mai(), "OFFER",
				data("placeId", original.room(), "deadlineAt", future(), "channel", "PHONE")).andExpect(status().isOk()),
				"$.entry.activeOffer.id");
		String report = verifiedReport(original.room(), original.lan());
		this.mvc.perform(asA(get("/places/" + original.room() + "/repair-warranty/sources")))
			.andExpect(status().isOk()).andExpect(jsonPath("$[0].workId").value(original.work()));
		Intake recurrence = recurrence(original, report);
		startRecurrence(original, recurrence).andExpect(status().isConflict());
		String release = "/room-suspensions/" + suspend(original.room(), report, original.mai()) + "/actions";
		action(release, 1, original.mai(), "RELEASE", Map.of()).andExpect(status().isConflict());
		action("/stay-waitlist/" + linh + "/actions", 2, this.hung, "WITHDRAW", data("offerId", offer))
			.andExpect(status().isOk()).andExpect(jsonPath("$.entry.need.status").value("WAITING"));
		queue(original.room(), "SUSPENDED");
		action("/stay-waitlist/" + linh + "/actions", 3, original.mai(), "OFFER",
				data("placeId", original.room(), "deadlineAt", future(), "channel", "PHONE")).andExpect(status().isConflict());

		String path = recurrence.path();
		String work = read(action(path, 1, original.mai(), "CLASSIFY", data("classification", "NEW_OCCURRENCE",
				"dueOn", this.today.toString(), "expectedResult", "Thử áp và kiểm tra đầu nối 305"))
			.andExpect(status().isOk()).andExpect(jsonPath("$.cases[0].incident.stage").value("WAITING_VENDOR")),
			"$.cases[0].incident.workId");
		assertThat(work).isNotEqualTo(original.work());
		this.mvc.perform(asA(get("/resident-reports/" + report))).andExpect(jsonPath("$.work[0].id").value(work));
		action(path, 2, this.hung, "CONTACT", data("notifiedAt", Instant.now().toString(), "reviewAt", future()))
			.andExpect(status().isOk()).andExpect(jsonPath("$.cases[0].eligibility").value("IN_PERIOD"));
		action(path, 3, original.mai(), "DECIDE", data("coverage", paid ? "PARTIAL" : "FULL"))
			.andExpect(status().isOk());
		int version = 4;
		Integer spendingQuote = null;
		if (paid) {
			action(path, version++, original.mai(), "PLAN_SPEND", Map.of()).andExpect(status().isOk())
				.andExpect(jsonPath("$.cases[0].incident.spendWorkId").value(work));
			action(path, version, this.hung, "BOOK", data("appointmentAt", future())).andExpect(status().isConflict());
			spendingQuote = approve(work, original.mai(), "60000");
		}
		else {
			pay(work, "60000").andExpect(status().isConflict());
			action(path, version, original.mai(), "PLAN_SPEND", Map.of()).andExpect(status().isConflict());
		}
		action(path, version++, this.hung, "BOOK", data("appointmentAt", future(), "quoteRevision", spendingQuote)).andExpect(status().isOk());
		action(path, version++, this.hung, "FINISHED", Map.of()).andExpect(status().isOk());
		write(post("/work-items/" + work + "/actions"), data("version", 1, "actorId", original.lan(), "action", "COMPLETE",
			"reason", "Thử bỏ qua nghiệm thu bảo hành")).andExpect(status().isConflict());
		if (!paid) {
			action(path, version++, original.lan(), "INSPECT_FAIL", data("reviewAt", future())).andExpect(status().isOk());
			action(release, 1, original.mai(), "RELEASE", Map.of()).andExpect(status().isConflict());
			action(path, version++, this.hung, "BOOK", data("appointmentAt", future())).andExpect(status().isOk());
			action(path, version++, this.hung, "FINISHED", Map.of()).andExpect(status().isOk());
		}

		String prep = read(write(post("/places/" + original.room() + "/prep"),
				data("reason", "Kiểm tra khóa sau khi thợ bàn giao", "dueOn", this.today.toString(), "assigneeId", this.tung))
			.andExpect(status().isCreated()), "$.id");
		action(path, version, original.lan(), "INSPECT_PASS", Map.of()).andExpect(status().isOk())
			.andExpect(jsonPath("$.cases[0].incident.stage").value("CLOSED"));
		this.mvc.perform(asA(get("/work-items/" + work))).andExpect(jsonPath("$.work.status").value("DONE"));
		action(release, 1, original.mai(), "RELEASE", Map.of()).andExpect(status().isConflict());
		write(post("/place-preps/" + prep + "/clear"), data("version", 1, "clearedOn", this.today.toString(),
				"clearedById", original.lan(), "note", "Khóa hoạt động sau khi kiểm tra lại")).andExpect(status().isOk());
		action(release, 1, original.mai(), "RELEASE", Map.of()).andExpect(status().isOk())
			.andExpect(jsonPath("$.suspension.state").value("RELEASED"));
		queue(original.room(), "READY");
		this.mvc.perform(asA(get("/occupancies/" + original.anStay())))
			.andExpect(jsonPath("$.placeId").value(Long.toString(original.room306())));
		if (paid) {
			pay(work, "60000").andExpect(status().isOk());
			action(outsourced(work), 7, original.mai(), "RECONCILE", data("receipt", "BH-305-VAT-TU"))
				.andExpect(status().isOk()).andExpect(jsonPath("$.repair.review.actual").value("60000"));
		}
		else {
			this.mvc.perform(asA(get("/work-items/" + work + "/cost"))).andExpect(jsonPath("$.version").value(0));
		}
		this.mvc.perform(asA(get(outsourced(original.work()).replace("/actions", ""))))
			.andExpect(jsonPath("$.repair.review.status").value("RECONCILED"))
			.andExpect(jsonPath("$.repair.review.approved").value("390000"));
		totals(original.room(), paid);
	}

	@Test
	void oldFaultPreservesItsReceiptAndTermsAsRecordedWhenTheCaseOpened() throws Exception {
		Original original = original305();
		String report = verifiedReport(original.room(), original.lan());
		Intake recurrence = recurrence(original, report);
		String temporary = read(write(post("/room-suspensions"), data("placeId", original.room(), "reportId", report,
				"ownerId", original.mai(), "actorId", original.mai(), "reason", "Tạm chặn khi tái phát", "temporary", true,
				"startsOn", this.today.toString(), "reviewAt", future())).andExpect(status().isCreated()), "$.suspension.id");
		String suspension = "/room-suspensions/" + temporary + "/actions";
		action(suspension, 1, original.mai(), "CANCEL", Map.of()).andExpect(status().isConflict());
		saveTerms(original, 1, "UNCONFIRMED").andExpect(status().isOk());
		String path = recurrence.path();
		action(path, 1, original.mai(), "CLASSIFY", data("classification", "ORIGINAL_FAULT")).andExpect(status().isOk())
			.andExpect(jsonPath("$.cases[0].incident.workId").value(original.work()))
			.andExpect(jsonPath("$.cases[0].terms.revision").value(1));
		String secondReport = verifiedReport(original.room(), this.hung);
		action(path, 2, this.hung, "ADD_REPORT", data("reportId", secondReport)).andExpect(status().isOk());
		this.mvc.perform(asA(get("/resident-reports/" + secondReport))).andExpect(jsonPath("$.work[0].id").value(original.work()));
		action(path, 3, this.hung, "CONTACT", data("notifiedAt", Instant.now().toString())).andExpect(status().isOk())
			.andExpect(jsonPath("$.cases[0].eligibility").value("IN_PERIOD"));
		action(path, 4, original.mai(), "DECIDE", data("coverage", "FULL")).andExpect(status().isOk());
		action(path, 5, this.hung, "BOOK", data("appointmentAt", future())).andExpect(status().isOk());
		action(path, 6, this.hung, "FINISHED", Map.of()).andExpect(status().isOk());
		action(path, 7, original.lan(), "INSPECT_PASS", Map.of()).andExpect(status().isOk());
		action(suspension, 1, original.mai(), "CANCEL", Map.of()).andExpect(status().isOk());
		this.mvc.perform(asA(get(outsourced(original.work()).replace("/actions", ""))))
			.andExpect(jsonPath("$.repair.review.status").value("RECONCILED"))
			.andExpect(jsonPath("$.repair.events[?(@.action == 'INSPECT_PASS')].sequence", contains(10, 7)));
		this.mvc.perform(asB(get(warranty(original.work())))).andExpect(status().isNotFound());
		totals(original.room(), false);
	}

	private Original original305() throws Exception {
		long room = place(null, "Phòng 305", 1);
		long room306 = place(null, "Phòng 306", 1);
		long mai = person("Mai");
		long lan = person("Lan");
		long binh = planned(room, this.binh, this.today, this.today);
		checkIn(binh, this.today, "[]").andExpect(status().isCreated());
		checkOut(binh, this.today, this.today, "[]").andExpect(status().isCreated());
		long an = planned(room306, person("An"), this.today.plusDays(1), this.today.plusDays(2));
		String report = verifiedReport(room, this.binh);
		String work = read(action("/resident-reports/" + report + "/actions", 2, mai, "CREATE_WORK",
			data("title", "Sửa nước phòng 305", "expectedResult", "Ống và đầu nối hết rò", "personId", this.tung,
				"dueOn", this.today.toString())).andExpect(status().isOk()), "$.work[0].id");
		String held = suspend(room, report, mai);
		String outsourced = outsourced(work);
		action(outsourced, 0, this.tung, "START", data("approverId", mai)).andExpect(status().isOk());
		int quote = approve(work, mai, "390000");
		action(outsourced, 4, this.hung, "BOOK", data("appointmentAt", future(), "quoteRevision", quote)).andExpect(status().isOk());
		action(outsourced, 5, this.hung, "FINISHED", Map.of()).andExpect(status().isOk());
		action(outsourced, 6, lan, "INSPECT_PASS", Map.of()).andExpect(status().isOk());
		action("/room-suspensions/" + held + "/actions", 1, mai, "RELEASE", Map.of()).andExpect(status().isOk());
		pay(work, "380000").andExpect(status().isOk());
		action(outsourced, 7, mai, "RECONCILE", data("receipt", "HD-305-GOC")).andExpect(status().isOk());
		var original = new Original(room, room306, an, mai, lan, work);
		saveTerms(original, 0, "CONFIRMED").andExpect(status().isOk());
		return original;
	}

	private ResultActions saveTerms(Original original, int version, String statusValue) throws Exception {
		return write(put(warranty(original.work()) + "/terms"), data("version", version, "inspectionSequence", 7,
			"actorId", original.mai(), "status", statusValue, "vendor", "Thợ Minh", "contact", "Điện thoại",
			"scope", "Đầu nối và công thay", "startsOn", this.today.toString(), "endsOn", this.today.toString(),
			"deadlineBasis", "NOTIFIED", "reference", "Cam kết bảo hành ca 305"));
	}

	private Intake recurrence(Original original, String report) throws Exception {
		Map<String, Object> body = data("inspectionSequence", 7, "fault", "Đầu nối phòng 305", "note", "Lan phát hiện rỉ nước trở lại",
			"actorId", this.hung, "reporterId", original.lan(), "ownerId", this.hung, "detectedAt", Instant.now().toString(),
			"reviewAt", future(), "blocksHandover", true, "reportId", report);
		String root = warranty(original.work()) + "/cases";
		String id = read(write(post(root), body).andExpect(status().isOk())
			.andExpect(jsonPath("$.cases[0].incident.stage").value("VERIFYING")), "$.cases[0].incident.id");
		return new Intake(root + "/" + id + "/actions", body);
	}

	private ResultActions startRecurrence(Original original, Intake recurrence) throws Exception {
		return write(post(warranty(original.work()) + "/cases"), recurrence.body());
	}

	private int approve(String work, long mai, String amount) throws Exception {
		String path = outsourced(work);
		int quote = read(action(path, 1, this.hung, "ADD_QUOTE", data("quote", data("vendor", "Thợ Minh",
				"contact", "Điện thoại", "scope", "Đầu nối và vật tư", "priceBasis", "Tổng khoản đơn vị chịu", "amount", amount,
				"validThrough", this.today.plusDays(1).toString()))).andExpect(status().isOk()), "$.repair.quotes[0].revision");
		action(path, 2, this.hung, "SELECT_QUOTE", data("quoteRevision", quote)).andExpect(status().isOk());
		action(path, 3, mai, "APPROVE", data("quoteRevision", quote)).andExpect(status().isOk());
		return quote;
	}

	private String verifiedReport(long room, long reporter) throws Exception {
		String id = read(write(post("/resident-reports"), data("requestKey", UUID.randomUUID().toString(), "placeId", room,
				"reporterId", reporter, "ownerId", this.hung, "channel", "PHONE", "description", "Phát hiện rò nước 305",
				"receivedAt", Instant.now().minusSeconds(2).toString(), "nextUpdateAt", future()))
			.andExpect(status().isCreated()), "$.report.id");
		action("/resident-reports/" + id + "/actions", 1, this.tung, "VERIFY", data("severity", "HANDOVER")).andExpect(status().isOk());
		return id;
	}

	private String suspend(long room, String report, long mai) throws Exception {
		return read(write(post("/room-suspensions"), data("placeId", room, "reportId", report, "ownerId", mai, "actorId", mai,
			"reason", "Rò nước 305", "startsOn", this.today.toString(), "expectedThrough", this.today.plusDays(2).toString(),
			"reviewAt", future())).andExpect(status().isCreated()), "$.suspension.id");
	}

	private String waitFor305(long person, long mai) throws Exception {
		return read(write(post("/stay-waitlist"), data("personId", person, "ownerId", mai, "requestKey", UUID.randomUUID().toString(),
			"note", "Chờ 305", "criteria", data("startsOn", this.today.plusDays(1).toString(), "endsOn", this.today.plusDays(2).toString(),
				"channel", "PHONE", "reviewAt", future()))).andExpect(status().isCreated()), "$.entry.need.id");
	}

	private void queue(long room, String state) throws Exception {
		this.mvc.perform(asA(get("/stay-waitlist")).param("roomId", Long.toString(room))).andExpect(status().isOk())
			.andExpect(jsonPath("$.items[*].need.personName", contains("Linh", "Hòa")))
			.andExpect(jsonPath("$.items[0].roomAvailability").value(state));
	}

	private void totals(long room, boolean paid) throws Exception {
		String month = YearMonth.from(this.today).toString();
		String expected = paid ? "440000" : "380000";
		this.mvc.perform(asA(get("/costs/reconciliation")).param("rootId", Long.toString(room)).param("from", month).param("to", month))
			.andExpect(status().isOk()).andExpect(jsonPath("$.totals.count").value(paid ? 2 : 1))
			.andExpect(jsonPath("$.totals.actual").value(expected));
		byte[] bytes = this.mvc.perform(asA(get("/exports/cost-reconciliation.xlsx")).param("rootId", Long.toString(room))
			.param("from", month).param("to", month)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
		try (var workbook = new ReadableWorkbook(new ByteArrayInputStream(bytes))) {
			var rows = workbook.getFirstSheet().read().stream().skip(1)
				.map(row -> row.getCellAsNumber(4).orElseThrow().stripTrailingZeros().toPlainString()).toList();
			assertThat(rows).containsExactlyInAnyOrderElementsOf(paid ? List.of("380000", "60000") : List.of("380000"));
		}
	}

	private ResultActions pay(String work, String amount) throws Exception {
		return write(put("/work-items/" + work + "/cost"), data("version", 0, "actual", amount, "spentOn", this.today.toString()));
	}

	private ResultActions action(String path, int version, long actor, String action, Map<String, Object> extra) throws Exception {
		Map<String, Object> payload = data("version", version, "actorId", actor, "action", action, "note", "Diễn tập phòng 305");
		payload.putAll(extra);
		return write(post(path), payload);
	}

	private ResultActions write(MockHttpServletRequestBuilder request, Map<String, Object> payload) throws Exception {
		return this.mvc.perform(asA(request).contentType(MediaType.APPLICATION_JSON).content(JSON.writeValueAsString(payload)));
	}

	private static <T> T read(ResultActions response, String path) throws Exception { return JsonPath.read(body(response), path); }

	private static Map<String, Object> data(Object... pairs) {
		Map<String, Object> map = new LinkedHashMap<>();
		for (int i = 0; i < pairs.length; i += 2) {
			if (pairs[i + 1] != null) map.put((String) pairs[i], pairs[i + 1]);
		}
		return map;
	}

	private static String outsourced(String work) { return "/work-items/" + work + "/outsourced-repair/actions"; }
	private static String warranty(String work) { return "/work-items/" + work + "/repair-warranty"; }
	private static String future() { return Instant.now().plusSeconds(3600).toString(); }

	private record Original(long room, long room306, long anStay, long mai, long lan, String work) { }
	private record Intake(String path, Map<String, Object> body) { }
}
