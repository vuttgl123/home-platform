# Lượt cư trú và bàn giao (Đợt 13) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Biến dòng cư trú thành lượt có quy trình (xếp chỗ → nhận chỗ có biên bản → trả chỗ có đối chiếu → hủy), có tình trạng "Cần chuẩn bị" của địa điểm, giấy tờ, nhắc việc mới và chỗ còn xếp được theo khoảng ngày.

**Architecture:** Thêm cột `stage` và ngày dự kiến vào `reg_occupancy`; `start_date`/`end_date` giữ nghĩa khoảng chiếm chỗ, mọi câu đếm đi qua `StaySql` (đang ở / giữ chỗ / còn hiệu lực). Thao tác quy trình nằm trong `StayService` (gói `occupancy`), biên bản trong gói mới `handover`, chuẩn bị chỗ trong gói `prep`, giấy tờ trong gói `staydoc`; mỗi thao tác ghi một dòng `reg_stay_event`. Frontend thêm `features/stays` với trang lượt `/w/:ws/stays/:id`.

**Tech Stack:** Spring Boot + JdbcClient + Flyway (MySQL), MapStruct; React + TanStack Query + react-hook-form/zod, MSW + Vitest.

**Spec:** `docs/superpowers/specs/2026-12-09-residency-handover-design.md` (luật H1–H15).

## Global Constraints

- Migration mới là `V10__stays_and_handovers.sql`; không sửa V1–V9. Bảng mới theo cột chuẩn của `WorkspaceRepository` (`workspace_id, id, …, created_at, created_by, updated_at, updated_by, version, deleted_at`), khoá `(workspace_id, id)`. Mỗi bảng mới có FK tới cha phải vào danh sách `WIPE` của `CommittedDataIT`.
- Giá trị `stage`: `RECORDED`, `PLANNED`, `ACTIVE`, `ENDED`, `CANCELLED`. Mặc định cột là `RECORDED`: dòng cũ, form cũ, nhập Excel không đổi nghĩa.
- Mã 409 máy đọc (`code`): `OVER_CAPACITY` (kèm `peak`, `fullRanges`), `PLACE_NOT_FOR_STAYS`, `PLACE_NOT_READY`, `MANAGED_STAY`, `VERSION_CONFLICT` (sẵn có). Lời báo backend tiếng Anh như các gói khác.
- Tiền cọc: đồng, `long`, `0 … ItemService.MAX_AMOUNT`, JSON là chuỗi.
- Ngày "hôm nay" luôn lấy từ `BusinessDate`. Test dùng ngày tương đối `this.today.plusDays(n)`.
- Nhãn giao diện: giai đoạn "Ghi theo ngày", "Chờ nhận chỗ", "Đã nhận chỗ", "Đã trả chỗ", "Đã hủy"; cảnh báo "Quá hạn nhận", "Đã qua khoảng xếp", "Quá hạn trả", "Chờ xác minh trả", "Đến mốc xem lại"; kết quả mục "Đủ", "Thiếu", "Hỏng", "Thay thế", "Chưa đối chiếu được", "Phát sinh"; địa điểm "Cần chuẩn bị", "Sẵn sàng", "Chưa đặt sức chứa".
- Java: tab, Javadoc tiếng Việt; frontend: giữ style, **không chạy `npx prettier`**.
- Commit: câu tiếng Anh mệnh lệnh + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; không đưa `platform-common/pom.xml`, `pom.xml` vào commit.
- Maven (từ WSL): `cmd.exe /c "cd /d D:\java\home-platform && set JAVA_HOME=C:\Users\vu.phamtuan\.jdks\ms-21.0.12.1&& call mvn""w.cmd -B -q -pl registry-service -am verify -Dit.test=<ITs> -Dtest=ArchitectureTests -Dsurefire.failIfNoSpecifiedTests=false -Dfailsafe.failIfNoSpecifiedTests=false > D:\java\home-platform\.superpowers\sdd\2026-12-09-stays\tN.log 2>&1" < /dev/null`; xanh là exit 0 và log không có `FAIL`/`ERROR]`. npm: `cmd.exe /c "npx vitest run <path> > D:\...\x.log 2>&1"` từ `frontend/`.

## Review Focus

- Dòng `RECORDED` có ngày kết thúc đã qua hiện "Quá hạn trả" hay bị đếm giữ chỗ không giới hạn → sai (H1, H4). Test `recordedRowsKeepTheirDateMeaning` (Task 1).
- Lượt chờ nhận được đếm là đang ở hôm nay (tổng quan, trang người, cột "Đang ở") → sai; nhưng phải giữ chỗ khi kiểm sức chứa. Test `plannedHoldsButDoesNotLive` (Task 1).
- Lượt đã nhận quá hạn trả không còn giữ chỗ ngày tương lai → sai. Test `overdueActiveHoldsFutureDays` (Task 2).
- Biên bản trả bỏ sót một mục của biên bản nhận mà vẫn khép lượt → phải 400. Test `checkOutMustAccountForEveryCheckInLine` (Task 2).
- Nhận chỗ vào phòng còn điều kiện "Cần chuẩn bị" → phải 409 `PLACE_NOT_READY`; xác nhận xong điều kiện cuối thì nhận được. Test `checkInWaitsForPreparedPlace` (Task 3).

---

### Task 1: Giai đoạn lượt, phép tính chung, xếp chỗ

