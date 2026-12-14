# Kế hoạch phát triển UI/UX Home Platform sau Đợt 15

Ngày 14/12/2026 · Đề xuất Đợt 16–19 · Mốc rà soát `main` tại `6245c04`

## Điểm xuất phát

Mai cần biết phòng nào có thể giao và việc nào cần điều phối. Lan cần kiểm từng món bằng điện thoại tại đúng phòng. Hùng và Tùng cần thấy việc mình nhận, hạn xử lý và kết quả cần bàn giao cho ca sau. Tình huống Bình ở phòng 201 và 305 là bộ dữ liệu xuyên suốt để nghiệm thu trước và sau thay đổi. [Luồng nghiệp vụ Đợt 13–15](../specs/2026-12-09-residency-operations-end-to-end-business-design.md) · [Các kịch bản nghiệm thu](../specs/2026-12-09-wave-13-15-uat-business-scenarios.md)

| Quan sát trên bản hiện tại | Cải tiến ưu tiên |
| --- | --- |
| **Việc cần làm** dẫn sang **Theo dõi xử lý**. Trên điện thoại, người dùng đi qua nhiều nút và bộ lọc trước khi thấy dòng việc đầu tiên. Trang chi tiết việc cũng đặt nhiều thao tác ngang cấp. | Một điểm vào cho việc hằng ngày, danh sách hiện sớm và một thao tác chính phù hợp từng trạng thái. |
| Form đối chiếu còn ô **ID việc đang mở**. Form đánh dấu cản bàn giao còn ô **ID điều kiện có sẵn**. | Chọn việc và điều kiện bằng tên, địa điểm, người phụ trách và hạn. Cho xem hồ sơ được chọn trước khi xác nhận. |
| Trong phiếu kiểm, một món ở danh sách dự kiến của 201 có thể đồng thời hiện **Chưa kiểm** và **Đã thấy tại Phòng 305**. | Hiển thị rõ phạm vi của trạng thái, chẳng hạn **Chưa kiểm tại 201** và **Đã thấy tại 305**. |
| Phòng 305 có thể hiện sức chứa còn trống và một điều kiện **Cần chuẩn bị** trên cùng trang. | Đưa khả năng bàn giao, lý do đang vướng và hành động xử lý lên cùng vị trí dễ thấy. |

## Đợt 16 · Việc hôm nay

**Đầu ra.** Từ thanh bên **Việc cần làm**, mở thẳng danh sách việc đang theo dõi. Mặc định hiện **Cần chú ý**, ưu tiên việc cản bàn giao, quá hạn, đến hạn hôm nay và chờ tiếp nhận. Mỗi việc xuất hiện một lần và có chữ giải thích lý do ưu tiên. Người chưa được phân công hiện rõ là **Chưa có người phụ trách**. Người dùng đổi sang **Tất cả việc**, **Đã kết thúc** hoặc mở **Nhắc theo hồ sơ** từ cùng trang. Các đường dẫn từ Tổng quan và liên kết cũ tiếp tục dẫn tới đúng bộ lọc hoặc hồ sơ.

**Màn hình.** Mỗi dòng cho thấy tên việc, phòng hoặc hồ sơ, người phụ trách, hạn và trạng thái. Trên điện thoại, bộ lọc người, phòng và trạng thái nằm trong tấm **Bộ lọc** có số điều kiện đang bật. Khi quay lại từ chi tiết, danh sách giữ bộ lọc và vị trí đọc. Chi tiết dùng một nút chính theo trạng thái và quyền nghiệp vụ, chẳng hạn **Bắt đầu xử lý**, **Tiếp nhận** hoặc **Xác nhận kết quả**. Các thao tác ít dùng nằm trong **Thao tác khác**. Việc nhận hoặc trả chỗ có nút đi tới biên bản tương ứng. Trường chọn việc và điều kiện chuẩn bị dùng tên, mã, phòng và trạng thái để phân biệt bản ghi gần giống.

