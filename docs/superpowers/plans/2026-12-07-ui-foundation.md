# Nền giao diện Implementation Plan

**Goal:** Mọi trang FE ghép từ một bộ mẫu dùng chung trên shadcn/ui, được lint khoá lại.

**Architecture:** Thêm lớp `components/{page,data,form,feedback}` giữa `components/ui` và `features`. Chuyển từng nhóm trang sang mẫu, test hành vi hiện có giữ nguyên, rồi bật luật lint để không viết tay được nữa.

**Tech Stack:** React 19, Tailwind 4, shadcn (base-ui), React Router 7, React Hook Form, Vitest, oxlint 1.89. Không thêm thư viện.

**Spec:** `docs/superpowers/specs/2026-12-07-ui-foundation-design.md`

## Global Constraints

- Chữ trên giao diện là tiếng Việt; tên nút và thông báo hiện có giữ nguyên.
- Không đụng backend, `platform-common/pom.xml`, hay các file Đợt 12 đang dở trong cây làm việc; chỉ `git add frontend docs`.
- Không chạy `npx prettier`. File của dự án: nháy đơn, không chấm phẩy; file trong `components/ui`: nháy kép.
- `--control-height` 36px, cảm ứng 44px. Mốc điện thoại của bộ lọc 768px (`useIsMobile`), của bảng 640px (`sm`).

## Review Focus

1. Dòng bảng là liên kết nhưng có nút bên trong: bấm nút không được mở trang (Task 2).
2. Form dài trong hộp thoại: lỗi và nút Lưu phải thấy được mà không phải cuộn tìm (Task 2).
3. Bộ lọc trên điện thoại: đóng tấm trượt không được mất điều kiện đã chọn (Task 2).
4. Đường dẫn `?tab=` lạ hay của tab không có: về tab đầu, không trang trắng (Task 2).
5. Thêm đồ từ trang Đồ đạc mà chưa chọn nơi đặt: báo cạnh ô, không gửi (Task 4).

### Task 1: Token và component gốc
- [ ] `index.css`: `--control-height`, `--control-height-sm`. `ui/{button,input,native-select,input-group,textarea,tabs,dialog,alert-dialog,sheet,table,select}`: lấy chiều cao từ token, nền `bg-card`, "Đóng" thay "Close"; `DialogContent` có `size`.

### Task 2: Các mẫu, test trước
- [ ] Chuyển file của `components/common` về `form/`, `data/`, `page/`, `feedback/` (`git mv`, sửa đường nhập).
- [ ] `data/DataTable`: `Column<T> = { header, cell, align?, phone?: 'title' | 'aside' | 'line' | 'hidden' }`; test: tên cột, dòng, dòng tổng, bấm nút trong dòng không điều hướng.
- [ ] `data/CursorListView<T>({ list, empty, children })`: đang tải, lỗi có "Thử lại", trống, "Tải thêm".
- [ ] `data/FilterBar`, `data/FilterSelect`, `data/FilterCheck`; test: khổ rộng hiện mọi ô; khổ hẹp có nút "Bộ lọc, đang bật 2", mở ra có ô, "Bỏ lọc" gọi `onClear`.
- [ ] `form/FormDialog`, `form/DialogForm`, `form/ConfirmDialog`, `form/SelectField`, `form/TextareaField`, `form/ChoiceList`; test: 409 hiện "Tải bản mới" và khoá nút gửi; lỗi khác hiện nguyên `detail`.
- [ ] `page/PageHeader`, `page/RecordHeader`, `page/UrlTabs`, `page/Section`, `page/CollapsibleSection`; test `UrlTabs`: tab lạ về tab đầu, tab đầu không ghi lên URL.
- [ ] `common/ActionMenu`, `feedback/EmptyState`, `feedback/ListSkeleton`.

### Task 3: Khung trang
- [ ] `AppLayout`: ba nhóm, "Thiết lập" gập được (nhớ ở `localStorage` `hp.nav.settings`), tự mở khi đang ở trong. Test ở `app.test.tsx`.

### Task 4: Trang danh sách
- [ ] Địa điểm, Người, Đồ đạc, Chỗ trống, Việc cần làm, Hoạt động, Thùng rác; nút thêm ở Địa điểm và Đồ đạc, kèm test.

### Task 5: Trang bản ghi và các tab
- [ ] Địa điểm, Người, Đồ; tab Sở hữu, Người ở, Đồ đạc, Bên trong, Bảo trì, Lịch sử, Ảnh.

### Task 6: Hộp thoại
- [ ] 20 hộp thoại form và 9 hộp xác nhận sang `FormDialog`, `DialogForm`, `ConfirmDialog`.

### Task 7: Danh mục, Nhập Excel, Tổng quan, trang bắt đầu
- [ ] Bảng danh mục sang `DataTable`; bỏ màu `amber-*`; khối tổng quan dùng `Section`.

### Task 8: Khoá và kiểm
- [ ] `.oxlintrc.json`: cấm thẻ thô và nhập thẳng `ui` đã có mẫu; cấm nhập sâu vào feature khác, `features` nhập `app`. Test màu thô.
- [ ] README mục Cấu trúc và Giao diện: bảng "cần gì dùng mẫu nào".
- [ ] `npm test`, `npm run build`, `npm run lint`; ảnh chụp 1440 sáng, 1440 tối, 390.
