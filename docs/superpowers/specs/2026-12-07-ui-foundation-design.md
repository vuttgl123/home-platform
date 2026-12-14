# Nền giao diện: một bộ mẫu dùng chung, mọi trang ghép từ đó

Ngày: 2026-12-07 · Trạng thái: **bạn giao tôi tự quyết** ("Tôi muốn bạn tự quyết nhé"), xây trên nhánh `ui-foundation`

Ký hiệu: **(bạn)** là điều bạn đã nói; **(tôi chọn)** là quyết định của tôi, bạn có thể bác.

Liên quan: `2026-11-20-ui-refresh-design.md` (màu, chữ; vẫn giữ), `2026-11-13-frontend-structure-design.md` (cấu trúc thư mục).

## 1. Mục đích

Giao diện dễ nhìn, dễ thao tác, và một code base FE chuẩn để mọi trang đồng bộ, dựng trên bộ shadcn/ui bạn đã cài; được sửa cả `components/ui`. **(bạn)**

Đợt 20/11 đổi màu và chữ nhưng không tạo lớp ở giữa `components/ui` (nút, ô nhập) và `features` (trang). Vì vậy mỗi trang tự ghép đầu trang, bộ lọc, bảng, hộp thoại:

| Đo ngày 2026-12-07 | |
|---|---|
| Bảng viết tay bằng `<table>` | 7, ba bản chép cùng một đoạn CSS cho điện thoại; nền chỗ trắng chỗ trong suốt |
| Đầu trang viết tay | 16 thẻ `<h1>` |
| Hộp thoại tự đặt chiều cao và bề rộng | 20 |
| Khối "Đang tải" viết tay | 23 |
| Nút, ô nhập | cao 32px, nút nhỏ 28px: khó bấm trên điện thoại; ô nhập trong suốt trên nền xám, trông như bị khoá |
| Điện thoại, trang Đồ đạc | bộ lọc chiếm khoảng 600 trong 844px trước dòng kết quả đầu tiên |

## 2. Mục tiêu, phần không làm, điều phải tránh

**Mục tiêu**

- Trang chỉ nói *cái gì* (cột nào, ô nào, nút nào); *trông thế nào* nằm ở một chỗ.
- Luật được máy kiểm: viết `<table>` hay nhập thẳng `ui/dialog` trong feature thì `npm run lint` báo lỗi.
- Máy tính: bộ lọc gọn trong một hàng. Điện thoại: ô tìm và một nút "Bộ lọc", kết quả hiện ngay màn hình đầu.
- Thêm được địa điểm và đồ đạc ngay từ trang danh sách.
- Cả dòng trong danh sách bấm được, không chỉ chữ tên.

**Không làm ở đợt này**

- Không đổi backend, không đổi API. Vì vậy danh sách Người **chưa** có cột "đang ở đâu": `GET /people` không trả về nơi ở. Nên làm ngay sau Đợt 12. **(tôi chọn)**
- Không đổi bảng màu và font: chúng có nghĩa và đã đạt tương phản. **(tôi chọn)**
- Không xoá 23 component bạn cài mà chưa dùng: Vite bỏ chúng khỏi bản build. **(tôi chọn)**
- Giữ ô chọn gốc của trình duyệt (`native-select`): dùng tốt trên điện thoại và bàn phím. **(tôi chọn)**

**Điều phải tránh**

- Mẫu dùng chung có quá nhiều prop để chiều mọi trang. Trang thật sự khác thì ghép từ mẫu nhỏ hơn.
- Mất hành vi đang có: 581 test hiện có mô tả hành vi; chỉ sửa test khi thiết kế này cố ý đổi điều nó kiểm.

## 3. Các hướng đã cân nhắc (tôi chọn)

| Hướng | Được | Mất |
|---|---|---|
| **a. Thêm lớp mẫu giữa `ui` và `features`, chuyển hết trang sang, khoá bằng lint** (đã chọn) | Đồng bộ lâu dài; sửa một chỗ đổi mọi trang | Đụng nhiều file trong một đợt |
| b. Sửa giao diện từng trang | Thấy kết quả nhanh | Vài tuần sau lại lệch, như sau đợt 20/11 |
| c. Viết lại bằng một bộ giao diện khác | Nhiều mẫu sẵn | Bỏ bộ bạn đã cài, viết lại 581 test |

## 4. Cấu trúc

```
components/
├── ui/        shadcn: nút, ô nhập, hộp thoại thô. Sửa được, nhưng không biết gì về nghiệp vụ
├── page/      PageHeader · RecordHeader · UrlTabs · Section · CollapsibleSection · InfoCard
├── data/      DataTable · RowLink · RowList · CursorListView · FilterBar · FilterSelect · ToneBadge
├── form/      FormDialog · DialogForm · ConfirmDialog · TextField · SelectField · TextareaField · ChoiceList
├── feedback/  EmptyState · ErrorState · NotFoundState · ListSkeleton · deletedToast
└── common/    ActionMenu · WithTooltip · PersonAvatar · CoverImage
```

Chiều phụ thuộc: `features` → `page, data, form, feedback, common` → `ui`.

Hai loại trang:

```
DANH SÁCH                                        BẢN GHI
┌───────────────────────────────────────────┐    ┌───────────────────────────────────────────┐
│ Đồ đạc                [Xuất Excel][+ Thêm] │    │ Đồ đạc › Toà A › P101                     │
│ [⌕ Tên, mã…] [Trạng thái ▾][Nhóm ▾][Toà ▾] │    │ [ảnh] Tủ lạnh Panasonic     [Sửa] [⋯]     │
│ [+ Thêm điều kiện]              [Bỏ lọc]   │    │       Nội thất · ●Đang dùng · 1 cái       │
│ ┌───────────────────────────────────────┐ │    │ Thông tin  Ảnh  Bảo trì  Lịch sử          │
│ │ bảng, cả dòng bấm được                │ │    │ ─────────                                 │
│ └───────────────────────────────────────┘ │    │ ┌ khối ───────┐ ┌ khối ───────┐           │
└───────────────────────────────────────────┘    └───────────────────────────────────────────┘
```

