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
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.dhatim.fastexcel.reader.ReadableWorkbook;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class OutsourcedRepairIT extends HandoverTestData {

	@Test
	void repairsRoom305WithAnApprovedIncreaseAndReconcilesTheLinkedExpenseOnce() throws Exception {
		long room305 = place(null, "Phòng 305", 1);
		long room306 = place(null, "Phòng 306", 1);
		long mai = person("Mai");
		long lan = person("Lan");
		long binhStay = planned(room305, this.binh, this.today, this.today);
		checkIn(binhStay, this.today, "[]").andExpect(status().isCreated());
		long anStay = planned(room306, person("An"), this.today.plusDays(1), this.today.plusDays(2));
		String report = id(write("/resident-reports", """
				{"requestKey":"%s","placeId":"%d","occupancyId":"%d","reporterId":"%d","ownerId":"%d",
				 "channel":"PHONE","description":"Bình báo rò nước ở 305","receivedAt":"%s","nextUpdateAt":"%s"}
				""".formatted(UUID.randomUUID(), room305, binhStay, this.binh, this.hung, Instant.now().minusSeconds(10),
					future())).andExpect(status().isCreated()), "$.report.id");
		String reportActions = "/resident-reports/" + report + "/actions";
		act(reportActions, 1, this.tung, "VERIFY", "Tùng xác nhận rò nước", ",\"severity\":\"HANDOVER\"").andExpect(status().isOk());
		String work = id(act(reportActions, 2, mai, "CREATE_WORK", "Thuê ngoài sửa rò nước", """
				,"title":"Sửa nước phòng 305","expectedResult":"Ống và đầu nối hết rò","personId":"%d","dueOn":"%s"
				""".formatted(this.tung, this.today)).andExpect(status().isOk()), "$.work[0].id");
		String suspension = id(write("/room-suspensions", """
				{"placeId":"%d","reportId":"%s","ownerId":"%d","actorId":"%d","reason":"Rò nước",
				 "startsOn":"%s","expectedThrough":"%s","reviewAt":"%s"}
				""".formatted(room305, report, mai, mai, this.today, this.today.plusDays(2), future()))
			.andExpect(status().isCreated()), "$.suspension.id");
		String release = "/room-suspensions/" + suspension + "/actions";
		checkOut(binhStay, this.today, this.today, "[]").andExpect(status().isCreated());
		String key = id(write("/places/" + room305 + "/prep", """
				{"reason":"Kiểm tra khóa 305","assigneeId":"%d","dueOn":"%s"}
				""".formatted(this.tung, this.today)).andExpect(status().isCreated()), "$.id");
		waitFor305(person("Linh"), mai);
		waitFor305(person("Hòa"), mai);
		waitlist(room305).andExpect(jsonPath("$.items[*].need.personName", contains("Linh", "Hòa")))
			.andExpect(jsonPath("$.items[0].roomAvailability").value("SUSPENDED"));

		String repair = "/work-items/" + work + "/outsourced-repair";
		String actions = repair + "/actions";
		start(actions, mai);
		int initial = quote(actions, 1, "Thợ Minh", "Thay đoạn ống", 320000, this.today.plusDays(1));
		act(actions, 2, this.hung, "SELECT_QUOTE", "Phương án thay ống", revision(initial)).andExpect(status().isOk());
		act(actions, 3, this.hung, "APPROVE", "Thử duyệt sai người", revision(initial)).andExpect(status().isConflict());
		act(actions, 3, mai, "APPROVE", "Duyệt lần đầu", revision(initial)).andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.review.approved").value("320000"));
		act(actions, 4, this.hung, "BOOK", "Thợ xác nhận lịch", booking(initial))
			.andExpect(status().isOk()).andExpect(jsonPath("$.repair.stage").value("BOOKED"));
		int increase = quote(actions, 5, "Thợ Minh", "Thay ống và thêm một đầu nối", 390000, this.today.plusDays(1));
		act(actions, 6, this.hung, "SELECT_QUOTE", "Phát sinh thêm 70.000 đồng", revision(increase)).andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.review.approved").value("320000"));
		act(actions, 7, mai, "APPROVE", "Thử duyệt sai báo giá", revision(initial)).andExpect(status().isConflict());
		act(actions, 7, mai, "APPROVE", "Duyệt phát sinh lên tổng 390.000 đồng", revision(increase)).andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.review.approved").value("390000"))
			.andExpect(jsonPath("$.repair.quotes[*].amount", contains("390000", "320000")))
			.andExpect(jsonPath("$.repair.events[?(@.action == 'APPROVE')].quoteRevision", contains(increase, initial)));
		act(actions, 7, mai, "APPROVE", "Gửi lại phiên bản cũ", revision(increase)).andExpect(status().isConflict());
		act("/work-items/" + work + "/actions", 1, lan, "COMPLETE", "Thử bỏ qua nghiệm thu", "").andExpect(status().isConflict());

		act(actions, 8, this.hung, "FINISHED", "Thợ báo xong lần một", "").andExpect(status().isOk());
		act(actions, 9, lan, "INSPECT_FAIL", "Đầu nối còn rỉ khi thử áp", "").andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.stage").value("REWORK"));
		act(release, 1, mai, "RELEASE", "Thử mở khi đầu nối còn rỉ", "").andExpect(status().isConflict());
		act(actions, 10, this.hung, "BOOK", "Chốt lịch siết lại đầu nối", booking(increase))
			.andExpect(status().isOk());
		act(actions, 11, this.hung, "FINISHED", "Thợ báo đã làm lại", "").andExpect(status().isOk());
		act(actions, 12, lan, "INSPECT_PASS", "Lan thử nước và xác nhận hết rò", "").andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.stage").value("ACCEPTED"))
			.andExpect(jsonPath("$.repair.review.status").value("AWAITING_COST"));
		this.mvc.perform(asA(get("/work-items/" + work))).andExpect(jsonPath("$.work.status").value("DONE"));
		act(release, 1, mai, "RELEASE", "Thử mở khi khóa chưa đạt", "").andExpect(status().isConflict());
		write("/place-preps/" + key + "/clear", """
				{"version":1,"clearedOn":"%s","clearedById":"%d","note":"Lan thử và xác nhận khóa hoạt động"}
				""".formatted(this.today, lan)).andExpect(status().isOk());
		act(release, 1, mai, "RELEASE", "Nước và khóa đều đạt, mở lại phòng 305", "").andExpect(status().isOk())
			.andExpect(jsonPath("$.suspension.state").value("RELEASED"));
		waitlist(room305).andExpect(jsonPath("$.items[*].need.personName", contains("Linh", "Hòa")))
			.andExpect(jsonPath("$.items[0].roomAvailability").value("READY"));
		this.mvc.perform(asA(get("/occupancies/" + anStay))).andExpect(jsonPath("$.placeId").value(Long.toString(room306)));

		long pipe = item(room305, "Ống cấp nước 305");
		String maintenance = id(write("/maintenance", """
				{"itemId":"%d","kind":"REPAIR","work":"Thay ống và đầu nối 305","doneOn":"%s","cost":"380000"}
				""".formatted(pipe, this.today)).andExpect(status().isCreated()), "$.id");
		amount(work, """
				{"version":0,"estimate":"300000","maintenanceId":"%s"}
				""".formatted(maintenance)).andExpect(status().isOk());
		this.mvc.perform(asA(get(repair))).andExpect(jsonPath("$.repair.review.status").value("AWAITING_RECEIPT"));
		act(actions, 13, mai, "RECONCILE", "Đối chiếu đúng khoản đã dùng", "").andExpect(status().isBadRequest());
		act(actions, 13, mai, "RECONCILE", "Khớp phiếu bảo trì và chứng từ", ",\"receipt\":\"HD-305\"").andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.review.status").value("RECONCILED"))
			.andExpect(jsonPath("$.repair.review.difference").value("-10000"));
		String month = YearMonth.from(this.today).toString();
		checkReportAndExcel(room305, work, maintenance, month);
		this.mvc.perform(asA(put("/maintenance/" + maintenance)).contentType(MediaType.APPLICATION_JSON).content("""
				{"version":1,"kind":"REPAIR","work":"Thay ống và đầu nối 305","doneOn":"%s","cost":"410000"}
				""".formatted(this.today))).andExpect(status().isOk());
		this.mvc.perform(asA(get(repair))).andExpect(jsonPath("$.repair.review.status").value("EXCEEDS_APPROVAL"))
			.andExpect(jsonPath("$.repair.review.difference").value("20000"));
		this.mvc.perform(asA(get("/costs/reconciliation")).param("rootId", Long.toString(room305)))
			.andExpect(jsonPath("$.totals.count").value(1)).andExpect(jsonPath("$.totals.actual").value("410000"))
			.andExpect(jsonPath("$.items[0].repairReview").value("EXCEEDS_APPROVAL"));
		act(actions, 14, mai, "RECONCILE", "Thử chốt thường khoản đã sửa", ",\"receipt\":\"HD-305\"").andExpect(status().isConflict());
		act(actions, 14, mai, "COST_EXCEPTION", "Ghi điều chỉnh theo chứng từ phát sinh", ",\"receipt\":\"HD-305-DC\"")
			.andExpect(status().isOk()).andExpect(jsonPath("$.repair.review.status").value("EXCEPTION"));
		this.mvc.perform(asB(get(repair))).andExpect(status().isNotFound());
	}

	@Test
	void retainsThePriorApprovalOnDeclineAndRequiresFreshApprovalAndBookingForAnotherVendor() throws Exception {
		long mai = person("Mai");
		String actions = "/work-items/" + work("Đổi nhà cung cấp") + "/outsourced-repair/actions";
		start(actions, mai);
		int expired = quote(actions, 1, "Thợ cũ", "Khảo sát", 200000, this.today.minusDays(1));
		act(actions, 2, mai, "SELECT_QUOTE", "Thử chọn báo giá quá hạn", revision(expired)).andExpect(status().isConflict());
		int initial = quote(actions, 2, "Thợ cũ", "Thay ống", 320000, this.today);
		act(actions, 3, mai, "SELECT_QUOTE", "Chọn báo giá hiện hành", revision(initial)).andExpect(status().isOk());
		act(actions, 4, mai, "APPROVE", "Duyệt lần đầu", revision(initial)).andExpect(status().isOk());
		act(actions, 5, this.hung, "BOOK", "Chốt lịch cũ", booking(initial))
			.andExpect(status().isOk());
		int extra = quote(actions, 6, "Thợ cũ", "Thay thêm van", 390000, this.today.plusDays(1));
		act(actions, 7, mai, "SELECT_QUOTE", "Xin duyệt phần van", revision(extra)).andExpect(status().isOk());
		act(actions, 8, mai, "DECLINE", "Giữ phạm vi thay ống", revision(extra)).andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.approvedQuote").value(initial))
			.andExpect(jsonPath("$.repair.stage").value("BOOKED"));
		act(actions, 9, this.hung, "CLEAR_BOOKING", "Nhà cung cấp rút lịch", "").andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.events[0].appointmentAt").exists());
		int other = quote(actions, 10, "Thợ mới", "Thay ống", 350000, this.today.plusDays(1));
		act(actions, 11, mai, "SELECT_QUOTE", "Chọn nhà cung cấp thay thế", revision(other)).andExpect(status().isOk());
		act(actions, 12, this.hung, "BOOK", "Thử đặt báo giá chưa duyệt", booking(other))
			.andExpect(status().isConflict());
		act(actions, 12, mai, "APPROVE", "Đổi nhà cung cấp", revision(other)).andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.appointmentAt").doesNotExist()).andExpect(jsonPath("$.repair.stage").value("APPROVED"));
		act(actions, 13, this.hung, "BOOK", "Chốt lịch mới", booking(other))
			.andExpect(status().isOk()).andExpect(jsonPath("$.repair.stage").value("BOOKED"));
	}

	@Test
	void keepsAnEmergencyExpenseWithoutManufacturingPriorApproval() throws Exception {
		long mai = person("Mai");
		String work = work("Chặn tràn nước");
		String repair = "/work-items/" + work + "/outsourced-repair";
		String actions = repair + "/actions";
		start(actions, mai);
		int proposal = quote(actions, 1, "Thợ trực", "Thay ống bị vỡ", 405000, this.today.plusDays(1));
		act(actions, 2, mai, "SELECT_QUOTE", "Đang xin duyệt", revision(proposal)).andExpect(status().isOk());
		act(actions, 3, this.hung, "EMERGENCY_FINISHED", "Đã thay ống khẩn để chặn tràn trước khi có quyết định", "")
			.andExpect(status().isOk());
		act(actions, 4, mai, "APPROVE", "Thử duyệt hồi tố", revision(proposal)).andExpect(status().isConflict());
		act(actions, 4, mai, "DECLINE", "Chuyển đối soát ngoại lệ phần đã làm", revision(proposal)).andExpect(status().isOk());
		act(actions, 5, mai, "INSPECT_PASS", "Đã thử khóa nước", "").andExpect(status().isOk());
		amount(work, """
				{"version":0,"actual":"405000","spentOn":"%s"}
				""".formatted(this.today)).andExpect(status().isOk());
		this.mvc.perform(asA(get(repair))).andExpect(jsonPath("$.repair.review.status").value("NO_APPROVAL"));
		act(actions, 6, mai, "RECONCILE", "Thử đối soát thường", ",\"receipt\":\"KHAN-305\"").andExpect(status().isConflict());
		act(actions, 6, mai, "FOLLOW_UP_COST", "Mai xác minh phạm vi và nhận bàn giao chứng từ",
				",\"reviewOn\":\"" + this.today.plusDays(1) + "\"").andExpect(status().isOk())
			.andExpect(jsonPath("$.repair.review.status").value("FOLLOW_UP"));
		act(actions, 7, mai, "COST_EXCEPTION", "Xử lý khoản đã chi theo quyết định ngoại lệ", ",\"receipt\":\"KHAN-305\"")
			.andExpect(status().isOk()).andExpect(jsonPath("$.repair.review.status").value("EXCEPTION"))
			.andExpect(jsonPath("$.repair.review.approved").doesNotExist()).andExpect(jsonPath("$.repair.review.actual").value("405000"));
	}

	private void checkReportAndExcel(long room, String work, String maintenance, String month) throws Exception {
		this.mvc.perform(asA(get("/costs/reconciliation")).param("rootId", Long.toString(room)).param("from", month).param("to", month))
			.andExpect(status().isOk()).andExpect(jsonPath("$.totals.count").value(1))
			.andExpect(jsonPath("$.totals.actual").value("380000")).andExpect(jsonPath("$.items[0].workId").value(work))
			.andExpect(jsonPath("$.items[0].maintenanceId").value(maintenance))
			.andExpect(jsonPath("$.items[0].approvedAmount").value("390000"))
			.andExpect(jsonPath("$.items[0].actualMinusApproved").value("-10000"))
			.andExpect(jsonPath("$.items[0].repairReview").value("RECONCILED"));
		byte[] bytes = this.mvc.perform(asA(get("/exports/cost-reconciliation.xlsx")).param("rootId", Long.toString(room))
				.param("from", month).param("to", month)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
		try (var book = new ReadableWorkbook(new ByteArrayInputStream(bytes))) {
			var rows = book.getFirstSheet().read();
			assertThat(rows).hasSize(2);
			var row = rows.get(1);
			assertThat(row.getCellAsNumber(4)).hasValueSatisfying(amount -> assertThat(amount).isEqualByComparingTo("380000"));
			assertThat(row.getCellAsString(5)).contains(work);
			assertThat(row.getCellAsString(6)).contains(maintenance);
			assertThat(row.getCellAsNumber(8)).hasValueSatisfying(value -> assertThat(value).isEqualByComparingTo("390000"));
			assertThat(row.getCellAsNumber(9)).hasValueSatisfying(value -> assertThat(value).isEqualByComparingTo("-10000"));
			assertThat(row.getCellAsString(10)).contains("Đã đối soát");
		}
	}

	private String work(String title) throws Exception {
		return id(write("/work-items", """
				{"title":"%s","subjectType":"PLACE","subjectId":"%d","expectedResult":"Hoàn tất kiểm tra",
				 "assigneeId":"%d","dueOn":"%s"}
				""".formatted(title, this.room, this.tung, this.today)).andExpect(status().isCreated()), "$.work.id");
	}

	private void start(String path, long approver) throws Exception {
		act(path, 0, this.tung, "START", "Đề xuất thuê thợ kiểm tra", ",\"approverId\":\"" + approver + "\"")
			.andExpect(status().isOk()).andExpect(jsonPath("$.repair.stage").value("ASSESSING"));
	}

	private int quote(String path, int version, String vendor, String scope, long price, LocalDate through) throws Exception {
		return JsonPath.read(body(act(path, version, this.hung, "ADD_QUOTE", "Hùng nhận báo giá", """
				,"quote":{"vendor":"%s","contact":"Liên hệ qua điện thoại","scope":"%s",
				 "priceBasis":"Gồm công và vật tư","amount":"%d","validThrough":"%s"}
				""".formatted(vendor, scope, price, through)).andExpect(status().isOk())), "$.repair.quotes[0].revision");
	}

	private void waitFor305(long guest, long mai) throws Exception {
		write("/stay-waitlist", """
				{"personId":"%d","ownerId":"%d","requestKey":"%s","note":"Chờ 305",
				 "criteria":{"startsOn":"%s","endsOn":"%s","channel":"PHONE","reviewAt":"%s"}}
				""".formatted(guest, mai, UUID.randomUUID(), this.today.plusDays(1), this.today.plusDays(2), future()))
			.andExpect(status().isCreated());
	}

	private ResultActions waitlist(long room) throws Exception {
		return this.mvc.perform(asA(get("/stay-waitlist")).param("roomId", Long.toString(room))).andExpect(status().isOk());
	}

	private ResultActions amount(String work, String body) throws Exception {
		return this.mvc.perform(asA(put("/work-items/" + work + "/cost")).contentType(MediaType.APPLICATION_JSON).content(body));
	}

	private ResultActions act(String path, int version, long actor, String action, String note, String extra) throws Exception {
		return write(path, """
				{"version":%d,"actorId":"%d","action":"%s","note":"%s","reason":"%s"%s}
				""".formatted(version, actor, action, note, note, extra));
	}

	private ResultActions write(String path, String body) throws Exception {
		return this.mvc.perform(asA(post(path)).contentType(MediaType.APPLICATION_JSON).content(body));
	}

	private static String id(ResultActions result, String path) throws Exception {
		return JsonPath.read(body(result), path);
	}

	private static String revision(int number) { return ",\"quoteRevision\":" + number; }

	private static String booking(int number) { return revision(number) + ",\"appointmentAt\":\"" + future() + "\""; }

	private static Instant future() { return Instant.now().plusSeconds(3600); }
}
