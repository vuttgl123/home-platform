# Chi phí (Đợt 12)

Ngày: 2026-11-27 · Trạng thái: **đã duyệt, đã xây** (2026-12-08) (bạn: "Làm cho tôi wave 12 nhé"; luật nghiệp vụ do tôi chọn, như các đợt trước)

Ký hiệu: **(bạn)** là điều bạn đã nói; **(tôi chọn)** là quyết định của tôi, bạn có thể bác.

Liên quan: lộ trình `2026-11-20-roadmap-design.md` (mục Đợt 12), bảo trì `2026-11-25-maintenance-and-reminders-design.md` (nhật ký L1, ngày đặt, thay món), nhập Excel `2026-11-26-excel-import-design.md` (cột chung với file xuất), tìm và lọc `2026-11-26-search-and-filter-design.md` (ô tìm `q`, bộ lọc toà).

## 1. Mục đích

Đã biết món nào ở đâu, hỏng khi nào, sửa những gì. Bước tiếp theo là biết **đã tốn bao nhiêu tiền**: lúc mua và mỗi lần sửa, bảo trì; rồi cộng lại theo món, theo địa điểm, theo tháng.

| Câu hỏi | Hiện nay | Sau đợt này |
|---|---|---|
| Món này mua bao nhiêu, ở đâu, khi nào? | Ghi vào mô tả hay mục tuỳ biến | Ba ô **Giá mua**, **Ngày mua**, **Nơi mua** của món đồ |
| Lần sửa này tốn bao nhiêu? | Ghi vào ghi chú | Ô **Chi phí** của mỗi dòng bảo trì |
| Món này đã tốn tất cả bao nhiêu? | Tự cộng | Dòng **Đã chi** trên trang món đồ |
| Toà A, tầng 3, phòng 301 tốn bao nhiêu? | Không biết | Trang **Chi phí**, xem theo địa điểm, bấm để đi sâu |
| Tháng nào chi nhiều? Năm nay so với năm trước? | Không biết | Trang Chi phí xem theo tháng (hay theo năm); biểu đồ 12 tháng ở **Tổng quan** |

**Chỉ là tiền chi ra cho đồ đạc.** Đợt 1 bạn để tiền (hợp đồng, đặt phòng, hoá đơn) ngoài phạm vi **(bạn, Đợt 1)**, và Đợt 8 vì thế đã bỏ chi phí sửa chữa. Bạn đã duyệt thứ tự có Đợt 12 **(bạn, 2026-11-26)**, nên đợt này mở đúng phần đó: tiền mua, tiền sửa, tiền bảo trì của món đồ. Tiền thu (tiền nhà, tiền cọc, công nợ) vẫn ngoài.

## 2. Mục tiêu, phần không làm, điều phải tránh

**Mục tiêu**

- Nhập giá mua cùng lúc thêm, sửa, thay một món; nhập chi phí cùng lúc ghi một lần sửa, bảo trì. Không thêm bước nào.
- Thấy tổng đã chi của một món ngay trên trang món đó.
- Một trang trả lời "tốn bao nhiêu" theo tháng, theo địa điểm (đi sâu từ toà xuống phòng), theo món; lọc theo kỳ, toà, nhóm đồ.
- Biểu đồ chi tiêu 12 tháng trên Tổng quan.
- Giá mua đi qua lịch sử version, so sánh version, xuất và nhập Excel như các trường khác của món.

**Không làm ở đợt này** (tôi chọn)

- Tiền thu: tiền nhà, tiền cọc, hoá đơn, công nợ **(bạn, Đợt 1)**. Tiền cọc của hợp đồng thuộc Đợt 13.
- Chi phí không gắn với món đồ (điện nước, dọn dẹp, lương). Muốn ghi thì tạo một món kiểu "Dịch vụ" — không khuyến khích, nhưng không chặn.
- Ai trả tiền (chủ nhà hay người ở): món có chủ riêng vẫn được cộng như món của địa điểm.
- Ngân sách, cảnh báo vượt chi, khấu hao, giá trị còn lại.
- Nhiều loại tiền tệ. Mọi số tiền là **đồng**, số nguyên.
- Đính kèm hoá đơn: ảnh của món đồ (Đợt 7) đã chụp được hoá đơn.
- Xuất Excel trang Chi phí; lọc danh sách Đồ đạc theo giá; nhật ký bảo trì trong file Excel (giữ như Đợt 8).

