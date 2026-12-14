package com.home_platform.registry.checklist;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import com.home_platform.common.context.WorkspaceContext;
import com.home_platform.common.web.BadRequestException;
import com.home_platform.common.web.ConflictException;
import com.home_platform.common.web.NotFoundException;
import com.home_platform.registry.occupancy.Occupancy;
import com.home_platform.registry.occupancy.OccupancyService;
import com.home_platform.registry.occupancy.OccupancyStage;
import com.home_platform.registry.occupancy.StayService;
import com.home_platform.registry.place.PlaceService;
import com.home_platform.registry.placetype.PlaceTypeService;
import com.home_platform.registry.prep.PlacePrepRequest;
import com.home_platform.registry.prep.PlacePrepService;
import com.home_platform.registry.support.Text;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StayChecklistService {

	private final StayChecklistRepository repository;
	private final PlaceService places;
	private final PlaceTypeService types;
	private final OccupancyService occupancies;
	private final StayService stays;
	private final PlacePrepService preps;

	StayChecklistService(StayChecklistRepository repository, PlaceService places, PlaceTypeService types,
			OccupancyService occupancies, StayService stays, PlacePrepService preps) {
		this.repository = repository;
		this.places = places;
		this.types = types;
		this.occupancies = occupancies;
		this.stays = stays;
		this.preps = preps;
	}

	@Transactional(readOnly = true)
	Template getTemplate(long ws, long type) {
		this.types.get(ws, type);
		return template(ws, type);
	}

	@Transactional
	Template saveTemplate(WorkspaceContext ctx, long type, Template input) {
		long ws = ctx.workspaceId();
		if (!this.repository.lockType(ws, type)) throw NotFoundException.of("Place type", type);
		Template current = template(ws, type);
		if (current.version() != input.version()) throw ConflictException.versionConflict("Checklist template", type);
		var names = new HashSet<String>();
		List<Rule> rules = input.rules().stream().map(rule -> new Rule(rule.label().strip(), rule.required())).toList();
		if (rules.stream().anyMatch(rule -> !names.add(rule.label().toLowerCase(Locale.ROOT)))) {
			throw new BadRequestException("Checklist labels must be distinct");
		}
		Template saved = new Template(current.version() + 1, rules);
		this.repository.saveTemplate(ws, type, saved);
		return saved;
	}

	@Transactional(readOnly = true)
	Checklist get(long ws, long stay) {
		return checklist(ws, this.occupancies.get(ws, stay));
	}

	@Transactional
	Checklist save(WorkspaceContext ctx, long stayId, SaveChecklist input) {
		long ws = ctx.workspaceId();
		Occupancy stay = planned(ws, stayId);
		Checklist current = checklist(ws, stay);
		if (input.version() != current.version() || input.templateVersion() != current.templateVersion()) {
			throw ConflictException.versionConflict("Readiness checklist", stayId);
		}
		if (current.steps().isEmpty()) throw new BadRequestException("Configure a room checklist first");
		Map<Integer, Answer> answers = input.answers().stream().collect(Collectors.toMap(Answer::position, Function.identity(), (left, right) -> {
			throw new BadRequestException("A checklist step can only be saved once");
		}));
		if (answers.keySet().stream().anyMatch(position -> position < 0 || position >= current.steps().size())) {
			throw new BadRequestException("Choose a step in this checklist");
		}
		List<Step> updated = current.steps().stream().map(step -> {
			Answer answer = answers.get(step.position());
			return answer == null ? step : new Step(step.position(), step.label(), step.required(), answer.outcome(),
					Text.trimToNull(answer.note()), step.prepId());
		}).toList();
		return persist(ws, stay, current, updated);
	}

	@Transactional
	Checklist issue(WorkspaceContext ctx, long stayId, int position) {
		long ws = ctx.workspaceId();
		Occupancy stay = planned(ws, stayId);
		Checklist current = checklist(ws, stay);
		if (position < 0 || position >= current.steps().size()) throw new BadRequestException("Choose a step in this checklist");
		Step step = current.steps().get(position);
		if (step.outcome() != Outcome.FAIL) throw new ConflictException("Record a failed result before opening follow-up work");
		if (step.prepId() != null) return current;
		var prep = this.preps.create(ctx, stay.placeId(), new PlacePrepRequest(step.label(), stay.plannedStart(), null));
		List<Step> changed = new ArrayList<>(current.steps());
		changed.set(position, new Step(step.position(), step.label(), step.required(), step.outcome(), step.note(), prep.id()));
		return persist(ws, stay, current, changed);
	}

	public void requirePass(long ws, Occupancy stay) {
		if (checklist(ws, stay).steps().stream().anyMatch(StayChecklistService::missing)) {
			ConflictException error = new ConflictException("Complete the required readiness checklist before checking in");
			error.getBody().setProperty(ConflictException.CODE_PROPERTY, "CHECKLIST_INCOMPLETE");
			throw error;
		}
	}

	@Transactional(readOnly = true)
	public Map<Long, Integer> pendingCounts(long ws, List<Long> stays) {
		return this.repository.pending(ws, stays).stream().collect(Collectors.toMap(StayChecklistRepository.PendingSteps::stay,
				row -> Math.toIntExact(row.count())));
	}

	static boolean missing(Step step) {
		return step.required() && step.outcome() != Outcome.PASS;
	}

	private Occupancy planned(long ws, long id) {
		Occupancy stay = this.stays.lock(ws, id);
		if (stay.stage() != OccupancyStage.PLANNED) throw new ConflictException("Only a planned stay has an editable checklist");
		return stay;
	}

	private Template template(long ws, long type) {
		return this.repository.template(ws, type).orElseGet(() -> new Template(0, List.of()));
	}

	private Checklist checklist(long ws, Occupancy stay) {
		long type = this.places.get(ws, stay.placeId()).placeTypeId();
		return this.repository.checklist(ws, stay.id(), stay.placeId(), type).orElseGet(() -> {
			Template template = stay.stage() == OccupancyStage.PLANNED ? template(ws, type) : new Template(0, List.of());
			List<Step> steps = IntStream.range(0, template.rules().size()).mapToObj(i -> {
				Rule rule = template.rules().get(i);
				return new Step(i, rule.label(), rule.required(), Outcome.TODO, null, null);
			}).toList();
			return new Checklist(0, template.version(), type, steps);
		});
	}

	private Checklist persist(long ws, Occupancy stay, Checklist current, List<Step> steps) {
		Checklist next = new Checklist(current.version() + 1, current.templateVersion(), current.placeTypeId(), steps);
		this.repository.saveChecklist(ws, stay.id(), stay.placeId(), next);
		return next;
	}

	record Rule(@NotBlank @Size(max = 120) String label, boolean required) { }

	record Template(@Min(0) int version, @NotNull @Size(max = 20) List<@NotNull @Valid Rule> rules) { }

	enum Outcome { TODO, PASS, FAIL }

	record Step(int position, String label, boolean required, Outcome outcome, String note, Long prepId) { }

	record StepList(List<Step> steps) { }

	record Checklist(int version, int templateVersion, long placeTypeId, List<Step> steps) { }

	record Answer(@Min(0) int position, @NotNull Outcome outcome, @Size(max = 500) String note) { }

	record SaveChecklist(@Min(0) int version, @Min(0) int templateVersion, @NotNull @Size(max = 20) List<@NotNull @Valid Answer> answers) { }
}
