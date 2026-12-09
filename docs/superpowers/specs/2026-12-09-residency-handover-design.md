# Lượt cư trú và bàn giao (Đợt 13) · Thiết kế kỹ thuật

Ngày: 2026-12-09 · Trạng thái: **đang xây** (bạn: "Bạn cứ tự quyết rồi làm thôi nhé"; mọi quyết định kỹ thuật dưới đây là **(tôi chọn)**)

Nghiệp vụ gốc **(bạn)**: `2026-12-09-residency-operations-business-design.md` (tổng thể), `2026-12-09-residency-handover-business-design.md` (Đợt 13), `2026-12-09-residency-operations-end-to-end-business-design.md` và `2026-12-09-wave-13-15-uat-business-scenarios.md` (UAT-01–05, 09–11, 18, 19). Liên quan: sức chứa `2026-11-25-capacity-and-vacancies-design.md`, nhắc việc `2026-11-25-maintenance-and-reminders-design.md`, chi phí `2026-11-27-costs-design.md`.

## 1. Mục đích

Hồ sơ cư trú hiện là một dòng có ngày bắt đầu và ngày kết thúc. Trạng thái được suy ra từ ngày. Đợt này biến dòng đó thành một **lượt cư trú** có quy trình: xếp chỗ, nhận chỗ có biên bản, đổi kế hoạch, trả chỗ có đối chiếu đồ, hủy. Mỗi ngày người quản lý trả lời được ba câu: ai sắp đến, ai đã hoặc còn chờ bàn giao, chỗ nào nhận được người tiếp theo.

## 2. Mục tiêu, phần không làm, điều phải tránh

**Mục tiêu**
- Bốn trạng thái của lượt có quản lý: **Chờ nhận chỗ**, **Đã nhận chỗ**, **Đã trả chỗ**, **Đã hủy**. Ngày dự kiến và ngày thực tế được ghi riêng.
- Sức chứa tính theo từng ngày, có cả lịch đã xếp và lượt quá hạn trả. Xem được chỗ còn xếp được trong một khoảng ngày.
- Biên bản nhận và trả có danh sách mục, số lượng, tình trạng; có nháp; mỗi chênh lệch được theo dõi tới khi xử lý xong.
- Địa điểm có tình trạng **Cần chuẩn bị**, chặn việc nhận chỗ của lượt mới.
- Giấy tờ tham chiếu (loại, số, hiệu lực, hết hạn, tiền cọc) và các nhắc việc mới.
- Dữ liệu cũ, kể cả dữ liệu nhập Excel, giữ nguyên cách tính theo ngày.

**Không làm ở đợt này**
- Việc cần làm có người phụ trách, hoãn, mở lại (Đợt 14). Đợt 13 theo dõi người xử lý, hạn và kết quả **ngay trên dòng chênh lệch** của biên bản, như nghiệp vụ đã ghi.
- Kiểm kê, tem QR (Đợt 15).
- Thu tiền, hoàn cọc, tiền thuê, hóa đơn **(bạn)**. Tiền cọc chỉ là một con số tra cứu trên giấy tờ.
- Đăng nhập và thông báo riêng từng người: người phụ trách là một **hồ sơ Người** (H2).
- Tỷ lệ lượt có đủ biên bản và thời gian xử lý chênh lệch (mục "Kết quả cần theo dõi" của nghiệp vụ): để Đợt 14, khi việc đã được lưu.
- In biên bản, nhập Excel các trường mới, xuất Excel trạng thái lượt.

**Điều phải tránh**
- Dữ liệu cũ đổi nghĩa: một dòng cũ có ngày kết thúc đã qua mà bỗng hiện "quá hạn trả".
- Lượt đang chờ nhận được đếm là "đang ở" (sai số người hôm nay), hoặc không được đếm khi xếp chỗ (xếp chồng).
- Biên bản đã xác nhận bị sửa mất nội dung cũ.
- Trạng thái lượt, tình trạng phòng và chênh lệch đồ bị trộn vào một: lượt có thể **Đã trả chỗ** trong khi một chênh lệch còn mở và phòng **Cần chuẩn bị**.

