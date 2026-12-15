package com.home_platform.registry.work;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.registry.todo.Todo;
import com.home_platform.registry.todo.TodoService;
import org.springframework.stereotype.Service;

/** Turn live reminders into durable work while retaining work whose reminder window changed. */
@Service
class WorkProjection {

	private final WorkRepository repository;
	private final WorkEventRepository events;
	private final WorkSourceRepository sources;
	private final TodoService todos;
	private final OutsourcedRepairRepository outsourced;

	WorkProjection(WorkRepository repository, WorkEventRepository events, WorkSourceRepository sources, TodoService todos,
			OutsourcedRepairRepository outsourced) {
		this.repository = repository;
		this.events = events;
		this.sources = sources;
		this.todos = todos;
		this.outsourced = outsourced;
	}

	List<WorkItem> collect(WorkspaceContext context, LocalDate today) {
		long ws = context.workspaceId();
		List<WorkItem> rows = this.repository.rows(ws);
		Map<String, Todo> reminders = new HashMap<>(this.todos.all(ws).stream()
			.collect(Collectors.toMap(WorkProjection::sourceKey, Function.identity())));
		Map<Long, WorkItem> coveredPreps = rows.stream().filter(row -> row.status().active() && row.blockingPrepId() != null)
			.collect(Collectors.toMap(WorkItem::blockingPrepId, Function.identity(), (first, second) -> first));
		Map<Long, WorkSourceRepository.Responsibility> responsibilities = this.sources.responsibilities(ws).stream()
			.collect(Collectors.toMap(WorkSourceRepository.Responsibility::placeId, Function.identity()));
		List<WorkItem> result = new ArrayList<>();
		for (WorkItem row : rows) {
			Todo current = reminders.remove(row.sourceKey());
			WorkItem latest = refresh(context, today, row, current, coveredPreps);
			result.add(latest);
		}
		reminders.forEach((key, todo) -> {
			if (!key.startsWith("PLACE_PREP:") || !coveredPreps.containsKey(sourceId(key))) {
				result.add(fromReminder(context, key, todo, responsibilities));
			}
		});
		addCycles(context, today, result);
		return result;
	}

	private WorkItem refresh(WorkspaceContext ctx, LocalDate today, WorkItem row, Todo current,
			Map<Long, WorkItem> coveredPreps) {
		String key = row.sourceKey();
		if (row.status() == WorkStatus.NOT_APPLICABLE && current != null && row.result() != null
				&& row.result().equals("Hồ sơ liên quan không còn phát sinh việc này")) {
			return change(ctx, row, row.withStatus(row.nextStep() == null ? WorkStatus.OPEN : WorkStatus.IN_PROGRESS)
				.withDueOn(current.dueOn()).withSourceDueOn(current.dueOn()).withResult(null).withResolvedOn(null),
					"SOURCE_REOPENED", "Hồ sơ liên quan lại cần xử lý", today);
		}
		if (key == null || key.startsWith("CYCLE:") || !row.status().active()) {
			return row;
		}
		boolean covered = key.startsWith("PLACE_PREP:") && coveredPreps.containsKey(sourceId(key));
		if ((covered || current == null) && this.outsourced.find(ctx.workspaceId(), row.id())
				.filter(repair -> repair.stage() != OutsourcedRepair.Stage.CANCELLED).isPresent()) {
			return row;
		}
		if (covered) {
			String reason = "Điều kiện chuẩn bị đã được theo dõi cùng việc " + coveredPreps.get(sourceId(key)).id();
			return change(ctx, row, row.withStatus(WorkStatus.NOT_APPLICABLE).withResult(reason).withResolvedOn(today),
					"LINKED", reason, today);
		}
		if (current != null && !Objects.equals(current.dueOn(), row.sourceDueOn())) {
			WorkItem changed = row.withDueOn(current.dueOn()).withSourceDueOn(current.dueOn());
			if (changed.remindOn() != null && changed.remindOn().isAfter(changed.dueOn())) changed = changed.withRemindOn(null);
			return change(ctx, row, changed, "SOURCE_DUE_CHANGED", "Hạn thay đổi theo hồ sơ liên quan", today);
		}
		return current != null ? row : withoutReminder(ctx, today, row, key);
	}