**Điều phải tránh**

- Con số lệch nhau giữa Tổng quan, trang Chi phí và trang món đồ.
- Một lần nhập Excel hàng trăm món không có ngày làm phình tháng hiện tại trên biểu đồ.
- Làm tròn sai tiền: không dùng số thực ở đâu cả; frontend không tự cộng tiền.
- Xem "0 đ" và "chưa ghi giá" như nhau: món được tặng (0 đ) khác món chưa biết giá.
- Đổi số lượng sau khi mua (gãy 2 trong 20 cái ghế) làm đổi số tiền đã chi.

## 3. Luật nghiệp vụ (tôi chọn)

**C1. Giá mua của món đồ.** Ba trường mới, đều tuỳ chọn:
- `purchasePrice`: số tiền đã trả, **cho cả dòng** (với số lượng 20 là tiền của cả 20 cái), đồng, số nguyên từ 0 tới 999.999.999.999. Trống là chưa ghi giá; 0 là không mất tiền.
- `purchasedOn`: ngày mua, không sau hôm nay (theo `BusinessDate`); sai thì 400.
- `purchasedFrom`: nơi mua, chữ tự do, tối đa 150 ký tự.

Giá cho cả dòng vì hoá đơn ghi tổng, và vì tiền đã chi không đổi khi số lượng đổi về sau. Khi số lượng lớn hơn 1, giao diện hiện thêm giá một cái (chia, làm tròn tới đồng, chỉ để xem).

Sửa ba trường là một lần sửa món bình thường (form sửa món, có version). Thay món: món mới có giá mua riêng trong form thay; món cũ giữ giá của nó (hai món, hai khoản chi). Khôi phục một version cũ của món đưa cả ba trường về như version đó.

**C2. Chi phí của một lần sửa, bảo trì.** Dòng bảo trì có thêm `cost`: đồng, số nguyên 0 tới 999.999.999.999, tuỳ chọn (trống là không ghi; 0 là miễn phí, ví dụ còn bảo hành). Có trong version `MAINTENANCE`.

**C3. Một khoản chi rơi vào ngày nào.**
- Tiền mua: `purchasedOn`; trống thì `placedAt` (thường gần nhau). Cả hai trống: **không rõ ngày**.
- Tiền sửa, bảo trì: `doneOn` (luôn có).

Khoản không rõ ngày không thuộc tháng, năm nào: không có trên biểu đồ, không tính khi chọn một kỳ, chỉ tính khi chọn "Mọi lúc" và trong tổng của món. Trang Chi phí báo riêng "N món có giá mua nhưng không rõ ngày: X đ". Lý do: gán vào ngày tạo bản ghi thì một lần nhập Excel sẽ dồn hết vào tháng nhập.

**C4. Khoản chi nào được cộng.** Món chưa xoá, ở địa điểm chưa xoá; món đã gỡ vẫn tính (tiền đã chi). Dòng bảo trì chưa xoá của những món đó. Giá, chi phí trống không cộng. Món, dòng trong Thùng rác không cộng; khôi phục thì cộng lại.

**C5. Ba loại chi.** `PURCHASE` (mua), `REPAIR` (sửa chữa), `SERVICE` (bảo trì định kỳ) — hai loại sau theo `kind` của dòng bảo trì. Mọi bảng, biểu đồ chia theo ba loại này, kèm tổng.

**C6. Tổng theo món.** Mọi lúc (không theo kỳ): giá mua + tổng chi phí các dòng bảo trì, chia ba loại. Hiện ở tab Thông tin (dòng "Đã chi") và đầu tab Bảo trì (tiền sửa chữa, bảo trì).