## 3. Luật (tôi chọn)

**H1. Giai đoạn của lượt (`stage`).** Cột mới trên `reg_occupancy`:
- `RECORDED`: dòng ghi theo ngày, như hiện nay. Mọi dòng cũ, dòng tạo bằng form cũ và dòng nhập Excel. Trạng thái vẫn suy ra từ ngày.
- `PLANNED` (Chờ nhận chỗ), `ACTIVE` (Đã nhận chỗ), `ENDED` (Đã trả chỗ), `CANCELLED` (Đã hủy): lượt có quản lý bàn giao, chỉ tạo qua thao tác **Xếp chỗ**.
- Một dòng `RECORDED` đang ở có thể đi thẳng vào thao tác **Trả chỗ** (nghiệp vụ mục 6): nó trở thành `ENDED`, biên bản trả ghi **Chưa có mốc đối chiếu**.

**H2. Người phụ trách là hồ sơ Người.** Người phụ trách bàn giao, người xử lý chênh lệch, người xác nhận sẵn sàng là các dòng `reg_person` (Mai, Hùng, Lan, Tùng đều là người trong không gian). Chọn bằng ô chọn người đã có. Người dùng đang thao tác (`created_by`) vẫn được ghi như mọi bảng. Khi có đăng nhập, sẽ nối tài khoản với hồ sơ người.

**H3. Hai cặp ngày.** `start_date`/`end_date` giữ nghĩa **khoảng lượt chiếm chỗ**, nên các câu đếm hiện có chỉ cần thêm điều kiện theo `stage`:

| `stage` | `start_date` | `end_date` | `planned_start`/`planned_end` |
| --- | --- | --- | --- |
| `RECORDED` | như đã nhập | như đã nhập | trống |
| `PLANNED` | ngày nhận dự kiến | ngày cuối dự kiến (trống là mở) | bằng hai ngày bên trái |
| `ACTIVE` | **ngày nhận thực tế** | ngày cuối dự kiến | kế hoạch hiện hành |
| `ENDED` | ngày nhận thực tế | **ngày ở cuối thực tế** | kế hoạch cuối cùng |
| `CANCELLED` | như lúc hủy | như lúc hủy | như lúc hủy |

Lịch đã xếp trước đó (ví dụ 15–20/12 trước khi dời) nằm trong nhật ký lượt (H11).

**H4. Ba phép tính theo ngày, mọi nơi dùng chung một chỗ (`StaySql`).**
- **Đang ở ngày d** (số người đã nhận chỗ, trang người, tổng quan): `stage` khác `PLANNED`, `CANCELLED`; `start_date ≤ d`; và (`end_date` trống, hoặc `end_date ≥ d`, hoặc `stage = ACTIVE`). Lượt đã nhận mà quá hạn trả vẫn là đang ở.
- **Giữ chỗ ngày d** (sức chứa, chỗ còn xếp được): mọi `stage` trừ `CANCELLED`, `start_date ≤ d`, và (`end_date` trống, hoặc `end_date ≥ d`, hoặc (`stage = ACTIVE` và `end_date` < hôm nay)). Lượt chờ nhận giữ chỗ trong khoảng đã xếp kể cả khi đã qua ngày nhận; qua cả ngày cuối dự kiến thì thôi giữ. Lượt đã nhận mà quá hạn trả giữ chỗ **không giới hạn** cho tới khi xác nhận trả.
- **Còn hiệu lực** (chặn xóa người, xóa địa điểm): `stage` là `PLANNED` hoặc `ACTIVE`, hoặc (`stage` khác `CANCELLED` và (`end_date` trống hoặc `end_date ≥` hôm nay)).
- Ngày cuối được tính là còn ở, như hiện nay (lượt trả ngày 20/12 thì 21/12 là ngày đầu tiên dùng lại suất).