**Files:**
- Create: `db/migration/V10__stays_and_handovers.sql` (mọi cột, bảng của đợt), `occupancy/OccupancyStage.java`, `occupancy/StayWarning.java`, `occupancy/StaySql.java`, `occupancy/StayEvent.java`, `occupancy/StayEventKind.java`, `occupancy/StayEventRepository.java`, `occupancy/StayEventResponse.java`, `occupancy/StayPlanRequest.java`, `occupancy/StayService.java`, `occupancy/StayController.java`, `capacity/DateRange.java`
- Modify: `occupancy/Occupancy.java`, `OccupancyStatus.java` (+`CANCELLED`, hàm `of(Occupancy, today)`), `OccupancyView.java`, `OccupancyResponse.java`, `OccupancyMapper.java`, `OccupancyRepository.java`, `OccupancyService.java`; `capacity/CapacityRepository.java`, `CapacityService.java`, `CapacityCheckResponse.java`; `place/PlaceRepository.java`; `person/PersonRepository.java`; `overview/OverviewRepository.java`; `export/ExportRepository.java` (bỏ dòng `CANCELLED`); `todo/TodoRepository.java` (chỉ đổi điều kiện đang ở)
- Test: `occupancy/StayPlanIT.java` (mới, `extends OccupancyTestData`), `capacity/PeakTests.java`, `CommittedDataIT.java`, `schema/RegistrySchemaIT.java`

(Java dưới `registry-service/src/main/java/com/home_platform/registry/`, test dưới `registry-service/src/test/java/com/home_platform/registry/`, migration dưới `registry-service/src/main/resources/`.)

**Interfaces:**
- Produces (V10): `reg_occupancy` thêm `stage VARCHAR(10) NOT NULL DEFAULT 'RECORDED'` (sau `relation`), `planned_start DATE NULL`, `planned_end DATE NULL`, `previous_id BIGINT NULL`, `review_on DATE NULL`, `return_reported_at DATETIME(3) NULL`, `return_note VARCHAR(500) NULL`, `KEY idx_reg_occupancy_stage (workspace_id, stage, start_date)`. Bảng `reg_stay_event` (`occupancy_id, kind VARCHAR(20), place_id, from_place_id NULL, from_start, from_end, to_start, to_end DATE NULL, reason VARCHAR(500) NULL, review_on DATE NULL, handover_id BIGINT NULL, detail JSON NULL`), `reg_handover` (`occupancy_id, place_id, kind VARCHAR(10), status VARCHAR(10), handed_on DATE NULL, handed_time TIME NULL, last_day DATE NULL, staff_id BIGINT NULL, counterpart VARCHAR(150) NULL, note VARCHAR(1000) NULL, dissent VARCHAR(1000) NULL, no_baseline BOOLEAN NOT NULL DEFAULT FALSE, confirmed_at DATETIME(3) NULL, confirmed_by BIGINT NULL`), `reg_handover_line` (`handover_id, position SMALLINT, baseline_line_id NULL, item_id NULL, label VARCHAR(200), item_code VARCHAR(50) NULL, expected_qty INT NULL, qty INT, condition_text VARCHAR(200) NULL, outcome VARCHAR(12), note VARCHAR(500) NULL, follow_status VARCHAR(10) NULL, assignee_id NULL, due_on DATE NULL, follow_note VARCHAR(500) NULL, resolution VARCHAR(500) NULL, resolved_on DATE NULL, resolved_by_id NULL, resolved_at DATETIME(3) NULL`), `reg_place_prep` (`place_id, reason VARCHAR(500), due_on, assignee_id, cleared_on DATE NULL, clear_note VARCHAR(500) NULL, cleared_by_id NULL, cleared_at DATETIME(3) NULL`), `reg_stay_document` (`occupancy_id, doc_type VARCHAR(100), ref_no VARCHAR(100) NULL, valid_from DATE NULL, valid_until DATE NULL, deposit BIGINT NULL, note VARCHAR(500) NULL, replaced_by BIGINT NULL`). FK tới cha, tới `reg_person` cho người; index theo cha và theo hạn (`valid_until`, `cleared_on`).
- Produces: `StaySql.living(String alias)` (tham số `:today`), `StaySql.holdingBetween(String alias)` (`:from`, `:to` có thể null, `:today`), `StaySql.live(String alias)` (`:today`); `alias` rỗng là cột trần. `Occupancy` thêm `OccupancyStage stage, LocalDate plannedStart, LocalDate plannedEnd, Long previousId, LocalDate reviewOn, Instant returnReportedAt, String returnNote` (sau `relation`/`note` theo thứ tự cột). `OccupancyResponse` thêm `stage, plannedStartDate, plannedEndDate, previousId, nextId, reviewOn, returnReportedAt, returnNote, List<StayWarning> warnings`. `StayEvents.record(ctx, StayEvent)` qua `StayEventRepository.insert`. `CapacityService.requireRoom(long workspaceId, long placeId, LocalDate from, LocalDate to, Long excludeId, String overCapacityReason): CapacityCheckResponse` ném 409 theo H7. `CapacityCheckResponse` thêm `List<DateRange> fullRanges`; `record DateRange(LocalDate from, LocalDate to)` (`to` null là mở). `POST /occupancies/plan` (`StayPlanRequest(placeId, personId, relation, plannedStartDate, plannedEndDate, note, overCapacityReason, previousId)`) → 201 `OccupancyResponse`; `GET /occupancies/{id}/events` → `List<StayEventResponse>` cũ nhất trước.

- [ ] **Step 1: Viết `StayPlanIT`**:
  - `planCreatesAWaitingStay`: phòng sức chứa 2, plan `today+3 … today+5` → 201, `$.stage == "PLANNED"`, `$.status == "UPCOMING"`, `$.plannedStartDate == today+3`, `$.startDate == today+3`; `GET /occupancies/{id}/events` có 1 dòng `kind == "PLANNED"`.
  - `plannedHoldsButDoesNotLive`: phòng sức chứa 1, plan `today-2 … today+2` (đến muộn) → `GET /people/{id}` không có trong `currentOccupancies`; `GET /places/{room}/capacity-check?startDate=today&endDate=today` có `peak == 1`; `GET /occupancies?placeId=…` (mặc định CURRENT) rỗng, `status=UPCOMING` có dòng đó; `$.warnings` có `OVERDUE_ARRIVAL`.
  - `lapsedPlanStopsHolding`: plan `today-5 … today-1` → `warnings` có `OVERDUE_ARRIVAL`, `ARRIVAL_LAPSED`; capacity-check `today … today` có `peak == 0`.
  - `overCapacityNeedsAReason`: phòng sức chứa 1 đã có dòng RECORDED `today … today+10`; plan `today+5 … today+12` → 409 `$.code == "OVER_CAPACITY"`, `$.peak == 1`, `$.fullRanges[0].from == today+5`, `$.fullRanges[0].to == today+10`; gửi lại với `overCapacityReason: "Giường phụ"` → 201 và sự kiện PLANNED có `reason == "Giường phụ"`.
  - `zeroCapacityRefuses`: sức chứa 0 → 409 `PLACE_NOT_FOR_STAYS` kể cả có lý do; sức chứa trống → 201.
  - `samePersonCannotHoldTwiceAtOnePlace`: plan trùng khoảng với lượt chờ của cùng người cùng chỗ → 409; ở chỗ khác → 201.
  - `recordedRowsKeepTheirDateMeaning`: dòng RECORDED `today-10 … today-1` → `stage == "RECORDED"`, `status == "PAST"`, `warnings` rỗng, capacity-check hôm nay `peak == 0`.