**C7. Tổng theo địa điểm.** Một món tính cho **địa điểm đang đặt nó** và mọi địa điểm cha của nơi đó. Chuyển món sang phòng khác thì cả các khoản chi trước khi chuyển cũng đi theo. Lý do: món chỉ lưu vị trí hiện tại; dò vị trí ở từng ngày qua version thì đắt và dễ sai. Trang Chi phí ghi một dòng nhắc điều này.

**C8. Kỳ.** Một khoảng tháng `from`…`to` (mỗi đầu là một tháng `yyyy-MM`, gồm cả hai đầu; bỏ trống là không chặn đầu đó). Giao diện chọn: **12 tháng gần nhất** (mặc định: tháng này và 11 tháng trước), **năm nay**, **năm trước**, **mọi lúc** (không chặn đầu nào). Khoản không rõ ngày (C3) chỉ tính khi cả hai đầu trống. `to` trước `from` thì 400.

**C9. Trang Chi phí** (`/w/:ws/costs`, mục "Chi phí" trên thanh bên ngay sau "Đồ đạc"). Bộ lọc kỳ (C8), toà (mọi địa điểm cấp cao nhất, như các trang khác), nhóm đồ; tất cả nằm trên URL. Bốn số đầu trang: tổng, mua, sửa chữa, bảo trì của kỳ. Ba tab:
- **Theo tháng**: cột chồng ba loại cho từng tháng của kỳ; "Mọi lúc" thì theo năm (từ năm đầu tiên có khoản chi tới năm nay). Dưới biểu đồ là bảng số đủ các tháng, kể cả tháng 0 đ, để đọc chính xác và cho trình đọc màn hình.
- **Theo địa điểm**: các địa điểm con trực tiếp của địa điểm đang xem (chưa chọn thì các địa điểm cấp cao nhất), mỗi dòng ba loại và tổng, nhiều nhất trước; chỉ dòng có khoản chi. Món đặt thẳng ở địa điểm đang xem thành một dòng "Đặt trực tiếp ở …". Bấm một dòng có địa điểm con thì đi sâu vào đó; đường dẫn (toà › tầng › phòng) ở trên để quay lên. Đi sâu là đổi `root` trên URL, nên lọc toà và đi sâu là một.
- **Theo món**: 100 món chi nhiều nhất trong kỳ (tổng giảm dần, cùng tổng thì theo id), mỗi dòng ba loại, tổng, nơi đặt; món đã gỡ có nhãn. Có nhiều hơn 100 thì báo "chỉ hiện 100 món chi nhiều nhất".

**C10. Tổng quan.** Phần "Chi phí 12 tháng qua": cột chồng ba loại cho 12 tháng (như C8 mặc định, không lọc), tổng của 12 tháng, liên kết "Xem chi phí". Chưa có khoản chi nào trong 12 tháng thì một câu hướng dẫn thay cho biểu đồ.

**C11. Excel.** Sheet Đồ đạc thêm ba cột **Giá mua**, **Ngày mua**, **Nơi mua**, ngay sau "Bảo trì (tháng)"; file mẫu nhập cũng vậy. Ô giá đọc được: ô số nguyên; hoặc chữ chỉ gồm chữ số, có thể chia nhóm ba số bằng dấu chấm, dấu phẩy hay khoảng trắng (`1.250.000`, `1 250 000`), có thể kèm `đ`, `₫`, `VND` ở cuối. Số lẻ, số âm, quá 999.999.999.999 hay chữ khác thì lỗi "Số tiền là số nguyên đồng, từ 0 tới 999.999.999.999". `1,5` là lỗi (không đoán là 15 hay 1,5).

**C12. Tìm.** Ô tìm `q` của trang Đồ đạc (Đợt 11) tìm cả trong nơi mua.

## 4. Cách làm

### 4.1 Hướng đã cân nhắc