**H5. Trạng thái hiển thị (`status`).** Giữ `CURRENT`, `UPCOMING`, `PAST`, thêm `CANCELLED`. `PLANNED` → `UPCOMING`; `ACTIVE` → `CURRENT`; `ENDED` và `RECORDED` → theo ngày như cũ; `CANCELLED` → `CANCELLED`. Bộ lọc `status` ở `GET /occupancies?placeId=` dùng đúng các phép tính H4. `CANCELLED` không hiện ở ba tab cũ, chỉ hiện trong lịch sử của người. Dòng thời gian bỏ qua lượt đã hủy.

**H6. Cảnh báo (`warnings`, tính khi đọc, không lưu).**
- `OVERDUE_ARRIVAL`: `PLANNED` và ngày nhận dự kiến < hôm nay (**Quá hạn nhận**).
- `ARRIVAL_LAPSED`: `PLANNED` và ngày cuối dự kiến < hôm nay (**Đã qua khoảng xếp**: thôi giữ chỗ, vẫn cần xử lý).
- `OVERDUE_RETURN`: `ACTIVE` và ngày cuối dự kiến < hôm nay (**Quá hạn trả**).
- `RETURN_PENDING`: `ACTIVE` và (đã **Báo đã dọn** hoặc có biên bản trả nháp) (**Chờ xác minh trả**).
- `REVIEW_DUE`: `PLANNED`/`ACTIVE` và mốc xem lại ≤ hôm nay.

**H7. Kiểm tra sức chứa khi đổi kế hoạch.** Xếp chỗ, dời lịch hoặc đổi chỗ, gia hạn, chuyển chỗ, nhận chỗ với ngày khác lịch, khôi phục lượt hủy nhầm đều kiểm tra khoảng mới (H4, giữ chỗ, không tính chính lượt đó):
- Sức chứa `0` → 409 `code: PLACE_NOT_FOR_STAYS`.
- Đã có `peak` người giữ chỗ và `peak + 1 > capacity` → 409 `code: OVER_CAPACITY`, kèm `peak` và `fullRanges`. Gửi lại với `overCapacityReason` thì được, và lý do lưu vào nhật ký.
- Sức chứa trống → không chặn. Giao diện hiện **Chưa đặt sức chứa** và đòi đánh dấu "Tôi đã kiểm tra chỗ thực tế".
- Một người không có hai lượt giữ chỗ giao nhau ở cùng địa điểm (bỏ qua lượt đã hủy), như luật hiện có.
- Gia hạn chỉ kiểm phần thời gian tăng thêm.