- [ ] **Step 2: `PeakTests`** thêm `fullRangesMergeDaysAtCapacity`: sức chứa 1, hai lượt `1–3` và `4–6` → một khoảng `1–6`; khoảng mở (`to` null) với lượt không ngày cuối → `to` null.
- [ ] **Step 3: Chạy đỏ** (`-Dit.test=StayPlanIT -Dtest=PeakTests`).
- [ ] **Step 4: V10, record, `StaySql`**. Ba phép tính viết đúng như H4; thay điều kiện "đang ở" ở `OccupancyRepository.CURRENT`, `PlaceRepository.PEOPLE_LIVING_HERE`, `PersonRepository.STAYS_TODAY`, `OverviewRepository.CURRENT`, `ExportRepository` (nơi ở hôm nay), `TodoRepository.movingOut` (chỉ `stage = 'RECORDED'` ở task này); `countCurrentOccupancies` (người, địa điểm) dùng `live`. `atPlace`: CURRENT = `living`; UPCOMING = `stage = 'PLANNED' OR (stage = 'RECORDED' AND start_date > :today)`; PAST = `stage IN ('RECORDED','ENDED') AND end_date < :today`; CANCELLED = `stage = 'CANCELLED'`. Dòng thời gian bỏ `CANCELLED`. `nextId` lấy theo lô (`previous_id IN (…)`).
- [ ] **Step 5: Sức chứa**: `CapacityRepository.stays` dùng `holdingBetween` và trả `stage`; `Stay` của lượt `ACTIVE` có `end < today` thành `end = null`. `CapacityService.fullRanges(stays, from, to, capacity)` quét điểm đổi (ngày bắt đầu, ngày cuối + 1) trong khoảng, gộp đoạn có số người ≥ sức chứa. `requireRoom` theo H7: 409 có `code`, `peak`, `fullRanges` qua `getBody().setProperty`.
- [ ] **Step 6: `StayService.plan`** (kiểm người, địa điểm như `OccupancyService.create`; ngày cuối ≥ ngày nhận; trùng lượt dùng `holdingBetween` trừ dòng tự thân; `requireRoom`; ghi `StayEvent` kind `PLANNED` có `to_start/to_end`, `reason = overCapacityReason`). Cảnh báo H6 tính trong `OccupancyService.views` (cần biết có biên bản trả nháp: `EXISTS` trên `reg_handover` lấy theo lô).
- [ ] **Step 7: `CommittedDataIT`** thêm năm bảng mới vào `WIPE` (dòng con trước cha); `RegistrySchemaIT` kiểm các bảng và cột mới.
- [ ] **Step 8: Chạy xanh** `-Dit.test=StayPlanIT,OccupancyIT,OccupancyListIT,OccupancyTimelineIT,CapacityCheckIT,VacancyIT,PersonListIT,PersonFilterIT,PlaceDeleteIT,OverviewIT,TodoIT,ExportWorkspaceIT,ImportStaysIT,RegistrySchemaIT -Dtest=PeakTests,ArchitectureTests`.
- [ ] **Step 9: Commit** `Plan stays ahead and count waiting stays against capacity`

### Task 2: Nhận chỗ, trả chỗ và biên bản

**Files:**
- Create: gói `handover/`: `Handover.java`, `HandoverLine.java`, `HandoverKind.java` (`CHECK_IN`, `CHECK_OUT`), `HandoverStatus.java` (`DRAFT`, `CONFIRMED`), `LineOutcome.java` (`OK, MISSING, DAMAGED, REPLACED, UNVERIFIED, EXTRA`), `FollowStatus.java` (`OPEN, RESOLVED`), `HandoverRepository.java`, `HandoverLineRepository.java`, `HandoverService.java`, `HandoverController.java`, `HandoverLineInput.java`, `CheckInRequest.java`, `CheckOutRequest.java`, `HandoverDraftRequest.java`, `HandoverResponse.java`, `HandoverLineResponse.java`, `HandoverMapper.java`
- Modify: `occupancy/StayService.java` (`markCheckedIn`, `markCheckedOut` cho gói `handover` gọi)
- Test: `handover/HandoverIT.java` (mới, `extends OccupancyTestData`)