| Việc | Hướng | Được | Mất |
|---|---|---|---|
| Lưu khoản chi | **a. Cột trên `reg_item` và `reg_maintenance`** (đã chọn) | Nhập cùng form đang có; đi theo version, Thùng rác, Excel sẵn có của hai bảng | Chi phí không gắn món thì không ghi được (đã để ngoài) |
| | b. Bảng sổ chi riêng (`reg_expense`) gắn tuỳ ý vào món, địa điểm | Ghi được mọi loại chi | Thêm một loại hồ sơ, version, Thùng rác, màn hình nhập; trùng với giá mua và nhật ký bảo trì |
| Kiểu số tiền | **a. `BIGINT` đồng, JSON là chuỗi như mọi `long`** (đã chọn) | Không làm tròn; tổng lớn không mất chính xác | Frontend đổi sang số để vẽ; không được tự cộng |
| | b. `DECIMAL` / số thực | JSON là số | Đồng không có phần lẻ; số thực cộng dồn sai |
| Tổng theo địa điểm | **a. Theo nơi đặt hiện tại** (đã chọn) | Một câu SQL theo `path` | Chuyển món thì chi phí cũ đi theo |
| | b. Theo nơi đặt lúc chi | Đúng lịch sử | Phải dò version của từng món theo ngày |
| Khoản không rõ ngày | **a. Không thuộc tháng nào, chỉ vào "Mọi lúc"** (đã chọn) | Biểu đồ không bị phình khi nhập Excel | Có số tiền nằm ngoài biểu đồ (có dòng báo) |
| | b. Lấy ngày tạo bản ghi | Mọi khoản đều có tháng | Nhập Excel dồn hết vào một tháng |

### 4.2 Backend (registry-service)

**Migration `V9__costs.sql`:**
- `reg_item` thêm `purchase_price BIGINT NULL`, `purchased_on DATE NULL`, `purchased_from VARCHAR(150) NULL` (sau `service_every_months`);
- `reg_maintenance` thêm `cost BIGINT NULL` (sau `note`), cùng index `(workspace_id, done_on)`.

**Đồ đạc.** Ba trường đi qua `Item`, `ItemSnapshot`, `ItemRequest`, `ItemUpdateRequest` (`@Min(0) @Max(999_999_999_999L)`, `@Size(max = 150)`), `ItemDetailResponse`, khôi phục version, sheet Excel. Ngày mua sau hôm nay thì 400 `purchasedOn must not be after today`. `q` thêm cột `purchased_from`.

**Bảo trì.** `cost` đi qua `Maintenance`, `MaintenanceSnapshot`, hai request, `MaintenanceResponse`.

**Gói `cost` mới** (controller → service → repository như các gói khác):
- `GET /costs/timeline?unit=MONTH|YEAR&from&to&rootId&categoryId` → `CostTimelineResponse(buckets, totals, undated)`. `MONTH` (mặc định) cần đủ `from`, `to`, tối đa 120 tháng; `YEAR` theo `from`, `to` nếu có, không thì từ năm đầu có khoản chi (chưa có thì năm nay) tới năm nay. `buckets` đủ mọi tháng, năm của khoảng, có ba số (0 nếu không có gì), cũ trước. `totals` là tổng của kỳ (C8, gồm khoản không rõ ngày chỉ khi không chặn đầu nào). `undated` là số món và số tiền mua không rõ ngày (theo `rootId`, `categoryId`, không theo kỳ).
- `GET /costs/places?from&to&rootId&categoryId` → `CostPlacesResponse(path, here, places)`: `path` là các địa điểm từ cấp cao nhất tới `rootId` (rỗng khi không có); `here` là khoản chi của món đặt thẳng ở `rootId` (`null` khi không có `rootId` hoặc bằng 0); `places` như C9.
- `GET /costs/items?from&to&rootId&categoryId` → `CostItemsResponse(items, more)`, 100 dòng như C9.
- `GET /costs/items/{itemId}` → `CostAmounts` mọi lúc của một món (C6); món không có hoặc đã xoá thì 404.
- `from`, `to` dạng `yyyy-MM`; sai dạng, `to` trước `from`, `unit` lạ, khoảng quá dài thì 400. `rootId`, `categoryId` không có thì 404 như các danh sách khác.
- Một repository dựng mọi câu từ cùng một tập "khoản chi" (tiền mua UNION ALL dòng bảo trì, với luật C3, C4), nên các con số khớp nhau.