**H8. Chuyển trạng thái và điều kiện.**
- **Xếp chỗ** → `PLANNED`: cần người, địa điểm, quan hệ, ngày nhận dự kiến; ngày cuối nếu có thì ≥ ngày nhận; H7.
- **Dời lịch hoặc đổi chỗ** (`PLANNED`): ngày mới và địa điểm mới, có lý do; H7.
- **Ghi liên hệ** (`PLANNED`, `ACTIVE`): ghi chú và mốc xem lại (tùy chọn). Không đổi lịch.
- **Nhận chỗ** (`PLANNED` → `ACTIVE`): ngày nhận thực tế ≤ hôm nay và ≤ ngày cuối dự kiến (đến sau cả khoảng xếp thì phải dời lịch trước); địa điểm không còn điều kiện **Cần chuẩn bị** mở (409 `PLACE_NOT_READY`); biên bản nhận được xác nhận cùng lúc. Danh sách mục có thể rỗng ("chỉ giao chỗ"). Ngày thực tế khác lịch → H7.
- **Gia hạn hoặc đổi ngày cuối dự kiến** (`ACTIVE`): có lý do; H7 cho phần tăng.
- **Báo đã dọn** (`ACTIVE`): ghi lúc báo và ghi chú → `RETURN_PENDING`. Lượt vẫn giữ chỗ.
- **Trả chỗ** (`ACTIVE`, hoặc `RECORDED` đang ở → `ENDED`): ngày ở cuối ≥ ngày nhận thực tế và ≤ hôm nay; ngày tiếp quản ≥ ngày ở cuối và ≤ hôm nay, giờ tiếp quản tùy chọn; người phụ trách; biên bản trả được xác nhận cùng lúc; tùy chọn đánh dấu địa điểm **Cần chuẩn bị**. Lúc xác nhận chính là thời điểm xác nhận. Ba mốc ngày ở cuối, lúc tiếp quản, lúc xác nhận đều tra được (UAT-19).
- **Chuyển chỗ** (`ACTIVE` ở A): một lần gọi tạo lượt B `PLANNED` liên kết với A (`previous_id`) và đặt ngày cuối dự kiến của A. Nhận B và trả A là hai thao tác riêng, theo thứ tự nào cũng được.
- **Hủy** (`PLANNED` → `CANCELLED`): có lý do. Lượt thôi giữ chỗ.
- **Khôi phục lượt hủy nhầm** (`CANCELLED` → `PLANNED`): có lý do; H7 và luật trùng lượt. Bình quay lại sau khi đã hủy đúng thì xếp **lượt mới** (UAT-18).
- **Đính chính ngày** (`ACTIVE`, `ENDED`): sửa ngày nhận hoặc ngày ở cuối thực tế, có lý do; kiểm luật trùng lượt; không chặn theo sức chứa (là sự việc đã xảy ra) nhưng ghi lại.
- Form sửa cũ (`PUT /occupancies/{id}`) với lượt có quản lý chỉ đổi được quan hệ và ghi chú; đổi ngày → 409 `MANAGED_STAY`. `POST /{id}/end` chỉ cho `RECORDED`. Xóa lượt có biên bản đã xác nhận → 409 (dùng đính chính).

**H9. Biên bản (`reg_handover` + `reg_handover_line`).**
- Loại `CHECK_IN` hoặc `CHECK_OUT`; tình trạng `DRAFT` hoặc `CONFIRMED`. Mỗi lượt có tối đa một nháp và một bản đã xác nhận cho mỗi loại. Nháp không đổi trạng thái lượt, không mở chênh lệch.
- Phần đầu: địa điểm, ngày bàn giao, giờ (tùy chọn), ngày ở cuối (chỉ biên bản trả), người phụ trách (người), bên kia (chữ, mặc định tên người cư trú, có thể là người đại diện), ghi chú, ý kiến bảo lưu, **Chưa có mốc đối chiếu** (biên bản trả mà lượt không có biên bản nhận đã xác nhận).
- Mỗi mục: món trong kho (`item_id`) **hoặc** tên tự do (chìa khóa, thẻ); số lượng; tình trạng (chữ); ghi chú. Khi xác nhận, lưu lại tên và mã của món lúc đó, để tra cứu đúng dù về sau món bị đổi tên, chuyển đi hay thay thế.
- Biên bản trả: mỗi mục của biên bản nhận phải có mặt (400 nếu thiếu), kèm `expected_qty` lấy từ biên bản nhận. Có thể thêm mục phát sinh. Kết quả mỗi mục: `OK`, `MISSING` (Thiếu), `DAMAGED` (Hỏng), `REPLACED` (Thay thế), `UNVERIFIED` (Chưa đối chiếu được), `EXTRA` (Phát sinh).
- **Đính chính** biên bản đã xác nhận: có lý do; sửa phần đầu và từng mục; nội dung trước đó lưu nguyên vào nhật ký lượt (H11).

**H10. Chênh lệch và chuẩn bị chỗ.**
- Mục có kết quả `MISSING`, `DAMAGED`, `UNVERIFIED` mở theo dõi (`follow_status = OPEN`) với người xử lý, hạn và ghi chú (đều tùy chọn khi trả chỗ, sửa được sau). Đóng bằng **Đã xử lý**: ngày xử lý, kết quả, người xác nhận (người). Biên bản gốc giữ nguyên. Mở lại để Đợt 14.
- **Cần chuẩn bị** (`reg_place_prep`): mỗi điều kiện có lý do, hạn, người xử lý (đều trừ lý do là tùy chọn). Địa điểm có điều kiện mở là **Cần chuẩn bị**; xác nhận xong từng điều kiện (ngày, ghi chú, người xác nhận). Hết điều kiện mở thì phòng **sẵn sàng**. Nhiều điều kiện được (UAT-24). Phòng cần chuẩn bị vẫn hiện số chỗ theo sức chứa.