## 5. Quyết định về giao diện (tôi chọn)

1. **Một token cho chiều cao điều khiển.** `--control-height`: 36px; trên màn hình cảm ứng (`pointer: coarse`) 44px. Nút, ô nhập, ô chọn đều lấy từ đó. Nút nhỏ (`sm`) 32px, cảm ứng 40px.
2. **Ô nhập và nút viền nền trắng** (`bg-card`), không trong suốt: trông bấm được trên nền giấy lạnh.
3. **Một bề mặt cho danh sách:** nền thẻ, viền mảnh, bo `lg`. Dòng sáng lên khi rê chuột, cả dòng là liên kết (`RowLink`); nút và liên kết phụ trong dòng vẫn bấm riêng được.
4. **Bộ lọc:** nhãn nằm trong ô ("Trạng thái  Chưa gỡ ▾"); ô đang lọc có viền màu chính; "Bỏ lọc" chỉ hiện khi đang lọc. Dưới 768px, ô lọc vào một tấm trượt từ dưới lên, nút ghi số điều kiện đang bật.
5. **Hộp thoại:** tiêu đề và hàng nút đứng yên, chỉ phần ô nhập cuộn. Bốn cỡ: `sm` (xác nhận, một ô), `md`, `lg` (form), `xl` (so sánh). Trên điện thoại trượt từ dưới lên, rộng hết màn hình.
6. **Thanh bên ba nhóm:** hằng ngày (Tổng quan, Việc cần làm, Địa điểm, Người, Đồ đạc, Chỗ trống); cây địa điểm; "Thiết lập" (Danh mục, Nhập từ Excel, Hoạt động, Thùng rác) gập được, mặc định gập, tự mở khi đang ở một trang trong đó. Cây được thêm khoảng bốn dòng.
7. **Bỏ "v3" khỏi đầu trang bản ghi:** số version là chuyện của tab Lịch sử. Thay bằng "Sửa lần cuối …", trước đây nằm cuối trang.
8. **Chữ tiếng Việt ở mọi chỗ đọc được**, kể cả tên nút cho công cụ đọc màn hình ("Đóng" thay "Close").
9. Thêm đồ từ trang Đồ đạc, thêm địa điểm từ trang Địa điểm: form có ô chọn nơi đặt. Địa điểm không chọn nơi thì ở cấp cao nhất.

### Quy tắc trình bày chữ

- Mỗi trang có một tiêu đề chính. Dùng tiêu đề cấp tiếp theo cho các nhóm nghiệp vụ và tên hồ sơ bên trong nhóm. Áp dụng chung `page-title`, `section-title` và `record-title` để kích thước và độ đậm thể hiện đúng cấp của thông tin. [WCAG 2.2 · Tiêu đề và nhãn](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html)
- Canh đầu dòng cho nội dung tiếng Việt. Đặt tên hồ sơ trước, nhóm trạng thái, ngày và người phụ trách theo vai trò, rồi đặt ghi chú và thao tác ở các dòng riêng. Dùng `MetadataList` cho dữ kiện ngắn và `InfoList` cho cặp nhãn–giá trị. Dùng số cùng độ rộng ở các thẻ số liệu và dữ kiện cần so sánh.
- Giới hạn bề rộng đoạn ghi chú dài và cho phép xuống dòng với tên dài, mã hồ sơ và nhãn trạng thái. Chữ phụ vẫn cần tương phản tối thiểu 4,5:1 ở cỡ thông thường. [WCAG 2.2 · Tương phản tối thiểu](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- Kiểm tra ở bề rộng 320 CSS px và với thiết lập giãn chữ do người đọc chọn. Những trang theo dạng danh sách phải đọc và thao tác được khi chữ xuống dòng, kể cả khi dòng cao 1,5 lần, khoảng cách sau đoạn là 2 lần, giãn ký tự 0,12 lần và giãn từ 0,16 lần cỡ chữ. [WCAG 2.2 · Dàn lại nội dung](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [WCAG 2.2 · Giãn chữ](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)

### Menu và chuyển động

- Dùng cùng nền, độ rộng theo nội dung, hàng biểu tượng, khoảng cách và trạng thái lấy tiêu điểm cho menu thao tác, menu chọn không gian và menu chọn giao diện. Cho tên dài xuống dòng trong menu. Nhóm thao tác có hệ quả lớn nằm thành nhóm riêng, dấu chọn nằm cùng một phía.
- Menu xuất hiện bằng chuyển động ngắn theo hướng mở và mờ dần. Giữ thao tác bàn phím và trả tiêu điểm về nút mở khi đóng. Với `prefers-reduced-motion`, menu, hộp thoại và bảng trượt xuất hiện ngay.

## 6. Kiểm thử

- Mẫu mới có test riêng cho hành vi (không test lớp CSS): `DataTable`, `CursorListView`, `FilterBar` (cả khổ điện thoại), `DialogForm`, `ConfirmDialog`, `UrlTabs`, `ActionMenu`.
- Luật dùng mẫu: `oxlint` (thẻ thô, nhập thẳng) và một test đọc mã nguồn (màu Tailwind thô).
- `npm test`, `npm run build`, `npm run lint` sạch; xem ảnh chụp ở 1440 sáng, 1440 tối, 390.