**Interfaces:**
- Consumes: `StayService`, `CapacityService.requireRoom`, `StayEventRepository` (Task 1); `ItemService.get` để lấy tên, mã món.
- Produces: `POST /occupancies/{id}/check-in` (`CheckInRequest(int version, LocalDate handedOn, Long staffId, String counterpart, String note, List<HandoverLineInput> lines, String overCapacityReason)`), `POST /occupancies/{id}/check-out` (`CheckOutRequest(int version, LocalDate lastDay, LocalDate handedOn, LocalTime handedTime, Long staffId, String counterpart, String note, String dissent, List<HandoverLineInput> lines, PrepInput prep)` — `prep` dùng ở Task 3, để `null` được), trả `OccupancyResponse`; `GET /occupancies/{id}/handovers` → `List<HandoverResponse>` (nhận trước trả, nháp sau bản xác nhận); `PUT /occupancies/{id}/handovers/{kind}/draft` (`HandoverDraftRequest(Integer version, …)` → `HandoverResponse`); `DELETE /occupancies/{id}/handovers/{kind}/draft?version=`. `HandoverLineInput(Long baselineLineId, Long itemId, String label, Integer qty, String condition, LineOutcome outcome, String note, Long assigneeId, LocalDate dueOn)`. `HandoverResponse(id, occupancyId, placeId, placeName, kind, status, handedOn, handedTime, lastDay, staffId, staffName, counterpart, note, dissent, noBaseline, confirmedAt, confirmedBy, version, lines)`; `HandoverLineResponse(id, position, baselineLineId, itemId, label, itemCode, expectedQty, qty, condition, outcome, note, followStatus, assigneeId, assigneeName, dueOn, followNote, resolution, resolvedOn, resolvedById, resolvedByName, resolvedAt, version)`.

- [ ] **Step 1: Viết `HandoverIT`**:
  - `checkInStartsTheStay`: plan `today-2 … today+3`, check-in `handedOn = today-1`, staff Hùng, hai mục (món "Quạt" mã có sẵn, và `label: "Chìa khóa", qty: 2`) → `stage == "ACTIVE"`, `startDate == today-1`, `plannedStartDate == today-2`; handovers có 1 bản `CHECK_IN` `CONFIRMED`, mục 1 `label == "Quạt"` và `itemCode` của món; đổi tên món sau đó, biên bản vẫn "Quạt". Sự kiện `CHECKED_IN` có `handover_id`.
  - `checkInRules`: `handedOn` sau hôm nay → 400; sau ngày cuối dự kiến → 409 `Reschedule first`; lượt `ACTIVE` → 409; mục thiếu cả `itemId` lẫn `label` → 400; `qty` âm → 400; danh sách rỗng → 201.
  - `overdueActiveHoldsFutureDays`: lượt ACTIVE có ngày cuối dự kiến `today-1` → `warnings` có `OVERDUE_RETURN`, `status == "CURRENT"`, capacity-check `today+30 … today+30` có `peak == 1`.
  - `checkOutEndsTheStayAndOpensIssues`: biên bản nhận 2 chìa + 1 ấm; check-out `lastDay = today`, mục chìa `qty 1, outcome MISSING, assigneeId Tùng, dueOn today+1`, mục ấm `qty 0, outcome UNVERIFIED`, thêm mục phát sinh `EXTRA` → `stage == "ENDED"`, `endDate == today`; biên bản trả có `expectedQty` 2 và 1, `followStatus` `OPEN` ở chìa và ấm, `null` ở mục phát sinh; capacity-check `today+1` `peak == 0`.
  - `checkOutMustAccountForEveryCheckInLine`: bỏ mục ấm → 400 `every check-in line must be accounted for`.
  - `checkOutRules`: `lastDay` trước `startDate` hay sau hôm nay → 400; `handedOn` trước `lastDay` → 400; lượt `PLANNED` → 409.
  - `recordedStayCanBeCheckedOut`: dòng RECORDED đang ở, check-out một mục tự do → `stage == "ENDED"`, biên bản `noBaseline == true`.
  - `draftDoesNotEndTheStay`: `PUT …/handovers/CHECK_OUT/draft` → lượt vẫn `ACTIVE`, `warnings` có `RETURN_PENDING`, không mục nào `OPEN`; check-out sau đó xoá nháp; `version` sai của nháp → 409 `VERSION_CONFLICT`.
- [ ] **Step 2: Chạy đỏ** (`-Dit.test=HandoverIT`).
- [ ] **Step 3: Viết gói `handover`** theo H8, H9. Mỗi mục lúc xác nhận: `itemId` → `label`/`item_code` lấy từ món (món phải chưa xoá); biên bản trả: mỗi `baselineLineId` phải thuộc biên bản nhận đã xác nhận và có mặt đúng một lần, `expected_qty` lấy từ `qty` của dòng gốc; không có biên bản nhận → `no_baseline = true`. `follow_status = OPEN` khi kết quả là `MISSING`, `DAMAGED`, `UNVERIFIED`. Khoá dòng lượt (`findByIdForUpdate`) trước khi đổi; kiểm `version`. Sự kiện `CHECKED_IN`/`CHECKED_OUT` kèm `handover_id`.
- [ ] **Step 4: Chạy xanh** `-Dit.test=HandoverIT,StayPlanIT,OccupancyIT,ArchitectureTests`.
- [ ] **Step 5: Commit** `Check stays in and out with handover records`

### Task 3: Chênh lệch, đính chính biên bản và chuẩn bị chỗ

**Files:**
- Create: `handover/FollowUpRequest.java`, `handover/ResolveRequest.java`, `handover/HandoverCorrectionRequest.java`, `handover/LineCorrection.java`, `handover/PrepInput.java`; gói `prep/`: `PlacePrep.java`, `PlacePrepRepository.java`, `PlacePrepService.java`, `PlacePrepController.java`, `PlacePrepRequest.java`, `PlacePrepClearRequest.java`, `PlacePrepResponse.java`
- Modify: `handover/HandoverService.java`, `HandoverController.java`
- Test: `handover/HandoverFollowUpIT.java`, `prep/PlacePrepIT.java`