**Tổng quan.** `OverviewResponse` thêm `costs` (`CostTimelineResponse` của 12 tháng, không lọc), đọc trong cùng transaction.

**Excel.** `ExcelLayout.ITEM_HEADERS`, `ExportItemRow`, `ExportRepository`, `ItemSheet`, `ItemRows` (C11, ô giá đọc bằng `ImportCell.amount()`).

### 4.3 Frontend

- `lib/money.ts`: `formatMoney` (`1.250.000 ₫`), `formatMoneyShort` cho trục biểu đồ (`1,2 tr`, `350 N`), `parseMoneyText` dùng chung cho form (cùng luật chữ với C11, trừ đuôi tiền tệ).
- Ô tiền (`MoneyField`): gõ chữ số, rời ô thì tự chia nhóm `1.250.000`; gửi lên chuỗi chữ số.
- Món đồ: nhóm "Mua" trong form (giá, ngày, nơi); tab Thông tin hiện ba trường, giá một cái khi số lượng > 1, dòng "Đã chi" (mua, sửa chữa, bảo trì, tổng) từ `GET /costs/items/{id}`; tab Lịch sử có ba trường.
- Bảo trì: ô Chi phí trong hộp thoại; mỗi dòng hiện số tiền; đầu tab hiện tiền sửa chữa, bảo trì đã chi.
- Gói `features/costs`: trang Chi phí (C9), `?period=12m|<năm>|all&root=&category=&tab=months|places|items`. Mọi lần ghi món đồ, bảo trì, xoá, khôi phục làm cũ dữ liệu chi phí (`['costs', ws]`) và Tổng quan.
- Tổng quan: phần "Chi phí 12 tháng qua" (C10).
- Thanh bên: "Chi phí" sau "Đồ đạc".

## 5. Kiểm thử

- Backend: IT cho ba trường của món (tạo, sửa, version, khôi phục, 400), cho `cost` của bảo trì, cho từng endpoint `/costs/*` (kỳ, loại, toà, nhóm, món đã gỡ, món, dòng đã xoá, không rõ ngày, đi sâu theo `path`, 400, 404), cho Tổng quan, Excel xuất, nhập và file mẫu; unit test cho đọc ô tiền và cho dựng kỳ.
- Frontend: test cho `money.ts`, form món đồ và bảo trì, trang món đồ, trang Chi phí (URL, ba tab, đi sâu, rỗng), Tổng quan, thanh bên.
- Xem bằng mắt ở 1440 và 390, sáng và tối.

## 6. Để lại cho người xây

- Tên lớp, tên test, cách chia commit.
- Màu ba loại chi trên biểu đồ và biểu tượng của mục thanh bên. Đã xây: mua `primary`, sửa chữa `warning`, bảo trì `info`, trùng màu nhãn trong nhật ký bảo trì.
- Cách vẽ bảng ở điện thoại (thẻ như trang Đồ đạc, hay cuộn ngang).

## 7. Khác với bản duyệt khi xây

- Tab đầu của trang Chi phí tên "Theo thời gian", vì "Mọi lúc" hiện các năm ở đó. Bấm một năm thì xem từng tháng của năm đó.
- Đường dẫn "Mọi địa điểm › Toà A › Tầng 1" hiện ở cả ba tab, vì bốn số đầu trang cũng theo nơi đang xem.
- Xem theo tháng tối đa 120 tháng, theo năm tối đa 50 năm, để một năm gõ nhầm không kéo ra hàng nghìn cột.
- Tổng của một món (C6) vẫn tính khi địa điểm đặt nó đã xoá; tổng theo kỳ thì không (C4).
- Chọn ảnh bìa từng làm mất hạn bảo hành và chu kỳ bảo trì của món (lỗi có từ trước); đã sửa cùng đợt này.