	private WorkItem withoutReminder(WorkspaceContext ctx, LocalDate today, WorkItem row, String key) {
		long ws = ctx.workspaceId();
		if (key.startsWith("ARRIVAL:") || key.startsWith("MOVE_OUT:") || key.startsWith("STAY_REVIEW:")) {
			WorkSourceRepository.StaySource source = this.sources.stay(ws, row.subjectId(), sourceType(key)).orElse(null);
			if (source != null && !"CANCELLED".equals(source.stage())) {
				boolean arrival = key.startsWith("ARRIVAL:");
				if ((arrival && ("ACTIVE".equals(source.stage()) || "ENDED".equals(source.stage())))
						|| (key.startsWith("MOVE_OUT:") && "ENDED".equals(source.stage()))) {
					String note = arrival ? "Đã xác nhận nhận chỗ" : "Đã xác nhận trả chỗ";
					WorkItem finished = row.withAssigneeId(row.assigneeId() == null ? source.staffId() : row.assigneeId());
					return finish(ctx, row, finished, note, source.handedOn() == null ? today : source.handedOn());
				}
				if (!(key.startsWith("STAY_REVIEW:") && "ENDED".equals(source.stage()))) {
					LocalDate due = arrival ? source.startOn() : key.startsWith("MOVE_OUT:") ? source.endOn() : null;
					if (due != null && !Objects.equals(due, row.sourceDueOn())) {
						return change(ctx, row, row.withDueOn(due).withSourceDueOn(due).withRemindOn(null),
								"SOURCE_DUE_CHANGED", "Hạn thay đổi theo lượt ở", today);
					}
					return row;
				}
			}
		}
		else if (key.startsWith("HANDOVER_ISSUE:") || key.startsWith("PLACE_PREP:")) {
			WorkSourceRepository.FollowSource follow = this.sources.follow(ws, sourceType(key), sourceId(key)).orElse(null);
			if (follow != null && follow.finishedOn() != null) {
				if (row.blockingPrepId() != null && this.sources.follow(ws, "PLACE_PREP", row.blockingPrepId())
					.map(prep -> prep.finishedOn() == null).orElse(false)) return row;
				return finish(ctx, row, row, follow.result() != null ? follow.result() : "Đã xác nhận hoàn tất",
						follow.finishedOn());
			}
		}
		else if (key.startsWith("DOCUMENT:") && this.sources.documentReplaced(ws, sourceId(key))) {
			return finish(ctx, row, row, "Đã gia hạn giấy tờ", today);
		}
		String reason = "Hồ sơ liên quan không còn phát sinh việc này";
		return change(ctx, row, row.withStatus(WorkStatus.NOT_APPLICABLE).withResult(reason).withResolvedOn(today)
			.withProposedAssigneeId(null).withRemindOn(null), "SOURCE_ENDED", reason, today);
	}

	private WorkItem finish(WorkspaceContext ctx, WorkItem old, WorkItem row, String note, LocalDate on) {
		return change(ctx, old, row.withStatus(WorkStatus.DONE).withResult(note).withResolvedOn(on)
			.withProposedAssigneeId(null).withRemindOn(null), "SOURCE_COMPLETED", note, on);
	}