**Interfaces:**
- Produces: `PUT /handover-lines/{id}/follow-up` (`FollowUpRequest(int version, Long assigneeId, LocalDate dueOn, String note)`), `POST /handover-lines/{id}/resolve` (`ResolveRequest(int version, @NotNull LocalDate resolvedOn, @NotBlank String resolution, Long resolvedById)`) → `HandoverLineResponse`; `POST /handovers/{id}/correct` (`HandoverCorrectionRequest(int version, @NotBlank String reason, LocalDate handedOn, LocalTime handedTime, Long staffId, String counterpart, String note, String dissent, List<LineCorrection> lines)`, `LineCorrection(Long id, Long itemId, String label, Integer qty, String condition, LineOutcome outcome, String note)`) → `HandoverResponse`; `GET /places/{id}/prep?all=false` → `List<PlacePrepResponse>`; `POST /places/{id}/prep` (`PlacePrepRequest(@NotBlank reason, dueOn, assigneeId)`) → 201; `POST /place-preps/{id}/clear` (`PlacePrepClearRequest(int version, @NotNull LocalDate clearedOn, String note, Long clearedById)`); `PlacePrepService.hasOpen(long workspaceId, long placeId): boolean`; `PrepInput(@NotBlank String reason, LocalDate dueOn, Long assigneeId)`. `PlacePrepResponse(id, placeId, reason, dueOn, assigneeId, assigneeName, clearedOn, clearNote, clearedById, clearedByName, clearedAt, createdAt, version)`.

- [ ] **Step 1: Viết test**:
  - `HandoverFollowUpIT.followUpAndResolve`: mục thiếu chìa mở → follow-up giao Tùng, hạn `today+2` → `assigneeName == "Tùng"`; resolve `resolution: "Đã thay lõi khóa"`, người xác nhận Mai → `followStatus == "RESOLVED"`, `resolvedByName == "Mai"`; biên bản vẫn `outcome == "MISSING"`, `qty == 1`. Resolve mục không mở → 409.
  - `HandoverFollowUpIT.correctionKeepsTheConfirmedContent`: đính chính `qty` của ấm từ 0 thành 1, `outcome OK`, `reason: "Tìm thấy ấm trong tủ"` → mục mới `OK`, `followStatus` null; nhật ký có `HANDOVER_CORRECTED` với `reason` và `detail.lines[1].qty == 0`. Đính chính nháp → 409; thiếu `reason` → 400.
  - `PlacePrepIT.checkInWaitsForPreparedPlace`: check-out có `prep: {reason: "Thiếu chìa cửa"}` → `GET /places/{room}/prep` có 1 dòng mở; lượt kế tiếp check-in → 409 `PLACE_NOT_READY`; thêm điều kiện thứ hai, xác nhận xong điều kiện đầu → vẫn 409; xác nhận xong điều kiện thứ hai → check-in 201.
  - `PlacePrepIT.clearRules`: xác nhận một điều kiện đã xong → 409; `all=true` trả cả điều kiện đã xong.
- [ ] **Step 2: Chạy đỏ** (`-Dit.test=HandoverFollowUpIT,PlacePrepIT`).
- [ ] **Step 3: Viết** theo H9–H10. Đính chính: chỉ biên bản `CONFIRMED`; dòng có `id` phải thuộc biên bản; không bỏ dòng; kết quả đổi sang cần theo dõi thì `OPEN` (nếu chưa có), đổi sang `OK`/`REPLACED`/`EXTRA` khi đang `OPEN` thì bỏ theo dõi; nội dung cũ (phần đầu và các mục) vào `detail` của sự kiện `HANDOVER_CORRECTED`. Check-in gọi `PlacePrepService.hasOpen` → 409 `PLACE_NOT_READY`; check-out có `prep` thì tạo điều kiện.
- [ ] **Step 4: Chạy xanh** `-Dit.test=HandoverFollowUpIT,PlacePrepIT,HandoverIT,ArchitectureTests`.
- [ ] **Step 5: Commit** `Track handover gaps and places that need preparing`

### Task 4: Đổi kế hoạch của lượt

**Files:**
- Create: `occupancy/StayRescheduleRequest.java`, `StayExtendRequest.java`, `StayContactRequest.java`, `StayReturnReportRequest.java`, `StayCancelRequest.java`, `StayReinstateRequest.java`, `StayMoveRequest.java`, `StayCorrectRequest.java`
- Modify: `occupancy/StayService.java`, `StayController.java`, `OccupancyService.java` (`update`, `end`, `delete` theo H8)
- Test: `occupancy/StayChangeIT.java`

**Interfaces:**
- Produces: `POST /occupancies/{id}/reschedule` (`version, placeId, plannedStartDate, plannedEndDate, @NotBlank reason, overCapacityReason`), `/extend` (`version, plannedEndDate, @NotBlank reason, overCapacityReason`), `/contact` (`version, @NotBlank note, reviewOn`), `/report-return` (`version, note`), `/cancel` (`version, @NotBlank reason`), `/reinstate` (`version, @NotBlank reason, overCapacityReason`), `/move` (`version, placeId, plannedStartDate, plannedEndDate, leaveOn, @NotBlank reason, overCapacityReason`) → 201 lượt mới, `/correct` (`version, startDate, endDate, @NotBlank reason`); tất cả trả `OccupancyResponse`.

- [ ] **Step 1: Viết `StayChangeIT`**:
  - `rescheduleKeepsTheOldPlan`: plan `today+1 … today+5`, dời `today+2 … today+5` → `plannedStartDate == today+2`; sự kiện `RESCHEDULED` có `fromStart == today+1`, `toStart == today+2`, `reason`. Đổi `placeId` sang phòng đầy không lý do → 409 `OVER_CAPACITY`, lịch cũ giữ nguyên.
  - `extendChecksOnlyTheAddedDays`: lượt ACTIVE tới `today+3`, phòng sức chứa 1, người khác đã xếp `today+5 … today+8` → gia hạn tới `today+4` → 200; tới `today+6` không lý do → 409.
  - `contactSetsAReview`: ghi liên hệ `reviewOn = today` → `reviewOn == today`, `warnings` có `REVIEW_DUE`, sự kiện `CONTACT`.
  - `reportReturnWarns`: báo đã dọn → `RETURN_PENDING`, `returnReportedAt` có giá trị, lượt vẫn `ACTIVE`.
  - `cancelFreesTheSlotAndReinstateChecksAgain`: hủy → `stage == "CANCELLED"`, `status == "CANCELLED"`, capacity-check `peak == 0`; xếp người khác vào suất đó; khôi phục không lý do vượt → 409 `OVER_CAPACITY`; có lý do → `PLANNED`. Hủy lượt `ACTIVE` → 409.
  - `moveLinksTwoStays`: lượt ACTIVE ở A, move sang B `today+1 … today+4`, `leaveOn = today+1` → 201 lượt B `PLANNED`, `previousId == A`; `GET A` có `nextId == B`, `plannedEndDate == today+1`; nhận B rồi trả A, cả hai đúng giai đoạn.
  - `correctFixesActualDates`: lượt ENDED, đính chính `endDate` → sự kiện `CORRECTED` có ngày cũ; trùng lượt khác cùng chỗ → 409.
  - `oldEditsRespectManagedStays`: `PUT /occupancies/{id}` đổi ngày lượt PLANNED → 409 `MANAGED_STAY`, đổi ghi chú → 200; `POST /{id}/end` với lượt ACTIVE → 409; xoá lượt có biên bản đã xác nhận → 409, xoá lượt PLANNED → 204.
