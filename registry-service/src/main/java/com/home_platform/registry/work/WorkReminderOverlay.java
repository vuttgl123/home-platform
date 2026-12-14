package com.home_platform.registry.work;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.home_platform.registry.todo.Todo;
import org.springframework.stereotype.Service;

/** Để chuông dùng cùng trạng thái hoãn và hạn đã xác nhận trên việc đang theo dõi. */
@Service
public class WorkReminderOverlay {

	private final WorkRepository repository;

	WorkReminderOverlay(WorkRepository repository) {
		this.repository = repository;
	}

	public List<Todo> visible(long workspaceId, LocalDate today, List<Todo> reminders) {
		Map<String, WorkItem> tracked = new HashMap<>();
		List<String> keys = reminders.stream().map(WorkProjection::sourceKey).toList();
		for (int start = 0; start < keys.size(); start += 500) {
			this.repository.bySources(workspaceId, keys.subList(start, Math.min(start + 500, keys.size())))
				.forEach(row -> tracked.put(row.sourceKey(), row));
		}
		return reminders.stream().map(todo -> display(todo, tracked.get(WorkProjection.sourceKey(todo)), today))
			.filter(java.util.Objects::nonNull).toList();
	}

	private static Todo display(Todo todo, WorkItem row, LocalDate today) {
		if (row == null) return todo;
		if (!row.status().active() || row.remindOn() != null && row.remindOn().isAfter(today) && row.blockingPrepId() == null) return null;
		LocalDate due = todo.dueOn().equals(row.sourceDueOn()) ? row.dueOn() : todo.dueOn();
		return new Todo(todo.key(), todo.kind(), due, todo.since(), todo.subjectType(), todo.subjectId(), todo.subjectName(),
				todo.subjectCode(), todo.context());
	}

}
