package com.home_platform.registry.roomops;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class RoomOperationsIT extends HandoverTestData {

	@Test
	void reportFromAnOccupantBlocksNewArrivalsButAllowsReturnAndKeepsTheAgreedReplacementRoom() throws Exception {
		long binhStay = planned(this.room, this.binh, this.today, this.today);
		checkIn(binhStay, this.today, "[]").andExpect(status().isCreated());
		long an = person("An");
		long mai = person("Mai");
		long tomorrowStay = planned(this.room, an, this.today.plusDays(1), this.today.plusDays(2));
		long replacement = place(null, "Phòng 306", 2);
		String request = reportBody(UUID.randomUUID(), binhStay);
		String report = JsonPath.read(body(write("/resident-reports", request).andExpect(status().isCreated())), "$.report.id");
		write("/resident-reports", request).andExpect(status().isCreated()).andExpect(jsonPath("$.report.id").value(report))
			.andExpect(jsonPath("$.events.length()").value(1));
		this.mvc.perform(asB(get("/resident-reports/" + report))).andExpect(status().isNotFound());
		String actions = "/resident-reports/" + report + "/actions";
		write(actions, """
				{"version":1,"actorId":"%d","action":"VERIFY","severity":"HANDOVER","note":"Đã kiểm tra rò nước"}
				""".formatted(mai)).andExpect(status().isOk());
		String withWork = body(write(actions, """
				{"version":2,"actorId":"%d","action":"CREATE_WORK","title":"Sửa nước","expectedResult":"Kiểm tra lại nguồn rò",
				 "personId":"%d","dueOn":"%s","note":"Giao thợ sửa"}
				""".formatted(mai, this.tung, this.today)).andExpect(status().isOk()));
		String work = JsonPath.read(withWork, "$.work[0].id");
		String suspension = suspend(report, mai, this.today.plusDays(1), false);
		this.mvc.perform(asA(get("/room-suspensions/" + suspension)))
			.andExpect(jsonPath("$.affected[?(@.stage == 'ACTIVE')].id").value(hasItem(Long.toString(binhStay))))
			.andExpect(jsonPath("$.affected[?(@.stage == 'PLANNED')].id").value(hasItem(Long.toString(tomorrowStay))));
		this.mvc.perform(asA(get("/handover-schedule").param("from", this.today.toString()).param("days", "2")))
			.andExpect(status().isOk()).andExpect(jsonPath("$[?(@.kind == 'ARRIVAL' && @.stage == 'PLANNED')].suspensions[0].id")
				.value(hasItem(suspension)));
		planStay(this.room, person("Cúc"), this.today.plusDays(1), this.today.plusDays(3), "Kiểm tra ngoại lệ")
			.andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ROOM_SUSPENDED"));
		checkIn(tomorrowStay, this.today, "[]").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ROOM_SUSPENDED"));
		checkOut(binhStay, this.today, this.today, "[]").andExpect(status().isCreated());
		write("/occupancies/" + tomorrowStay + "/reschedule", """
				{"version":%d,"placeId":"%d","plannedStartDate":"%s","plannedEndDate":"%s","reason":"An đồng ý đổi sang 306"}
				""".formatted(versionOf(tomorrowStay), replacement, this.today.plusDays(1), this.today.plusDays(2)))
			.andExpect(status().isOk());
		String release = action(1, mai, "RELEASE", "Lan kiểm tra khô ráo");
		write("/room-suspensions/" + suspension + "/actions", release).andExpect(status().isConflict());
		write("/work-items/" + work + "/actions", """
				{"version":1,"action":"COMPLETE","actorId":"%d","reason":"Lan kiểm tra lại, hết rò nước"}
				""".formatted(mai)).andExpect(status().isOk());
		write("/room-suspensions/" + suspension + "/actions", release).andExpect(status().isOk())
			.andExpect(jsonPath("$.suspension.state").value("RELEASED"))
			.andExpect(jsonPath("$.affected[?(@.id == '" + tomorrowStay + "')].placeId").value(hasItem(Long.toString(replacement))));
		write(actions, action(3, mai, "READY_TO_REPLY", "Đã kiểm tra")).andExpect(status().isOk());
		write(actions, """
				{"version":4,"actorId":"%d","action":"CLOSE","replyOutcome":"NOTIFIED","note":"Hùng đã báo cho Bình"}
				""".formatted(this.hung)).andExpect(status().isOk()).andExpect(jsonPath("$.report.status").value("CLOSED"));
		planStay(this.room, person("Dung"), this.today.plusDays(1), this.today.plusDays(2), null)
			.andExpect(status().isCreated());
		this.mvc.perform(asA(get("/occupancies/" + tomorrowStay))).andExpect(jsonPath("$.placeId").value(Long.toString(replacement)));
	}

	@Test
	void futureDecisionChecksInclusiveDatesAndTreatsOnlyLaterStaysAsConditional() throws Exception {
		String firstDay = this.today.plusDays(1).toString();
		String lastDay = this.today.plusDays(2).toString();
		write("/room-suspensions", """
				{"placeId":"%d","ownerId":"%d","actorId":"%d","reason":"Sửa trước khi bàn giao",
				 "startsOn":"%s","expectedThrough":"%s","reviewAt":"%s"}
				""".formatted(this.room, this.hung, this.hung, firstDay, lastDay, nextUpdate())).andExpect(status().isCreated());
		planStay(this.room, this.binh, this.today, this.today, null).andExpect(status().isCreated());
		planStay(this.room, person("An"), this.today.plusDays(2), this.today.plusDays(4), null)
			.andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ROOM_SUSPENDED"));
		long future = planned(this.room, person("Cúc"), this.today.plusDays(3), this.today.plusDays(4));
		this.mvc.perform(asA(get("/handover-schedule").param("from", this.today.toString()).param("days", "7")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[?(@.stayId == '" + future + "' && @.kind == 'ARRIVAL')].suspensions[0].restriction")
				.value(hasItem("CONDITIONAL")));
	}

	private String suspend(String report, long actor, LocalDate through, boolean temporary) throws Exception {
		String created = body(write("/room-suspensions", """
				{"placeId":"%d","reportId":"%s","ownerId":"%d","actorId":"%d","reason":"Rò nước", "startsOn":"%s",
				 "expectedThrough":"%s","reviewAt":"%s","temporary":%s}
				""".formatted(this.room, report, actor, actor, this.today, through, nextUpdate(), temporary))
			.andExpect(status().isCreated()));
		return JsonPath.read(created, "$.suspension.id");
	}

	private String reportBody(UUID key, long stay) {
		return """
				{"requestKey":"%s","placeId":"%d","occupancyId":"%d","reporterId":"%d","ownerId":"%d",
				 "channel":"PHONE","description":"Bình báo rò nước","receivedAt":"%s","nextUpdateAt":"%s"}
				""".formatted(key, this.room, stay, this.binh, this.hung, Instant.now().minusSeconds(10), nextUpdate());
	}

	private static String action(int version, long actor, String action, String note) {
		return """
				{"version":%d,"actorId":"%d","action":"%s","note":"%s"}
				""".formatted(version, actor, action, note);
	}

	private static Instant nextUpdate() {
		return Instant.now().plusSeconds(3600);
	}

	private ResultActions write(String path, String payload) throws Exception {
		return this.mvc.perform(asA(post(path)).contentType(MediaType.APPLICATION_JSON).content(payload));
	}
}
