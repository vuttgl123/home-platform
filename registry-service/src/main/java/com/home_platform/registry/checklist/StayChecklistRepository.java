package com.home_platform.registry.checklist;

import java.util.Optional;
import java.util.List;

import com.home_platform.common.json.StorageJson;
import com.home_platform.registry.checklist.StayChecklistService.Checklist;
import com.home_platform.registry.checklist.StayChecklistService.StepList;
import com.home_platform.registry.checklist.StayChecklistService.Template;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class StayChecklistRepository {

	private final JdbcClient jdbc;
	private final StorageJson json;

	StayChecklistRepository(JdbcClient jdbc, StorageJson json) {
		this.jdbc = jdbc;
		this.json = json;
	}

	boolean lockType(long ws, long id) {
		return this.jdbc.sql("SELECT id FROM reg_place_type WHERE workspace_id = :ws AND id = :id FOR UPDATE")
			.param("ws", ws).param("id", id).query(Long.class).optional().isPresent();
	}

	Optional<Template> template(long ws, long type) {
		return this.jdbc.sql("SELECT rules FROM reg_room_checklist_template WHERE workspace_id = :ws AND place_type_id = :type")
			.param("ws", ws).param("type", type).query((row, index) -> this.json.<Template>read(row.getString("rules"), Template.class)).optional();
	}

	void saveTemplate(long ws, long type, Template template) {
		this.jdbc.sql("""
				INSERT INTO reg_room_checklist_template (workspace_id, place_type_id, version_no, rules)
				VALUES (:ws, :type, :version, :rules) AS incoming
				ON DUPLICATE KEY UPDATE version_no = incoming.version_no, rules = incoming.rules
				""").param("ws", ws).param("type", type).param("version", template.version())
			.param("rules", this.json.write(template)).update();
	}

	Optional<Checklist> checklist(long ws, long stay, long place, long type) {
		return this.jdbc.sql("""
				SELECT version_no, template_version, results FROM reg_stay_checklist
				WHERE workspace_id = :ws AND occupancy_id = :stay AND place_id = :place
				""").param("ws", ws).param("stay", stay).param("place", place)
			.query((row, index) -> {
				StepList items = this.json.read(row.getString("results"), StepList.class);
				return new Checklist(row.getInt("version_no"), row.getInt("template_version"), type, items.steps());
			}).optional();
	}

	void saveChecklist(long ws, long stay, long place, Checklist checklist) {
		this.jdbc.sql("""
				INSERT INTO reg_stay_checklist (workspace_id, occupancy_id, place_id, version_no, template_version, results)
				VALUES (:ws, :stay, :place, :version, :templateVersion, :results) AS incoming
				ON DUPLICATE KEY UPDATE version_no = incoming.version_no, results = incoming.results
				""").param("ws", ws).param("stay", stay).param("place", place).param("version", checklist.version())
			.param("templateVersion", checklist.templateVersion()).param("results", this.json.write(new StepList(checklist.steps()))).update();
	}

	List<PendingSteps> pending(long ws, List<Long> stays) {
		if (stays.isEmpty()) return List.of();
		return this.jdbc.sql("""
				SELECT o.id, c.results, t.rules FROM reg_occupancy o
				JOIN reg_place p ON p.workspace_id = o.workspace_id AND p.id = o.place_id
				LEFT JOIN reg_stay_checklist c ON c.workspace_id = o.workspace_id AND c.occupancy_id = o.id AND c.place_id = o.place_id
				LEFT JOIN reg_room_checklist_template t ON t.workspace_id = p.workspace_id AND t.place_type_id = p.place_type_id
				WHERE o.workspace_id = :ws AND o.id IN (:stays) AND o.stage = 'PLANNED' AND o.deleted_at IS NULL
				  AND (c.results IS NOT NULL OR t.rules IS NOT NULL)
				""").param("ws", ws).param("stays", stays).query((row, index) -> {
			String results = row.getString("results");
			if (results != null) {
				StepList list = this.json.read(results, StepList.class);
				return new PendingSteps(row.getLong("id"), list.steps().stream().filter(StayChecklistService::missing).count());
			}
			Template template = this.json.read(row.getString("rules"), Template.class);
			return new PendingSteps(row.getLong("id"), template.rules().stream().filter(StayChecklistService.Rule::required).count());
		}).list();
	}

	record PendingSteps(long stay, long count) { }
}
