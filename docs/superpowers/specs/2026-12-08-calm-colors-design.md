# Màu dịu và hợp nhau hơn

Ngày: 2026-12-08 · Trạng thái: **đã xây**

Ký hiệu: **(bạn)** là điều bạn đã nói; **(tôi chọn)** là quyết định của tôi, bạn có thể bác.

Thay mục 3.2 (bảng màu) của `2026-11-20-ui-refresh-design.md`. Phần còn lại của spec đó và lớp giao diện chung (`2026-12-07-ui-foundation-design.md`) giữ nguyên.

## 1. Vì sao

"Màu sắc hơi khó nhìn, cần hài hoà hơn" **(bạn)**. Xem lại ảnh chụp thì có năm nguyên nhân:

| Thấy gì | Nguyên nhân |
|---|---|
| Liếc giữa thanh bên và trang thì chói | Ở chế độ sáng, thanh bên gần đen (độ sáng 0,23) nằm sát trang gần trắng (0,97) |
| Biểu đồ và nhãn "cãi nhau" | Độ đậm của màu ngữ nghĩa trải từ 0,12 tới 0,18, trong khi màu chính chỉ 0,08: đỏ, xanh dương, tím lấn át |
| Bảng nào cũng có một cột xanh lá | Trạng thái bình thường ("Đang dùng", "Đang ở") cũng có nền màu như trạng thái cần chú ý |
| Chế độ tối gắt | Nền gần đen, chữ gần trắng; chữ trục biểu đồ thì ngược lại, quá mờ; ô lọc có vệt nền lệch |
| Đỏ và xanh lá khó phân biệt với người mù màu đỏ lục | Hai màu có cùng độ sáng |

## 2. Luật (tôi chọn)

1. **Một gốc màu.** Nền, chữ, viền, thanh bên đều pha chút xanh cổ vịt, màu chính của ứng dụng. Không đổi màu chính.
2. **Thanh bên theo chế độ sáng tối**, lệch nền trang một bậc, không còn luôn tối.
3. **Màu ngữ nghĩa có độ đậm gần bằng nhau** (0,11 tới 0,145), để không màu nào lấn át.
4. **Nền màu chỉ dành cho điều cần chú ý** (`warning`, `danger`). Nhãn còn lại nằm trên nền trung tính và mang màu ở cái chấm. Ô số "món hỏng" chỉ đỏ khi có món hỏng; avatar không dùng vàng, đỏ.
5. **Xanh lá sáng hơn đỏ** ít nhất 0,1, để phân biệt được khi không thấy sắc.
6. **Chế độ tối là xám đậm**, chữ không trắng hẳn.
7. Chữ đạt tương phản 4,5:1, phần tô của biểu đồ đạt 3:1, ở cả hai chế độ.

Số chính xác nằm ở `frontend/src/index.css`. `frontend/src/test/colours.test.ts` đọc file đó và tính luật 2, 3, 5, 7; `ToneBadge.test.tsx` giữ luật 4.

| Nghĩa | Sáng | Tối |
|---|---|---|
| Màu chính (xanh cổ vịt) | `#186973` | `#6bbac0` |
| success | `#45a47a` | `#56b489` |
| warning | `#c4872f` | `#dbac59` |
| danger | `#b0423b` | `#bf544b` |
| info | `#4273b0` | `#5d8ece` |
| violet | `#8760a8` | `#a67ec8` |

## 3. Không làm

- Không đổi font, khoảng cách, bố cục.
- Không đổi trạng thái nào mang nghĩa nào (`*_TONE`).
- Trang in giữ đen trắng.