- [ ] **Step 2: Chạy đỏ** (`-Dit.test=StayChangeIT`).
- [ ] **Step 3: Viết** theo H7, H8. Mỗi thao tác khoá dòng lượt, kiểm `version`, ghi một `StayEvent` (`RESCHEDULED`, `EXTENDED`, `CONTACT`, `RETURN_REPORTED`, `CANCELLED`, `REINSTATED`, `MOVE_PLANNED` trên A và `PLANNED` trên B, `CORRECTED`). Gia hạn kiểm `[max(ngày cuối cũ + 1, hôm nay), ngày cuối mới]` khi ngày cuối mới sau ngày cũ (ngày cuối mở là vô hạn).
- [ ] **Step 4: Chạy xanh** `-Dit.test=StayChangeIT,StayPlanIT,HandoverIT,OccupancyIT,ArchitectureTests`.
- [ ] **Step 5: Commit** `Reschedule, extend, move and cancel stays with a reason`

### Task 5: Giấy tờ của lượt

**Files:**
- Create: gói `staydoc/`: `StayDocument.java`, `StayDocumentRepository.java`, `StayDocumentService.java`, `StayDocumentController.java`, `StayDocumentRequest.java`, `StayDocumentUpdateRequest.java`, `StayDocumentResponse.java`
- Test: `staydoc/StayDocumentIT.java`

**Interfaces:**
- Produces: `GET /occupancies/{id}/documents` (mới nhất trước), `POST /occupancies/{id}/documents` (`StayDocumentRequest(@NotBlank @Size(max=100) docType, @Size(max=100) refNo, validFrom, validUntil, @Min(0) @Max(MAX_AMOUNT) Long deposit, @Size(max=500) note)`) → 201, `PUT /stay-documents/{id}` (cùng trường + `int version`), `POST /stay-documents/{id}/renew` (`StayDocumentRequest`) → 201 dòng mới, `DELETE /stay-documents/{id}?version=`; `StayDocumentResponse(id, occupancyId, docType, refNo, validFrom, validUntil, deposit, note, replacedBy, createdAt, version)`.

- [ ] **Step 1: Viết `StayDocumentIT`**: `addEditRenew` (thêm hợp đồng cọc 5000000 → `$.deposit == "5000000"`; gia hạn → dòng mới, dòng cũ `replacedBy == id mới`, danh sách 2 dòng); `limitsAre400` (`validUntil` trước `validFrom`, `deposit` âm hay quá `MAX_AMOUNT`, `docType` trống); `renewingAReplacedDocumentIs409`; `cancelledStayStillShowsItsDocuments`.
- [ ] **Step 2: Đỏ → viết → xanh** `-Dit.test=StayDocumentIT,ArchitectureTests`.
- [ ] **Step 3: Commit** `Keep reference documents and deposits on a stay`

### Task 6: Nhắc việc và Tổng quan

**Files:**
- Modify: `todo/TodoKind.java` (thứ tự: `BROKEN, WARRANTY, SERVICE, ARRIVAL, MOVE_OUT, STAY_REVIEW, DOCUMENT, HANDOVER_ISSUE, PLACE_PREP, CUSTOM_DATE`), `TodoRepository.java`, `TodoService.java`; `overview/OverviewRepository.java`, `OverviewService.java`, `OverviewResponse.java` (+ `StayOpsResponse`)
- Test: `todo/StayTodoIT.java`, `todo/TodoIT.java` (MOVE_OUT giờ có `subjectType == "STAY"`), `overview/OverviewIT.java`

**Interfaces:**
- Produces: việc mới theo H13 với `subjectType` `STAY` (id lượt, tên người, `context` tên địa điểm hoặc nhãn) hoặc `PLACE` (`PLACE_PREP`); khoá việc `KIND:id`. `OverviewResponse.stays: StayOpsResponse(int arrivingSoon, int overdueArrivals, int overdueReturns, int openIssues, int placesNeedingPrep)`.

- [ ] **Step 1: Viết `StayTodoIT`**: `arrivalShowsSevenDaysAheadAndWhenOverdue` (plan `today+7` có, `today+8` không, `today-3` có `dueOn == today-3`; nhận chỗ thì mất); `moveOutCoversActiveStaysUntilConfirmed` (ACTIVE hết `today-2` vẫn có; trả chỗ thì mất; RECORDED hết `today+10` có, hết `today-1` không); `reviewDocumentIssuePrepAppear` (một lượt có `reviewOn = today`, giấy tờ hết `today+20`, một mục thiếu chưa giao người, một điều kiện chuẩn bị → bốn việc `STAY_REVIEW`, `DOCUMENT`, `HANDOVER_ISSUE` (`context` chứa "chưa giao người"), `PLACE_PREP` (`subjectType == "PLACE"`)); `replacedDocumentAndResolvedIssueDisappear`.
- [ ] **Step 2: `OverviewIT`** thêm `stayOpsCountsEachQueue` (mỗi số một trường hợp, kể cả 0).
- [ ] **Step 3: Đỏ → viết → xanh** `-Dit.test=StayTodoIT,TodoIT,TodoSeenIT,OverviewIT,ArchitectureTests -Dtest=TodoOrderTests`.
- [ ] **Step 4: Commit** `Remind about arrivals, returns, documents and open handover gaps`