**Nghiệm thu.** Mai mở **Việc cần làm** và thấy ngay việc khóa phòng 305 đang cản bàn giao, cùng người xử lý và hạn. Nếu việc khóa vừa cản bàn giao vừa quá hạn, danh sách chỉ có một dòng với cả hai nhãn. Tùng mở việc đang chờ tiếp nhận và thấy **Tiếp nhận** là thao tác chính. Lan xác nhận bỏ bộ lọc người và thấy danh sách đầy đủ trở lại. Ở khung 390 × 844, dòng đầu tiên hiện trong màn hình đầu khi có dữ liệu.

## Đợt 17 · Kiểm kê tại hiện trường

**Đầu ra.** Màn hình tiếp tục tại phòng đang kiểm, với tên phòng, mã phòng, tiến độ và thao tác tiếp theo luôn dễ thấy. Luồng chính là **Xác nhận phòng → Quét hoặc tìm món → Ghi số lượng và tình trạng → Lưu và kiểm tiếp**. Đổi phòng đưa Lan về bước xác nhận phòng mới. Sau khi lưu, Lan thấy tên món, nơi thực thấy và thời điểm vừa ghi ngay trên màn hình kiểm.

**Màn hình.** Trên điện thoại, dùng nút **Quét món** và **Nhập mã** cùng vị trí. Màn hình ghi nhanh có nút lưu gần cuối màn hình, trường số lượng dùng bàn phím số, tình trạng chọn bằng chữ và ghi chú chỉ hiện khi cần căn cứ. Quét một tem đã có kết quả tại phòng mở lần ghi gần nhất để đối chiếu hoặc đếm lại. Món thấy ở phòng khác hiện song song vị trí dự kiến và vị trí thực tế. Khi tem hỏng, camera bị từ chối hoặc không nhận ra tem, thao tác kế tiếp là nhập mã, tìm theo tên hoặc ghi **Chưa xác minh**. Khi gửi gặp lỗi, form còn nguyên dữ liệu và hiện **Thử lưu lại** tại chỗ. Máy chủ phản hồi thành công thì màn hình mới đánh dấu đã ghi nhận. Quyền truy cập camera do trình duyệt cấp trên ngữ cảnh bảo mật. [MDN · Quyền và ngữ cảnh truy cập camera](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

**Nghiệm thu.** Lan quét tem phòng 201 khi đang chọn 305 và được yêu cầu kiểm tra lại phòng. Quét đèn hai lần tại 305 chỉ mở một kết quả hiện hành. Phiếu hiện **Dự kiến tại 201 · Thấy tại 305** để Mai đối chiếu. Một lần từ chối camera và một lần lỗi khi lưu đều có đường đi tiếp ngay tại màn hình. Chạy trên Safari iPhone và Chrome Android với tem in, tem mờ và quyền camera bị từ chối.

## Đợt 18 · Sẵn sàng bàn giao phòng

**Đầu ra.** Trên trang địa điểm, Chỗ trống và lượt ở, dùng hai thông tin có nhãn riêng **Còn chỗ trong khoảng đã chọn** và **Sẵn sàng bàn giao**. Khối bàn giao cho biết lượt sắp đến, điều kiện còn cản, người xử lý, hạn và liên kết tới việc hoặc biên bản. Khi chưa có lượt tiếp theo, phần chuẩn bị vẫn nêu điều kiện cần xử lý và người phụ trách.

**Màn hình.** Trước thao tác **Nhận chỗ**, hiển thị trạng thái bàn giao hiện hành và lý do cụ thể khi còn điều kiện cản. Từ phòng hoặc lượt, Mai mở đúng việc để kiểm tra kết quả. Nếu cùng vấn đề đã có việc mở, giao diện ưu tiên **Bổ sung vào việc đang có** và hiển thị căn cứ từ biên bản hoặc kiểm kê để đối chiếu trước khi liên kết. Khoảng ngày đã chọn tiếp tục được điền vào form Xếp chỗ.

**Nghiệm thu.** Khi phòng 305 còn suất và vướng khóa, giao diện hiện **Còn chỗ · Cần chuẩn bị**. Khi có hai điều kiện cản, xác nhận xong khóa vẫn hiện điều kiện thứ hai và người xử lý. Khi các điều kiện cản đều được xác nhận, phòng hiển thị **Sẵn sàng bàn giao**. Lan vẫn thấy việc thu hồi ấm nếu Mai đã xác định việc đó không cản giao phòng.

## Đợt 19 · Bàn giao ca

**Đầu ra.** Màn hình giao ca theo ngày và địa điểm cho Mai và người nhận ca. Mỗi dòng hiển thị người phụ trách hiện tại, tình trạng, bằng chứng gần nhất, hạn và bước tiếp theo. Các nhóm cần đọc trong ca gồm việc cản bàn giao, việc chờ tiếp nhận và quan sát còn chờ đối chiếu.

**Màn hình.** Mở hồ sơ từ một dòng rồi quay lại đúng ca và bộ lọc đang xem. Nếu tiếp nhận xảy ra sau hạn, người mới thấy ngay nhãn **Quá hạn** và lịch sử đổi người. Chốt thứ tự mặc định sau khi Mai và một người nhận ca dùng thử Đợt 16–18. Các quyền riêng theo tài khoản hoặc gửi thông báo ra ngoài cần được xem xét cùng hạng mục đăng nhập và thành viên trong lộ trình. [Lộ trình hiện tại](../specs/2026-11-20-roadmap-design.md)

**Nghiệm thu.** Hùng tiếp nhận việc thu hồi ấm từ Lan. Mai xem được người đã chuyển giao, thời điểm tiếp nhận, hạn ngày 22 và ghi chú gần nhất trên cùng một việc. Hùng mở đúng phiếu kiểm mà Lan đã bổ sung và quay lại danh sách của ca.

## Chuẩn giao diện và cách đo

- Dùng mẫu bộ lọc, hộp thoại cuộn nội dung, nhãn trạng thái và vùng nội dung trống đã có. Khi thiết kế màn hình, dành màu cảnh báo cho việc cần chú ý và luôn đi kèm chữ. Mục tiêu vùng chạm của nút chính trên điện thoại là 44 CSS px theo nền giao diện hiện tại. Kiểm tra điều khiển nhỏ theo tiêu chí kích thước và khoảng cách của WCAG 2.2. [Nền giao diện Home Platform](../specs/2026-12-07-ui-foundation-design.md) · [WCAG 2.2 · Kích thước vùng bấm](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- Kiểm tra 390 × 844 và 1440 × 900, sáng và tối. Thử bàn phím cho bộ lọc, ô chọn và hộp thoại. Kết quả lưu, lỗi và tiến độ phải được công nghệ hỗ trợ nhận biết mà người dùng vẫn ở chỗ đang thao tác. [WCAG 2.2 · Thông báo trạng thái](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- Đo trên bộ dữ liệu phòng 201/305. Ghi số thao tác và thời gian từ thanh bên tới đúng việc, từ quét tới xác nhận một món, và từ Chỗ trống tới lý do cản bàn giao. Đo bản hiện tại trước khi làm Đợt 16. Mục tiêu đề xuất là từ **Việc cần làm** mở việc cản bàn giao trong tối đa hai lần bấm và liên kết việc bằng giao diện chọn hồ sơ thay cho nhập ID. Kiểm tra cả khả năng hoàn thành khi bị từ chối camera, mất kết nối lúc lưu hoặc gửi trùng.
- Làm Đợt 16 theo thứ tự **điểm vào và danh sách → chi tiết theo trạng thái → ô chọn hồ sơ → kiểm thử**. Đợt 17 dùng lại các mẫu chọn hồ sơ đó. Đợt 18 dùng dữ liệu ưu tiên và bằng chứng của hai đợt trước. Đợt 19 chốt phạm vi sau khi quan sát một lần giao ca thử.
