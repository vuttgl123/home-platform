package com.home_platform.registry.waitinglist;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import com.home_platform.registry.place.Place;
import com.home_platform.registry.waitinglist.WaitingList.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class WaitingListRepository {
	private static final String NEEDS = """
			SELECT n.*, person.full_name AS person_name, owner.full_name AS owner_name,
			       proposed.full_name AS proposed_name, root.name AS root_name, type.name AS type_name
			FROM reg_stay_waiting_need n
			JOIN reg_person person ON person.workspace_id = n.workspace_id AND person.id = n.person_id
			JOIN reg_person owner ON owner.workspace_id = n.workspace_id AND owner.id = n.owner_id
			LEFT JOIN reg_person proposed ON proposed.workspace_id = n.workspace_id AND proposed.id = n.proposed_owner_id
			LEFT JOIN reg_place root ON root.workspace_id = n.workspace_id AND root.id = n.root_place_id
			LEFT JOIN reg_place_type type ON type.workspace_id = n.workspace_id AND type.id = n.place_type_id
			WHERE n.workspace_id = :ws
			""";
	private static final String OFFERS = """
			SELECT o.*, p.name AS place_name FROM reg_stay_waiting_offer o
			JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id
			WHERE o.workspace_id = :ws
			""";
	private static final String ROOM_SCOPE = """
			 AND (n.root_place_id IS NULL OR (root.deleted_at IS NULL AND :path LIKE CONCAT(root.path, '%')))
			 AND (n.place_type_id IS NULL OR n.place_type_id = :type)
			""";

	private final JdbcClient jdbc;

	WaitingListRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	List<Need> list(long ws, Place room, Place area, Filters filters, Instant now) {
		var query = this.jdbc.sql(NEEDS + (room == null ? "" : ROOM_SCOPE)
				+ (area == null ? "" : " AND (n.root_place_id IS NULL OR (root.deleted_at IS NULL"
					+ " AND (root.path LIKE CONCAT(:area, '%') OR :area LIKE CONCAT(root.path, '%'))))")
				+ (filters.ownerId() == null ? "" : " AND (n.owner_id = :owner OR n.proposed_owner_id = :owner)")
				+ (filters.from() == null ? "" : " AND n.ends_on >= :from")
				+ (filters.through() == null ? "" : " AND n.starts_on <= :through")
				+ (filters.history() && !filters.due() ? "" : " AND n.status IN ('INCOMPLETE', 'WAITING', 'OFFERED')")
				+ (filters.due() ? """
					 AND (n.review_at <= :now OR EXISTS (SELECT 1 FROM reg_stay_waiting_offer x
					    WHERE x.workspace_id = n.workspace_id AND x.id = n.active_offer_id AND x.outcome = 'OPEN' AND x.deadline_at <= :now))
					""" : "")
				+ " AND n.queue_order > :after ORDER BY n.queue_order LIMIT :limit")
			.param("ws", ws).param("after", filters.after()).param("limit", filters.limit() + 1);
		if (room != null) query.param("path", room.path()).param("type", room.placeTypeId());
		if (area != null) query.param("area", area.path());
		if (filters.ownerId() != null) query.param("owner", filters.ownerId());
		if (filters.from() != null) query.param("from", filters.from());
		if (filters.through() != null) query.param("through", filters.through());
		if (filters.due()) query.param("now", utc(now));
		return query.query(WaitingListRepository::need).list();
	}

	List<Need> earlier(long ws, Place room, Need current) {
		return this.jdbc.sql(NEEDS + ROOM_SCOPE + """
				 AND n.status = 'WAITING' AND n.queue_order < :order
				 AND n.starts_on <= :through AND n.ends_on >= :from ORDER BY n.queue_order
				""").param("ws", ws).param("path", room.path()).param("type", room.placeTypeId())
			.param("order", current.queueOrder()).param("from", current.criteria().startsOn()).param("through", current.criteria().endsOn())
			.query(WaitingListRepository::need).list();
	}

	Optional<Need> find(long ws, long id) {
		return this.jdbc.sql(NEEDS + " AND n.id = :id").param("ws", ws).param("id", id).query(WaitingListRepository::need).optional();
	}

	boolean lock(long ws, long id) {
		return this.jdbc.sql("SELECT id FROM reg_stay_waiting_need WHERE workspace_id = :ws AND id = :id FOR UPDATE")
			.param("ws", ws).param("id", id).query(Long.class).optional().isPresent();
	}

	Optional<Long> received(long ws, String receipt) {
		return this.jdbc.sql("SELECT need_id FROM reg_stay_waiting_event WHERE workspace_id = :ws AND request_key = :key")
			.param("ws", ws).param("key", receipt).query(Long.class).optional();
	}

	Optional<Long> duplicate(long ws, long person, Criteria criteria, long exclude) {
		if (criteria.startsOn() == null || criteria.endsOn() == null) return Optional.empty();
		return this.jdbc.sql("""
				SELECT n.id FROM reg_stay_waiting_need n WHERE n.workspace_id = :ws AND n.person_id = :person AND n.id <> :exclude
				    AND n.starts_on = :starts AND n.ends_on = :ends AND (n.status IN ('INCOMPLETE', 'WAITING', 'OFFERED')
				    OR (n.status = 'PLACED' AND EXISTS (SELECT 1 FROM reg_occupancy o
				        WHERE o.workspace_id = n.workspace_id AND o.id = n.occupancy_id AND o.deleted_at IS NULL
				            AND o.stage IN ('PLANNED', 'ACTIVE') AND o.start_date <= n.ends_on
				            AND (o.end_date IS NULL OR o.end_date >= n.starts_on))))
				ORDER BY n.queue_order LIMIT 1
				""").param("ws", ws).param("person", person).param("exclude", exclude).param("starts", criteria.startsOn())
			.param("ends", criteria.endsOn()).query(Long.class).optional();
	}

	Optional<Long> scheduledForPeriod(long ws, long person, Criteria criteria) {
		if (criteria.startsOn() == null || criteria.endsOn() == null) return Optional.empty();
		return this.jdbc.sql("""
				SELECT id FROM reg_occupancy WHERE workspace_id = :ws AND person_id = :person AND deleted_at IS NULL
				    AND stage IN ('PLANNED', 'ACTIVE') AND COALESCE(planned_start, start_date) = :start
				    AND COALESCE(planned_end, end_date) = :end ORDER BY id LIMIT 1
				""").param("ws", ws).param("person", person).param("start", criteria.startsOn()).param("end", criteria.endsOn())
			.query(Long.class).optional();
	}

	void insert(long ws, long id, Intake request, Criteria criteria, Status status, Instant now) {
		criteria(this.jdbc.sql("""
				INSERT INTO reg_stay_waiting_need (workspace_id, id, person_id, owner_id, starts_on, ends_on, root_place_id,
				    place_type_id, required_note, preferred_note, channel, review_at, status, queue_order, priority_at, created_at)
				VALUES (:ws, :id, :person, :owner, :starts, :ends, :root, :type, :required, :preferred, :channel, :review,
				    :status, :id, :priority, :created)
				"""), criteria).param("ws", ws).param("id", id).param("person", request.personId()).param("owner", request.ownerId())
			.param("status", status.name()).param("priority", utc(criteria.complete() ? now : null)).param("created", utc(now)).update();
	}

	void update(long ws, Need need) {
		criteria(this.jdbc.sql("""
				UPDATE reg_stay_waiting_need SET starts_on = :starts, ends_on = :ends, root_place_id = :root,
				    place_type_id = :type, required_note = :required, preferred_note = :preferred, channel = :channel,
				    review_at = :review, owner_id = :owner, proposed_owner_id = :proposed, status = :status,
				    priority_at = :priority, queue_order = :order, active_offer_id = :offer, occupancy_id = :stay,
				    version_no = version_no + 1 WHERE workspace_id = :ws AND id = :id
				"""), need.criteria()).param("ws", ws).param("id", need.id()).param("owner", need.ownerId())
			.param("proposed", need.proposedOwnerId()).param("status", need.status().name()).param("priority", utc(need.priorityAt()))
			.param("order", need.queueOrder()).param("offer", need.activeOfferId()).param("stay", need.occupancyId()).update();
	}

	private static JdbcClient.StatementSpec criteria(JdbcClient.StatementSpec query, Criteria criteria) {
		return query.param("starts", criteria.startsOn()).param("ends", criteria.endsOn()).param("root", criteria.rootPlaceId())
			.param("type", criteria.placeTypeId()).param("required", criteria.requiredNote()).param("preferred", criteria.preferredNote())
			.param("channel", criteria.channel() == null ? null : criteria.channel().name()).param("review", utc(criteria.reviewAt()));
	}

	private static Need need(ResultSet row, int ignored) throws SQLException {
		String channel = row.getString("channel");
		Criteria criteria = new Criteria(row.getObject("starts_on", LocalDate.class), row.getObject("ends_on", LocalDate.class),
			row.getObject("root_place_id", Long.class), row.getObject("place_type_id", Long.class), row.getString("required_note"),
			row.getString("preferred_note"), channel == null ? null : Channel.valueOf(channel), instant(row, "review_at"));
		return new Need(row.getLong("id"), row.getLong("person_id"), row.getString("person_name"), row.getLong("owner_id"),
			row.getString("owner_name"), row.getObject("proposed_owner_id", Long.class), row.getString("proposed_name"), criteria,
			row.getString("root_name"), row.getString("type_name"), Status.valueOf(row.getString("status")), row.getLong("queue_order"),
			instant(row, "priority_at"), row.getObject("active_offer_id", Long.class), row.getObject("occupancy_id", Long.class),
			instant(row, "created_at"), row.getInt("version_no"));
	}

	List<Offer> offers(long ws, long need) {
		return this.jdbc.sql(OFFERS + " AND o.need_id = :need ORDER BY o.id DESC").param("ws", ws).param("need", need)
			.query(WaitingListRepository::offer).list();
	}

	List<Offer> offersById(long ws, List<Long> ids) {
		if (ids.isEmpty()) return List.of();
		return this.jdbc.sql(OFFERS + " AND o.id IN (:ids)").param("ws", ws).param("ids", ids).query(WaitingListRepository::offer).list();
	}

	List<Offer> roomOffers(long ws, long room, LocalDate from, LocalDate to) {
		return this.jdbc.sql(OFFERS + """
				 AND o.place_id = :room AND o.starts_on <= :through AND o.ends_on >= :from
				 AND o.outcome IN ('ACCEPTED', 'OPEN')
				""").param("ws", ws).param("room", room).param("from", from).param("through", to)
			.query(WaitingListRepository::offer).list();
	}

	boolean previousOffer(long ws, long place, Need need) {
		return this.jdbc.sql("""
				SELECT id FROM reg_stay_waiting_offer WHERE workspace_id = :ws AND need_id = :need AND place_id = :room
				    AND starts_on = :start AND ends_on = :end AND outcome IN ('DECLINED', 'EXPIRED')
				    AND offered_at >= :priority LIMIT 1
				""").param("ws", ws).param("need", need.id()).param("room", place).param("start", need.criteria().startsOn())
			.param("end", need.criteria().endsOn()).param("priority", utc(need.priorityAt())).query(Long.class).optional().isPresent();
	}

	void insertOffer(long ws, Offer offer) {
		this.jdbc.sql("""
				INSERT INTO reg_stay_waiting_offer (workspace_id, id, need_id, place_id, starts_on, ends_on, channel,
				    offered_at, deadline_at, outcome, checked_capacity) VALUES
				    (:ws, :id, :need, :place, :starts, :ends, :channel, :offered, :deadline, 'OPEN', :cap)
				""").param("ws", ws).param("id", offer.id()).param("need", offer.needId()).param("place", offer.placeId())
			.param("starts", offer.startsOn()).param("ends", offer.endsOn()).param("channel", offer.channel().name())
			.param("offered", utc(offer.offeredAt())).param("deadline", utc(offer.deadlineAt())).param("cap", offer.checkedCapacity()).update();
	}

	void updateOffer(long ws, Offer offer) {
		this.jdbc.sql("""
				UPDATE reg_stay_waiting_offer SET outcome = :outcome, responded_at = :responded WHERE workspace_id = :ws AND id = :id
				""").param("ws", ws).param("id", offer.id()).param("outcome", offer.outcome().name())
			.param("responded", utc(offer.respondedAt())).update();
	}

	private static Offer offer(ResultSet row, int ignored) throws SQLException {
		return new Offer(row.getLong("id"), row.getLong("need_id"), row.getLong("place_id"), row.getString("place_name"),
			row.getObject("starts_on", LocalDate.class), row.getObject("ends_on", LocalDate.class), Channel.valueOf(row.getString("channel")),
			instant(row, "offered_at"), instant(row, "deadline_at"), instant(row, "responded_at"), Outcome.valueOf(row.getString("outcome")),
			row.getBoolean("checked_capacity"));
	}

	void event(long ws, long user, long need, String requestKey, Event event) {
		this.jdbc.sql("""
				INSERT INTO reg_stay_waiting_event (workspace_id, id, need_id, request_key, actor_id, actor_name, action,
				    note, offer_id, occupancy_id, occurred_at, recorded_by)
				VALUES (:ws, :id, :need, :key, :actor, :name, :action, :note, :offer, :stay, :at, :user)
				""").param("ws", ws).param("id", event.id()).param("need", need).param("key", requestKey).param("actor", event.actorId())
			.param("name", event.actorName()).param("action", event.action()).param("note", event.note()).param("offer", event.offerId())
			.param("stay", event.occupancyId()).param("at", utc(event.at())).param("user", user).update();
	}

	List<Event> events(long ws, long need) {
		return this.jdbc.sql("SELECT * FROM reg_stay_waiting_event WHERE workspace_id = :ws AND need_id = :need ORDER BY id DESC")
			.param("ws", ws).param("need", need).query((row, ignored) -> new Event(row.getLong("id"), row.getLong("actor_id"),
				row.getString("actor_name"), row.getString("action"), row.getString("note"), row.getObject("offer_id", Long.class),
				row.getObject("occupancy_id", Long.class), instant(row, "occurred_at"))).list();
	}

	private static LocalDateTime utc(Instant value) {
		return value == null ? null : LocalDateTime.ofInstant(value, ZoneOffset.UTC);
	}

	private static Instant instant(ResultSet row, String name) throws SQLException {
		LocalDateTime value = row.getObject(name, LocalDateTime.class);
		return value == null ? null : value.toInstant(ZoneOffset.UTC);
	}
}