### Task 7: Chỗ còn xếp được trong khoảng ngày

**Files:**
- Modify: `capacity/CapacityController.java` (`from`, `to`), `CapacityService.java`, `CapacityRepository.java`, `VacancyResponse.java` (+ `int peak`, `boolean needsPrep`), `place/PlaceRepository.java` (`vacancyCandidates`; `/places/list` dùng giữ chỗ hôm nay cho `free` và `hasRoom`)
- Test: `capacity/VacancyIT.java`

**Interfaces:**
- Produces: `GET /places/vacancies?from=&to=` (mặc định hôm nay; `to < from` → 400; quá 366 ngày → 400). `PlaceRepository.vacancyCandidates(long workspaceId, Long placeTypeId, String rootPath): List<Place>` (sức chứa > 0, hoặc trống và là lá; theo tên, id). `CapacityRepository.holdingStays(long workspaceId, Collection<Long> placeIds, LocalDate from, LocalDate to, LocalDate today): Map<Long, List<Stay>>`. Con trỏ trang mã hoá `[name, id]` bằng `CursorCodec`.

- [ ] **Step 1: Thêm vào `VacancyIT`**: `rangeUsesThePeakDay` (phòng sức chứa 2: một người đang ở, một lượt chờ `today+3 … today+5`; `from=today+4&to=today+6` → không có phòng; `from=today+6&to=today+8` → `free == 1`, `occupantCount == 1`); `waitingStaysCountToday` (lượt chờ đến muộn `today-1 … today+2` làm phòng sức chứa 1 không còn trong danh sách hôm nay, `occupantCount` vẫn 0 ở `/places/list`); `needsPrepIsFlagged`; `pagesWalkTheWholeList` (25 phòng, `limit=10` → 3 trang, không trùng); `badRangeIs400`.
- [ ] **Step 2: Đỏ → viết → xanh** `-Dit.test=VacancyIT,PlaceListIT,PlaceFilterIT,ArchitectureTests`.
- [ ] **Step 3: Commit** `Find places that can take someone over a date range`

### Task 8: Frontend: kiểu API, trang lượt, nhãn trong danh sách

**Files:**
- Modify: `frontend/src/api/schema/registry.json`, `registry.d.ts` (`npm run api:sync -- --only=registry` với registry ở 18082); `features/people/types.ts`, `components/OccupancyList.tsx`, `PlaceOccupantsTab.tsx`, `OccupancyTimeline.tsx` (lượt chờ vẽ nét đứt); `app/router.tsx` (`stays/:occupancyId`); `test/fixtures.ts`
- Create: `features/stays/` (`index.ts`, `types.ts`, `api.ts`, `queries.ts`, `labels.ts`, `components/StayStageBadge.tsx`, `components/StayWarnings.tsx`, `components/StayEvents.tsx`, `pages/StayPage.tsx`), `test/stayBackend.ts`
- Test: `features/stays/StayPage.test.tsx`, `features/people/PersonPage.test.tsx`

**Interfaces:**
- Produces: `useStay(id)`, `useStayEvents(id)`, `useHandovers(id)`, `useStayDocuments(id)`, `usePlacePrep(placeId)` và các mutation đặt tên theo endpoint (`usePlanStay`, `useRescheduleStay`, `useExtendStay`, `useContactStay`, `useReportReturn`, `useCancelStay`, `useReinstateStay`, `useMoveStay`, `useCorrectStay`, `useCheckIn`, `useCheckOut`, `useSaveHandoverDraft`, `useDeleteHandoverDraft`, `useCorrectHandover`, `useFollowUpLine`, `useResolveLine`, `useAddPrep`, `useClearPrep`, `useAddDocument`, `useUpdateDocument`, `useRenewDocument`, `useDeleteDocument`); mỗi mutation làm mới khoá của lượt, của người, của địa điểm, của việc cần làm. `stayPath(workspaceId, id)`. `mockStayBackend(options)` có trạng thái, theo luật H7–H10 tối thiểu cho test.

- [ ] **Step 1: Đồng bộ kiểu API** (chạy registry của nhánh ở 18082 như `.superpowers/preview`), commit chung task này.
- [ ] **Step 2: Test**: `StayPage.test.tsx` — `showsStageDatesAndWarnings` (lượt chờ đến muộn: "Chờ nhận chỗ", "Quá hạn nhận", "Dự kiến 15/12/2026 – 20/12/2026"); `showsEventsOldestFirst`; `linksPreviousAndNextStay`; `recordedRowExplainsDateMode` ("Ghi theo ngày"). `PersonPage.test.tsx` — `occupancyRowsShowStageAndLinkToTheStay`.
- [ ] **Step 3: Đỏ → viết → xanh** `npx vitest run src/features/stays src/features/people`.
- [ ] **Step 4: Commit** `Show each stay with its stage, warnings and log`

### Task 9: Frontend: xếp chỗ và đổi kế hoạch

**Files:**
- Create: `features/stays/components/PlanStayDialog.tsx`, `CapacityGate.tsx` (hiện vượt sức chứa, ô lý do, "Chưa đặt sức chứa" + ô đánh dấu, sức chứa 0 chặn), `RescheduleDialog.tsx`, `ExtendDialog.tsx`, `ContactDialog.tsx`, `ReportReturnDialog.tsx`, `CancelStayDialog.tsx`, `ReinstateDialog.tsx`, `MoveStayDialog.tsx`, `CorrectStayDialog.tsx`, `StayActions.tsx`
- Modify: `features/stays/pages/StayPage.tsx`, `features/people/pages/PersonPage.tsx` và tab người ở của địa điểm (nút "Xếp chỗ")
- Test: `features/stays/PlanStayDialog.test.tsx`, `features/stays/StayActions.test.tsx`