	private WorkItem fromReminder(WorkspaceContext ctx, String key, Todo todo,
			Map<Long, WorkSourceRepository.Responsibility> responsibilities) {
		String action = switch (todo.kind()) {
			case ARRIVAL -> "Nhận chỗ";
			case MOVE_OUT -> "Trả chỗ";
			case STAY_REVIEW -> "Xem lại lượt";
			case HANDOVER_ISSUE -> "Xử lý chênh lệch";
			case DOCUMENT -> "Xem lại giấy tờ";
			case PLACE_PREP -> "Chuẩn bị chỗ";
			case BROKEN -> "Kiểm tra đồ hỏng";
			case WARRANTY -> "Xem hạn bảo hành";
			case SERVICE -> "Bảo trì";
			case CUSTOM_DATE -> "Xem hạn đã đặt";
		};
		Long assignee = null;
		Long placeId = "PLACE".equals(todo.subjectType()) ? todo.subjectId() : null;
		if (key.startsWith("HANDOVER_ISSUE:") || key.startsWith("PLACE_PREP:")) {
			WorkSourceRepository.FollowSource follow = this.sources.follow(ctx.workspaceId(), sourceType(key), sourceId(key)).orElse(null);
			if (follow != null) {
				assignee = follow.assigneeId();
				placeId = follow.placeId();
			}
		}
		else if ("STAY".equals(todo.subjectType())) {
			placeId = this.sources.stay(ctx.workspaceId(), todo.subjectId(), sourceType(key))
				.map(WorkSourceRepository.StaySource::placeId).orElse(null);
		}
		WorkSourceRepository.Responsibility owner = responsibilities.get(placeId);
		if (assignee == null && owner != null) assignee = owner.assigneeId() != null ? owner.assigneeId() : owner.coordinatorId();
		String title = action + " · " + todo.subjectName();
		if (title.length() > 200) title = title.substring(0, 200);
		String expectation = todo.context() == null ? action : todo.context();
		if (expectation.length() > 500) expectation = expectation.substring(0, 500);
		WorkItem row = WorkItem.create(title, todo.subjectType(), todo.subjectId(), expectation,
				owner == null ? null : owner.coordinatorId(), assignee,
				todo.dueOn()).withSourceKey(key).withSourceDueOn(todo.dueOn());
		return insert(ctx, row, "GENERATED", "Phát sinh từ hồ sơ liên quan");
	}

	private void addCycles(WorkspaceContext ctx, LocalDate today, List<WorkItem> rows) {
		Map<String, WorkItem> existing = rows.stream().filter(row -> row.sourceKey() != null)
			.collect(Collectors.toMap(WorkItem::sourceKey, Function.identity()));
		for (WorkItem schedule : List.copyOf(rows)) {
			if (schedule.cycleDays() == null || schedule.sourceKey() != null || schedule.status() == WorkStatus.NOT_APPLICABLE) continue;
			LocalDate due = schedule.dueOn().plusDays(schedule.cycleDays());
			for (int created = 0; !due.isAfter(today.plusDays(7)) && created < 366; due = due.plusDays(schedule.cycleDays())) {
				String key = "CYCLE:" + schedule.id() + ":" + due;
				if (existing.containsKey(key)) continue;
				WorkItem cycle = WorkItem.create(schedule.title(), schedule.subjectType(), schedule.subjectId(),
						schedule.expectedResult(), schedule.coordinatorId(), schedule.assigneeId(), due)
					.withSourceKey(key).withRepeatDays(schedule.repeatDays());
				rows.add(insert(ctx, cycle, "CYCLE", "Đến kỳ thực hiện mới"));
				created++;
			}
		}
	}

	WorkItem insert(WorkspaceContext ctx, WorkItem draft, String action, String reason) {
		WorkItem saved = this.repository.insert(ctx, draft);
		this.events.insert(ctx, WorkEvent.of(null, saved, action, reason, null, null));
		return saved;
	}

	WorkItem change(WorkspaceContext ctx, WorkItem before, WorkItem draft, String action, String reason, LocalDate date) {
		if (before.equals(draft)) return before;
		WorkItem saved = this.repository.update(ctx, draft);
		this.events.insert(ctx, WorkEvent.of(before, saved, action, reason, date, null));
		return saved;
	}

	static long sourceId(String key) {
		return Long.parseLong(key.substring(key.indexOf(':') + 1).split(":", 2)[0]);
	}

	static String sourceType(String key) {
		return key == null ? "" : key.substring(0, key.indexOf(':'));
	}

	static String sourceKey(Todo todo) {
		return switch (todo.kind()) {
			case BROKEN -> todo.key() + ":" + todo.since().toEpochMilli();
			case SERVICE, WARRANTY, CUSTOM_DATE -> todo.key() + ":" + todo.dueOn();
			default -> todo.key();
		};
	}

}