**H11. Nhật ký lượt (`reg_stay_event`).** Mỗi thao tác ở H8 và H9 thêm một dòng không sửa được: loại, khoảng và địa điểm trước và sau, lý do, mốc xem lại, liên kết biên bản, chi tiết JSON (nội dung biên bản trước khi đính chính, lý do vượt sức chứa). Lượt không có version trong bảng version chung. Nhật ký chính là lịch sử của lượt.

**H12. Giấy tờ (`reg_stay_document`).** Loại (chữ, gợi ý "Hợp đồng", "Tạm trú"), số tham chiếu, ngày hiệu lực, ngày hết hạn (≥ ngày hiệu lực), tiền cọc theo giấy tờ (đồng, số nguyên, `0 … 999.999.999.999`, như Đợt 12), ghi chú. **Gia hạn giấy tờ** tạo dòng mới, dòng cũ trỏ tới dòng mới (`replaced_by`) và vẫn tra được. Sửa lỗi gõ thì sửa dòng. Đổi ngày ở là thao tác riêng (H8), làm cùng lúc trong giao diện.

**H13. Nhắc việc (Việc cần làm, vẫn tính khi đọc).**
- `ARRIVAL` (Sắp nhận chỗ): `PLANNED`, ngày nhận dự kiến ≤ hôm nay + 7. Vẫn hiện khi quá hạn, tới khi nhận, dời ra ngoài khoảng nhắc hoặc hủy.
- `MOVE_OUT` (Trả chỗ): `RECORDED` như cũ (đang ở, ngày cuối trong 30 ngày tới); `ACTIVE` có ngày cuối dự kiến ≤ hôm nay + 30, hoặc `RETURN_PENDING`. Vẫn hiện khi quá hạn, tới khi xác nhận trả.
- `STAY_REVIEW` (Xem lại lượt): mốc xem lại ≤ hôm nay.
- `DOCUMENT` (Giấy tờ hết hạn): giấy tờ chưa bị thay, của lượt `PLANNED`/`ACTIVE`, hết hạn ≤ hôm nay + 30.
- `HANDOVER_ISSUE` (Chênh lệch bàn giao): mục đang mở; hạn là hạn đã đặt, trống thì là ngày bàn giao; ghi chú "chưa giao người" nếu chưa có người xử lý.
- `PLACE_PREP` (Chuẩn bị chỗ): điều kiện đang mở; hạn đã đặt, hoặc ngày đánh dấu.
- Bốn loại đầu mở trang lượt; `HANDOVER_ISSUE` mở trang lượt ở phần biên bản; `PLACE_PREP` mở trang địa điểm.

**H14. Chỗ còn xếp được trong khoảng.** `GET /vacancies` nhận thêm `from`/`to` (mặc định hôm nay tới hôm nay; khoảng tối đa 366 ngày). Mỗi dòng có `occupants` (đang ở hôm nay, H4), `peak` (số giữ chỗ cao nhất trong khoảng), `free = capacity − peak` (trống khi chưa đặt sức chứa) và `needsPrep`. Danh sách gồm địa điểm có `free > 0`, và chỗ cuối cây chưa đặt sức chứa mà không ai giữ chỗ trong khoảng (như Đợt 6). Tính trong bộ nhớ trên các địa điểm ứng viên (một câu lấy địa điểm, một câu lấy lượt giữ chỗ), sắp theo tên, phân trang bằng con trỏ tên và id. Kiểm tra sức chứa (`GET /places/{id}/capacity`) trả thêm `fullRanges`: các khoảng ngày mà người khác đã giữ đủ sức chứa.