- [ ] **Step 1: Test**: `planAsksForAReasonWhenFull` (409 `OVER_CAPACITY` → hiện "Ngày đầy: 19/12/2026 – 20/12/2026", ô "Lý do vượt sức chứa", gửi lại có `overCapacityReason`); `unsetCapacityNeedsConfirmation`; `zeroCapacityBlocks`; `actionsFollowTheStage` (PLANNED: "Nhận chỗ", "Dời lịch / đổi chỗ", "Ghi liên hệ", "Hủy"; ACTIVE: "Trả chỗ", "Gia hạn", "Chuyển chỗ", "Báo đã dọn", "Ghi liên hệ"; ENDED: "Đính chính ngày"; CANCELLED: "Khôi phục"; RECORDED đang ở: "Trả chỗ"); `cancelNeedsAReason`.
- [ ] **Step 2: Đỏ → viết → xanh** `npx vitest run src/features/stays`.
- [ ] **Step 3: Commit** `Plan, move and change stays from the stay page`

### Task 10: Frontend: biên bản nhận và trả

**Files:**
- Create: `features/stays/components/HandoverLinesEditor.tsx` (chọn món ở địa điểm hoặc gõ tên tự do, số lượng, tình trạng, ghi chú; ở biên bản trả thêm "Theo biên bản nhận", kết quả, người xử lý, hạn), `CheckInDialog.tsx`, `CheckOutDialog.tsx` (lưu nháp, ý kiến bảo lưu, giờ tiếp quản, ô "Đánh dấu cần chuẩn bị"), `HandoverCard.tsx`, `HandoverSection.tsx`, `FollowUpDialog.tsx`, `ResolveLineDialog.tsx`, `CorrectHandoverDialog.tsx`
- Modify: `features/stays/pages/StayPage.tsx`
- Test: `features/stays/Handover.test.tsx`

- [ ] **Step 1: Test**: `checkOutStartsFromTheCheckInLines` (mỗi mục nhận hiện sẵn số "theo biên bản nhận"; chọn "Thiếu" thì hiện người xử lý và hạn); `draftIsSavedAndResumed`; `placeNotReadyExplainsWhy` (409 `PLACE_NOT_READY` → "Địa điểm đang cần chuẩn bị. Xác nhận xong các điều kiện ở trang địa điểm trước khi nhận chỗ."); `openGapCanBeResolved`; `noBaselineIsShown` ("Chưa có mốc đối chiếu").
- [ ] **Step 2: Đỏ → viết → xanh** `npx vitest run src/features/stays`.
- [ ] **Step 3: Commit** `Record check-in and check-out handovers with their gaps`

### Task 11: Frontend: cần chuẩn bị và giấy tờ

**Files:**
- Create: `features/places/components/PrepPanel.tsx`, `AddPrepDialog.tsx`, `ClearPrepDialog.tsx`; `features/stays/components/DocumentsSection.tsx`, `DocumentDialog.tsx`
- Modify: `features/places/pages/PlacePage.tsx`, `features/stays/pages/StayPage.tsx`
- Test: `features/places/PrepPanel.test.tsx`, `features/stays/Documents.test.tsx`

- [ ] **Step 1: Test**: `readyPlaceShowsNothingAndCanBeFlagged`; `openConditionsListAndClear` (hai điều kiện, xác nhận xong một vẫn "Cần chuẩn bị", xong cả hai thì "Sẵn sàng"); `documentsShowExpiryAndDeposit` ("Cọc 5.000.000 ₫", "Hết hạn 31/01/2027"); `renewKeepsTheOldOne` ("Đã gia hạn").
- [ ] **Step 2: Đỏ → viết → xanh** `npx vitest run src/features/places src/features/stays`.
- [ ] **Step 3: Commit** `Flag places that need preparing and keep stay documents`

### Task 12: Frontend: chỗ trống theo khoảng, việc cần làm, tổng quan

**Files:**
- Modify: `features/vacancies/*` (ô khoảng ngày, cột "Đang ở", "Có thể xếp", nhãn "Cần chuẩn bị", "Chưa đặt sức chứa"), `features/todos/labels.ts` và liên kết việc (`STAY` → trang lượt, `PLACE` → trang địa điểm), `features/overview/components/OverviewPage.tsx` + `types.ts` (phần "Vận hành cư trú")
- Test: `features/vacancies/VacanciesPage.test.tsx`, `features/todos/TodosPage.test.tsx`, `features/overview/*.test.tsx`

- [ ] **Step 1: Test**: `rangeIsSentAndShown`; `stayTodosLinkToTheStay` (sáu nhãn loại mới: "Sắp nhận chỗ", "Trả chỗ", "Xem lại lượt", "Giấy tờ hết hạn", "Chênh lệch bàn giao", "Chuẩn bị chỗ"); `stayOpsShowsFiveCounts`; `oldRegistryWithoutStayOpsStillRenders`.
- [ ] **Step 2: Đỏ → viết → xanh**; **Step 3: Commit** `Show stay operations in vacancies, to-dos and the overview`

### Task 13: Kiểm cả đợt và đóng lại

- [ ] **Step 1:** `npm test`, `npm run build`, `npm run lint` (0 lỗi) ra log trên D:\.
- [ ] **Step 2:** `mvnw -B verify` cả repo, log `.superpowers\sdd\2026-12-09-stays\t13-verify.log`. Expected `BUILD SUCCESS`.
- [ ] **Step 3: Xem bằng mắt** trên stack preview (luồng Bình: xếp 201, đến muộn, chuyển 305, trả 305 thiếu chìa và ấm, phòng cần chuẩn bị, xử lý khóa): trang lượt, trang địa điểm, Chỗ trống, Việc cần làm, Tổng quan ở 1440 và 390.
- [ ] **Step 4:** Spec đổi trạng thái **đã xây**; README registry (đường dẫn mới); tự rà lại cả nhánh; báo bạn, chờ bạn bảo gộp và push.
