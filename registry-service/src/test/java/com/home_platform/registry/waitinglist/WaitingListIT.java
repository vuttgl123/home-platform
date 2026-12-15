package com.home_platform.registry.waitinglist;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

import com.home_platform.registry.handover.HandoverTestData;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

@Import(WaitingListIT.TimeConfiguration.class)
class WaitingListIT extends HandoverTestData {
	private static final String START = "2026-12-21";
	private static final String END = "2026-12-23";
	private static final Instant ELEVEN = Instant.parse("2026-12-21T04:00:00Z");
	private static final String NOON = "2026-12-21T05:00:00Z";
	private static final String PATH = "/stay-waitlist";
	@Autowired
	private ScenarioClock clock;

	@AfterEach
	void resetTime() {
		this.clock.now.set(ELEVEN);
	}

	@Test
	void linhIsFirstIn305AndHerTimelyReplyBooksExactlyOneStay() throws Exception {
		long room305 = place(null, "Phòng 305", 1);
		long room306 = place(null, "Phòng 306", 1);
		long an = person("An");
		long anStay = planned(room306, an, this.today, this.today.plusDays(2));
		long mai = person("Mai");
		write(PATH, intakeBody(an, mai, START, END, UUID.randomUUID())).andExpect(status().isConflict())
			.andExpect(jsonPath("$.code").value("ALREADY_SCHEDULED"));
		String linh = intake(person("Linh"), mai, START, END);
		String hoa = intake(person("Hòa"), mai, START, END);
		String suspension = suspension(room305, mai);
		appear(room305).andExpect(jsonPath("$.items[0].need.id").value(linh))
			.andExpect(jsonPath("$.items[0].roomAvailability").value("SUSPENDED"));
		offer(linh, 1, mai, room305, NOON).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("SUSPENDED"));
		release(suspension, mai);
		appear(room305).andExpect(jsonPath("$.items[0].need.personName").value("Linh"))
			.andExpect(jsonPath("$.items[1].need.personName").value("Hòa"))
			.andExpect(jsonPath("$.items[0].roomAvailability").value("READY"));
		offer(hoa, 1, mai, room305, NOON).andExpect(status().isConflict());
		String proposal = offerId(offer(linh, 1, mai, room305, NOON));
		offer(hoa, 1, mai, room305, NOON).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("OTHER_OFFER"));
		read(PATH + "/" + linh + "/matches").andExpect(jsonPath("$.items[?(@.name == 'Phòng 305')].free").value(hasItem(1)));
		this.clock.now.set(ELEVEN.plusSeconds(1800));
		act(linh, 2, mai, proposal, "ACCEPT").andExpect(status().isOk()).andExpect(jsonPath("$.entry.activeOffer.outcome").value("ACCEPTED"));
		String confirmed = body(act(linh, 3, mai, proposal, "BOOK").andExpect(status().isOk())
			.andExpect(jsonPath("$.entry.need.status").value("PLACED")));
		String stay = JsonPath.read(confirmed, "$.entry.need.occupancyId");
		act(linh, 3, mai, proposal, "BOOK").andExpect(status().isOk()).andExpect(jsonPath("$.entry.need.occupancyId").value(stay));
		read("/occupancies/" + stay).andExpect(jsonPath("$.stage").value("PLANNED"));
		read(PATH + "/" + hoa).andExpect(jsonPath("$.entry.need.status").value("WAITING"));
		offer(hoa, 1, mai, room305, NOON).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FULL"));
		read("/occupancies/" + anStay).andExpect(jsonPath("$.placeId").value(Long.toString(room306)));
	}

	@Test
	void maiOffersTheSlotToHoaAfterLinhExpiresAndLateReplyCannotTakeItBack() throws Exception {
		long room305 = place(null, "Phòng 305", 1);
		long mai = person("Mai");
		String linh = intake(person("Linh"), this.hung, START, END);
		String hoa = intake(person("Hòa"), mai, START, END);
		String proposal = offerId(offer(linh, 1, this.hung, room305, NOON));
		write(PATH + "/" + linh + "/actions", """
				{"version":2,"actorId":"%d","action":"HAND_OFF","ownerId":"%d","note":"Chờ Linh phản hồi trước 12 giờ"}
				""".formatted(this.hung, mai)).andExpect(status().isOk());
		write(PATH + "/" + linh + "/actions", """
				{"version":3,"actorId":"%d","action":"TAKE_OVER","note":"Đã nhận theo dõi từ Hùng"}
				""".formatted(mai)).andExpect(status().isOk()).andExpect(jsonPath("$.entry.activeOffer.deadlineAt").value(NOON));
		act(linh, 4, mai, proposal, "EXPIRE").andExpect(status().isConflict());
		this.clock.now.set(Instant.parse(NOON));
		this.mvc.perform(asA(get(PATH).param("roomId", Long.toString(room305)).param("due", "true").param("ownerId", Long.toString(mai))
			.param("from", START).param("through", END))).andExpect(status().isOk())
			.andExpect(jsonPath("$.items[0].need.id").value(linh));
		act(linh, 4, mai, proposal, "EXPIRE").andExpect(status().isOk()).andExpect(jsonPath("$.entry.need.status").value("WAITING"));
		String hoaOffer = offerId(offer(hoa, 1, mai, room305, "2026-12-21T06:00:00Z"));
		this.clock.now.set(Instant.parse("2026-12-21T05:15:00Z"));
		act(linh, 5, mai, proposal, "ACCEPT").andExpect(status().isOk())
			.andExpect(jsonPath("$.entry.need.status").value("WAITING")).andExpect(jsonPath("$.events[0].action").value("LATE_REPLY"));
		act(linh, 6, mai, proposal, "BOOK").andExpect(status().isConflict());
		act(hoa, 2, mai, hoaOffer, "ACCEPT").andExpect(status().isOk());
		act(hoa, 3, mai, hoaOffer, "BOOK").andExpect(status().isOk()).andExpect(jsonPath("$.entry.need.status").value("PLACED"));
	}

	@Test
	void offerDoesNotReserveCapacityAndAttemptAfterACompetingBookingReturnsToWaiting() throws Exception {
		long room305 = place(null, "Phòng 305", 1);
		String linh = intake(person("Linh"), this.hung, START, END);
		String proposal = offerId(offer(linh, 1, this.hung, room305, NOON));
		act(linh, 2, this.hung, proposal, "ACCEPT").andExpect(status().isOk());
		planned(room305, person("Người đã xếp"), this.today.plusDays(1), this.today.plusDays(1));
		act(linh, 3, this.hung, proposal, "BOOK").andExpect(status().isOk())
			.andExpect(jsonPath("$.entry.need.status").value("WAITING"))
			.andExpect(jsonPath("$.entry.need.occupancyId").doesNotExist())
			.andExpect(jsonPath("$.offers[0].outcome").value("UNAVAILABLE"));
		offer(linh, 4, this.hung, room305, NOON).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FULL"));
	}

	@Test
	void duplicateIntakeAddsOneContactAndRetainsTheQueueOrderOnRetry() throws Exception {
		long person = person("Linh");
		String first = intake(person, this.hung, START, END);
		String req = intakeBody(person, this.tung, START, END, UUID.randomUUID());
		write(PATH, req).andExpect(status().isCreated()).andExpect(jsonPath("$.entry.need.id").value(first))
			.andExpect(jsonPath("$.entry.need.ownerId").value(Long.toString(this.hung)))
			.andExpect(jsonPath("$.events[0].action").value("MORE_CONTACT"));
		write(PATH, req).andExpect(status().isCreated()).andExpect(jsonPath("$.events", hasSize(2)));
		this.mvc.perform(asB(get(PATH + "/" + first))).andExpect(status().isNotFound());
	}

	private ResultActions appear(long room) throws Exception {
		return this.mvc.perform(asA(get(PATH).param("roomId", Long.toString(room)))).andExpect(status().isOk());
	}

	private ResultActions read(String path) throws Exception {
		return this.mvc.perform(asA(get(path))).andExpect(status().isOk());
	}

	private String intake(long person, long owner, String start, String end) throws Exception {
		return JsonPath.read(body(write(PATH, intakeBody(person, owner, start, end, UUID.randomUUID())).andExpect(status().isCreated())), "$.entry.need.id");
	}

	private static String intakeBody(long person, long owner, String start, String end, UUID request) {
		return """
				{"personId":"%d","ownerId":"%d","requestKey":"%s","note":"Nhận nhu cầu",
				 "criteria":{"startsOn":"%s","endsOn":"%s","channel":"PHONE","reviewAt":"%s"}}
				""".formatted(person, owner, request, start, end, NOON);
	}

	private ResultActions offer(String need, int version, long actor, long room, String deadline) throws Exception {
		return write(PATH + "/" + need + "/actions", """
				{"version":%d,"actorId":"%d","placeId":"%d","action":"OFFER","note":"Gọi đề nghị phòng",
				 "deadlineAt":"%s","channel":"PHONE"}
				""".formatted(version, actor, room, deadline));
	}

	private static String offerId(ResultActions created) throws Exception {
		return JsonPath.read(body(created.andExpect(status().isOk())), "$.entry.activeOffer.id");
	}

	private ResultActions act(String need, int version, long actor, String offer, String action) throws Exception {
		return write(PATH + "/" + need + "/actions", """
				{"version":%d,"actorId":"%d","offerId":"%s","action":"%s","note":"Ghi kết quả qua điện thoại"}
				""".formatted(version, actor, offer, action));
	}

	private String suspension(long room, long actor) throws Exception {
		return JsonPath.read(body(write("/room-suspensions", """
				{"placeId":"%d","ownerId":"%d","actorId":"%d","reason":"Sửa rò nước phòng 305",
				 "startsOn":"%s","expectedThrough":"%s","reviewAt":"%s"}
				""".formatted(room, actor, actor, START, START, NOON)).andExpect(status().isCreated())), "$.suspension.id");
	}

	private void release(String id, long actor) throws Exception {
		write("/room-suspensions/" + id + "/actions", """
				{"version":1,"action":"RELEASE","actorId":"%d","note":"Đã kiểm tra nước và khóa"}
				""".formatted(actor)).andExpect(status().isOk());
	}

	private ResultActions write(String url, String payload) throws Exception {
		return this.mvc.perform(asA(post(url)).contentType(MediaType.APPLICATION_JSON).content(payload));
	}

	@TestConfiguration(proxyBeanMethods = false)
	static class TimeConfiguration {
		@Bean
		@Primary
		ScenarioClock waitingListClock() { return new ScenarioClock(); }
	}

	static class ScenarioClock extends Clock {
		private final AtomicReference<Instant> now = new AtomicReference<>(ELEVEN);
		@Override public ZoneId getZone() { return ZoneOffset.UTC; }
		@Override public Clock withZone(ZoneId zone) { return Clock.fixed(instant(), zone); }
		@Override public Instant instant() { return this.now.get(); }
	}
}