**H15. Tổng quan.** Phần "Vận hành cư trú": số sắp nhận trong 7 ngày, quá hạn nhận, quá hạn trả, chênh lệch đang mở, địa điểm cần chuẩn bị. Mỗi số dẫn tới trang Việc cần làm.

## 4. API (tóm tắt)

| Đường dẫn | Ý nghĩa |
| --- | --- |
| `POST /occupancies/plan` | Xếp chỗ (H8) |
| `POST /occupancies/{id}/reschedule`, `/extend`, `/contact`, `/report-return`, `/cancel`, `/reinstate`, `/move`, `/correct` | Các thao tác H8; thân có `version` của lượt, lý do, `overCapacityReason` khi cần |
| `POST /occupancies/{id}/check-in`, `/check-out` | Nhận, trả chỗ kèm biên bản đã xác nhận |
| `GET /occupancies/{id}/handovers`, `PUT /occupancies/{id}/handovers/{kind}/draft`, `DELETE …/draft?version=` | Biên bản và nháp |
| `POST /handovers/{id}/correct` | Đính chính biên bản |
| `PUT /handover-lines/{id}/follow-up`, `POST /handover-lines/{id}/resolve` | Theo dõi chênh lệch |
| `GET /occupancies/{id}/events` | Nhật ký lượt |
| `GET`/`POST /occupancies/{id}/documents`, `PUT`/`DELETE /stay-documents/{id}`, `POST /stay-documents/{id}/renew` | Giấy tờ |
| `GET`/`POST /places/{id}/prep`, `POST /place-preps/{id}/clear` | Cần chuẩn bị |
| `GET /occupancies/{id}` | Thêm `stage`, `plannedStartDate`, `plannedEndDate`, `warnings`, `previousId`, `nextId`, `reviewOn`, `returnReportedAt` |

## 5. Giao diện (tóm tắt)

- **Trang lượt** `/w/:ws/stays/:id`: người, địa điểm, giai đoạn, cảnh báo; ngày dự kiến và thực tế; nút thao tác theo giai đoạn; phần **Biên bản** (nhận, trả, nháp, chênh lệch và theo dõi), **Giấy tờ**, **Nhật ký**; liên kết lượt trước và lượt sau khi chuyển chỗ.
- Danh sách cư trú ở trang người và trang địa điểm: nhãn giai đoạn và cảnh báo, liên kết tới trang lượt, nút **Xếp chỗ** (nút **Thêm cư trú** cũ vẫn có, để ghi dòng theo ngày).
- Trang địa điểm: khung **Cần chuẩn bị** với các điều kiện, thêm và xác nhận xong.
- Trang Chỗ trống: chọn khoảng ngày, cột "Đang ở", "Có thể xếp", nhãn **Cần chuẩn bị** và **Chưa đặt sức chứa**.
- Việc cần làm: sáu loại ở H13. Tổng quan: phần H15.

## 6. Cách làm đã cân nhắc

1. **Thêm cột `stage` và giữ `start_date`/`end_date` là khoảng chiếm chỗ** (đã chọn). Các câu đếm hiện có (7 nơi) chỉ thêm điều kiện theo `stage` qua một chỗ dùng chung. Dòng cũ không đổi nghĩa.
2. Bảng lượt cư trú mới, tách khỏi `reg_occupancy`. Sạch hơn, nhưng mọi màn hình, xuất, nhập Excel, tổng quan phải đọc hai nguồn, và dữ liệu cũ phải chuyển đổi. Bỏ.
3. Cho `start_date` trống khi chờ nhận và chỉ lưu ngày thực tế. Mọi câu lọc, sắp, chỉ mục theo `start_date` sẽ hỏng với dòng chờ nhận. Bỏ.

## 7. Để lại cho người xây

Tên lớp, tên gói (`occupancy` mở rộng, gói mới `handover`, `prep` hay chung), cách chia task, câu chữ tiếng Việt trên giao diện, sắp thứ tự kiểu việc mới trong `TodoKind`.
