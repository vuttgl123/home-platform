# Rà soát Home Platform sau Đợt 19 và kế hoạch Đợt 20–24

14/12/2026 · Mốc rà soát `main` tại `cbc9e8e` · Đợt 20–24 triển khai trên nhánh `codex/waves-20-24`

**Ưu tiên Đợt 20** là giữ kết quả kiểm kê xuyên suốt từ lúc Lan nhập tại phòng đến lúc Mai đối chiếu hoặc chốt đợt. Sau đó thống nhất cách tìm việc từ Tổng quan và Việc cần làm, lưu lịch sử giao ca, rồi mở rộng điều phối phòng và hồ sơ bằng chứng.

## Căn cứ rà soát

- Bản Đợt 19 đã có danh sách **Việc hôm nay** ưu tiên theo tình trạng, kiểm kê theo phòng, khối **Chuẩn bị chỗ**, và **Giao ca** theo ngày và địa điểm. Bộ lọc và liên kết trực tiếp tới quan sát đã dùng được trong các luồng đã kiểm tra. [Kế hoạch và chuẩn nghiệm thu Đợt 16–19](./2026-12-14-operations-ux-roadmap.md)
- Rà mã nguồn và ảnh thử nghiệm của bản đã merge ở 390 × 844 và 1440 × 900, chế độ sáng và tối. Chạy lại 25 bài kiểm thử tập trung vào giao ca, kiểm kê, chuẩn bị chỗ, chỗ trống, chuông nhắc và mã QR. Cả 25 bài đều đạt. Ảnh và kiểm thử tự động là bằng chứng kỹ thuật. Nghiệm thu iPhone, Android và một ca với người vận hành vẫn còn mở.
- Dùng lại tình huống Bình ở phòng 201 và 305, Mai điều phối, Lan kiểm kê, Hùng nhận ca và Tùng xử lý. Giữ riêng ba câu hỏi nghiệp vụ trong mọi màn hình và số đếm · **Phòng còn chỗ không? Phòng đã sẵn sàng giao chưa? Việc/chênh lệch nào còn mở?** [Luồng nghiệp vụ và tiêu chí cũ](../specs/2026-12-09-residency-operations-end-to-end-business-design.md) · [UAT-01 đến UAT-27](../specs/2026-12-09-wave-13-15-uat-business-scenarios.md)

## Phát hiện trên bản hiện tại

| Ưu tiên | Hiện trạng và hệ quả | Bằng chứng |
| --- | --- | --- |
| **P0 · Chốt đợt kiểm kê** | Mai có thể xác nhận đợt đã nộp dù còn quan sát thiếu quyết định. Hàng chờ giao ca chỉ lấy đợt đang mở hoặc đã nộp. Sau khi chốt, đợt chỉ cho đính chính quyết định có sẵn. Quan sát chưa đối chiếu vì vậy rời khỏi hàng chờ và thiếu đường tiếp tục ngay trong phiếu. | [Xác nhận đợt](../../../registry-service/src/main/java/com/home_platform/registry/inventory/InventoryService.java#L319) · [Quy tắc đính chính](../../../registry-service/src/main/java/com/home_platform/registry/inventory/InventoryService.java#L209) · [Hàng chờ đối chiếu](../../../registry-service/src/main/java/com/home_platform/registry/inventory/ObservationRepository.java#L43) |
| **P0 · Khôi phục khi kiểm kê** | **Thử lưu lại** giữ nội dung trong hộp thoại đang mở và dùng lại mã lần gửi. Nội dung đang nhập và mã lần gửi sống trong phiên của hộp thoại. Khi đóng hộp thoại hoặc tải lại trang, Lan có thể phải nhập lại và tự kiểm tra lần gửi trước đã thành công hay chưa. | [Biểu mẫu và lần gửi](../../../frontend/src/features/inventory/InventoryDetail.tsx#L175) · [Đóng hộp thoại](../../../frontend/src/features/inventory/InventoryDetail.tsx#L316) |
| **P1 · Cùng một việc qua nhiều điểm vào** | Thanh bên mở **Việc hôm nay**. Chuông và các thẻ nhắc ở Tổng quan vẫn mở **Nhắc theo hồ sơ**. Bộ lọc một người lấy cả việc đang phụ trách, điều phối và được đề nghị tiếp nhận. Mai và Hùng phải đọc lại vai trò từng dòng để biết hàng việc nào cần xử lý. | [Thanh bên](../../../frontend/src/app/layout/destinations.ts#L21) · [Tổng quan](../../../frontend/src/features/overview/components/OverviewPage.tsx#L103) · [Chuông](../../../frontend/src/features/todos/components/TodoBell.tsx#L30) · [Lọc người tham gia](../../../registry-service/src/main/java/com/home_platform/registry/work/WorkService.java#L97) |
| **P1 · Giao ca theo ngày** | Trang hiển thị việc còn mở tại lúc xem. Việc cản giao hoặc đang chờ tiếp nhận vẫn hiện khi đổi ngày. Việc đã đóng sẽ rời danh sách. Chọn lại ngày hôm qua vẫn lấy tình trạng hiện hành, nên người xem khó đối chiếu với lúc Hùng nhận ca. Trên điện thoại, nút **Bộ lọc 1** cũng giấu tên khu vực đang được xem. | [Ngày và bộ lọc](../../../frontend/src/features/operations/ShiftPage.tsx#L38) · [Phạm vi danh sách việc](../../../registry-service/src/main/java/com/home_platform/registry/work/WorkService.java#L128) |
| **P1 · Điều hướng bàn phím** | `AppLayout.tsx:40` · Có vùng nội dung chính. Thêm liên kết bỏ qua thanh bên và thanh đầu trang. `operation-navigation.ts:23` · Nút quay lại đã cuộn tới dòng. Cần trả cả tiêu điểm bàn phím về dòng hoặc tiêu đề phù hợp. `WorkFields.tsx:25` · Gắn nhãn theo vai trò cho từng ô chọn người để phân biệt khi cùng hộp thoại mở nhiều ô **Tìm người**. | [Khung ứng dụng](../../../frontend/src/app/layout/AppLayout.tsx#L38) · [Quay lại dòng](../../../frontend/src/lib/operation-navigation.ts#L18) · [Ô chọn người](../../../frontend/src/features/work/WorkFields.tsx#L20) · [Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md) |
| **P2 · Điều phối phòng theo ngày** | **Chỗ trống** trả lời sức chứa trong một khoảng ngày. **Chuẩn bị chỗ** có điều kiện mở và lượt kế tiếp của từng phòng. Để điều phối nhiều lượt nhận, trả và chuyển phòng trong tuần, Mai vẫn phải mở từng phòng hoặc lượt. | [Bộ lọc Chỗ trống](../../../frontend/src/features/vacancies/pages/VacanciesPage.tsx#L38) · [Lượt kế tiếp của phòng](../../../frontend/src/features/stays/components/PrepPanel.tsx#L34) · [Các điểm vào hiện có](../../../frontend/src/app/router.tsx#L80) |
| **P2 · Bằng chứng theo lần ghi nhận** | Việc đã mở được phiếu hoặc kết quả đối chiếu liên quan. Ảnh hiện gắn ở cấp địa điểm, người hoặc đồ đạc. Kho ảnh cấp hồ sơ chưa thể hiện ảnh nào là căn cứ của lần kiểm kê hay lần bàn giao cụ thể. | [Liên kết phiếu kiểm kê](../../../frontend/src/features/operations/ShiftPage.tsx#L118) · [Phạm vi gắn ảnh](../../../media-service/src/main/java/com/home_platform/media/attachment/OwnerType.java#L4) |

## Đợt 20 · Kiểm kê đáng tin cậy và nghiệm thu tại hiện trường

**Đầu ra** · Lan có thể quay lại đúng phòng và khôi phục quan sát đang nhập trên cùng thiết bị. Mai biết những gì còn phải đối chiếu trước khi xác nhận đợt. Hai việc này đi trước việc mở rộng màn hình.

1. Trên phiếu kiểm, đưa **Phòng đã kiểm**, **Quan sát chờ đối chiếu** và **Kết quả đã xác nhận** vào phần tóm tắt. Bấm số đếm để mở đúng danh sách. Hộp thoại trước thao tác **Xác nhận đợt kiểm** hiện phòng hoặc quan sát đang dở, người xử lý và đường dẫn tiếp tục. Mặc định giữ đợt ở **Chờ đối chiếu** khi còn điểm cần làm. Mai vẫn có thể xác nhận riêng kết quả đã đủ căn cứ, như điều kiện khóa cản giao phòng. Nếu nghiệp vụ cần kết thúc một đợt kiểm một phần, phần còn lại phải có trạng thái, người chịu trách nhiệm và chỗ tiếp tục rõ ràng.
2. Với quan sát đang nhập, dùng các trạng thái **Bản nháp**, **Đang gửi**, **Đã ghi nhận** và **Cần kiểm tra lại**. Giữ bản nháp theo không gian, đợt và phòng, có lựa chọn khôi phục hoặc bỏ bản nháp. Sau khi rớt mạng, ứng dụng đối chiếu lần gửi trước khi báo thành công. Nếu quan sát hoặc phòng đã thay đổi, giữ nội dung Lan nhập để Lan đối chiếu và xác nhận lại có chủ đích.
3. Trên màn hình bàn giao và kiểm kê, cho thấy tên địa điểm đang lọc ngay cạnh tiêu đề hoặc bộ lọc. Ghi rõ ngày ở Giao ca là mốc lọc của danh sách hiện hành. Cải thiện đường đi chỉ dùng bàn phím, nhãn ô chọn theo vai trò, tiêu điểm khi quay lại, nút chính khi bàn phím điện thoại mở, và thông báo lưu đọc được bằng công nghệ hỗ trợ. Dùng lại thanh lọc, hộp thoại và nhãn của nền giao diện hiện có. [Nền giao diện](../specs/2026-12-07-ui-foundation-design.md) · [W3C · Bỏ qua khối lặp](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) · [W3C · Tiêu điểm không bị che](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) · [W3C · Thông báo trạng thái](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
4. Nghiệm thu bằng Safari trên iPhone và Chrome trên Android với tem in của phòng 201/305. Kiểm tra tem mờ, từ chối camera, đổi phòng, tắt màn hình, tải lại trang và mất kết nối sau khi bấm lưu. Có một lượt Mai quan sát Lan kiểm kê và Hùng mở bằng chứng từ Giao ca. Dùng môi trường thử có HTTPS để kiểm tra camera và quyền truy cập. [MDN · Điều kiện truy cập camera](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

**Điều kiện hoàn tất** · Mỗi quan sát đang dở có đường quay lại. Mỗi lần gửi lại cùng nội dung tạo tối đa một quan sát. Mọi quan sát chờ Mai đối chiếu vẫn có người phụ trách và điểm mở tiếp. Các ca UAT-28 đến UAT-31 đạt trên bộ dữ liệu thử.

## Đợt 21 · Thống nhất Việc cần làm và Tổng quan vận hành

**Đầu ra** · Mai biết việc gì cần điều phối, Hùng biết việc nào mình đang giữ và việc nào đang chờ mình nhận. Mỗi số đếm mở đúng tập việc tương ứng.

- **Việc hôm nay** là điểm vào xử lý. Thêm các chế độ **Đang phụ trách**, **Chờ người này tiếp nhận** và **Đang điều phối**, trên cùng bộ lọc người đang có. Mai có chế độ **Chưa phân công**. Bộ lọc ghi rõ tên người và phạm vi địa điểm, nên dùng lại được trong Giao ca hoặc liên kết mở trực tiếp.
- Từ **Tổng quan**, đưa những thẻ cần hành động như việc cản bàn giao, quá hạn và chờ tiếp nhận vào đúng danh sách. Gắn nhãn và phạm vi rõ cho **Nhắc theo hồ sơ** trong chuông và liên kết cũ. Khi nhắc theo hồ sơ đã sinh một việc, hai điểm vào mở cùng việc đang xử lý. Mỗi danh sách đếm theo quy tắc đã công bố và phân biệt số **việc**, **phòng** và **quan sát**.
- Trên mobile, dùng một hàng lọc ngắn có tên địa điểm và lựa chọn đã bật. Nút tiếp nhận hiện người đang giữ việc, người được đề nghị và hạn trước khi xác nhận. Trường hợp nhận sau hạn tiếp tục hiện **Quá hạn** và lưu chuyển giao trong lịch sử.

**Điều kiện hoàn tất** · Trên cùng ngày và địa điểm, số ở mỗi thẻ khớp với danh sách được mở. Trước khi Hùng nhận việc, Lan vẫn là người phụ trách hoặc người giữ tạm được hiển thị rõ. Sau khi nhận, hạn và bằng chứng vẫn truy được trên cùng hồ sơ. UAT-32 và UAT-33 đạt.

## Đợt 22 · Phiếu giao ca và lịch sử ca đã chốt

**Đầu ra** · Có thể quay lại ca trước và thấy đúng nội dung đã bàn giao tại thời điểm chốt.

- Tách hai điểm vào **Theo dõi hiện tại** và **Ca đã chốt**. Từ danh sách theo ngày và khu vực, Mai xem trước phiếu gồm việc cản bàn giao, việc chờ tiếp nhận, quan sát chờ đối chiếu và ghi chú. Mỗi dòng giữ người đang phụ trách, hạn, bước tiếp theo và liên kết bằng chứng. Phiếu lưu thời điểm chốt và người bàn giao/người nhận được ghi trên phiếu.
- Khi hồ sơ đổi sau lúc xem trước, chỉ ra dòng đổi và cho Mai tải lại phần cần đối chiếu với ghi chú đang nhập. Lần chốt được xác nhận tạo đúng một phiếu. Bổ sung sau chốt hiển thị như một dòng có thời điểm và lý do. Liên kết đi từ phiếu đến hồ sơ hiện hành phải có đường quay lại đúng phiếu đã chốt.
- Từ ca cũ, xem các mục đã giải quyết hoặc còn chờ ở ca mới. Bản chốt giúp Mai đối chiếu việc chuyển ca với kết quả sau ca. Việc chuyển tiếp giữ cùng hồ sơ.

**Điều kiện hoàn tất** · Hôm sau đóng việc thu hồi ấm hoặc sửa quyết định đối chiếu, ca hôm trước vẫn hiện nội dung đã chốt. Người xem mở được cả căn cứ tại ca và hồ sơ hiện hành. UAT-34 và UAT-35 đạt.

## Đợt 23 · Lịch nhận, trả và chuyển phòng

**Đầu ra** · Mai xem lịch nhiều phòng trong 7 ngày để xử lý hôm nay và phát hiện sớm xung đột tuần tới. Phạm vi giữ ở một tòa hoặc nhóm địa điểm mỗi lần xem.

- Máy tính có danh sách theo ngày, nhóm theo khu vực hoặc phòng. Điện thoại có danh sách dọc **Hôm nay**, **Ngày mai**, **Các ngày tiếp theo**. Lọc theo nhóm **Nhận**, **Trả**, **Chuyển** và các phòng cần chuẩn bị. Bộ lọc ngày và địa điểm dùng cùng cách đặt tên với **Chỗ trống** và **Giao ca**.
- Mỗi dòng cho thấy ngày dự kiến, trạng thái lượt, số chỗ trong khoảng liên quan và điều kiện cản nếu có. Chuyển phòng hiển thị hai mốc có liên kết nhau. Lượt đã báo dọn giữ mốc thực tế và mốc xác nhận riêng. Các thao tác **Mở lượt**, **Dời lịch**, **Mở việc chuẩn bị** đi vào màn hình nghiệp vụ đang có.
- Dùng nhãn chữ cho các trạng thái và hỗ trợ mở lịch, đổi ngày bằng nút hoặc bàn phím. Trên màn hình nhỏ, ưu tiên mốc, phòng và việc tiếp theo.

**Điều kiện hoàn tất** · Từ lịch, Mai thấy phòng 305 còn suất và có điều kiện khóa đang cản bàn giao, mở đúng việc rồi quay lại cùng tuần. Sau khi xử lý một trong hai điều kiện, lịch vẫn hiển thị điều kiện còn lại và bước tiếp theo. UAT-36 đạt.

## Đợt 24 · Bằng chứng và biên bản dễ đối chiếu

**Đầu ra** · Từ một việc chênh lệch, Mai có thể xem bản ghi nhận ban đầu, bằng chứng mới và người xác nhận trong cùng luồng. Phạm vi đầu tiên là một quan sát kiểm kê hoặc một dòng biên bản cần truy vết.

- Hiển thị ảnh hoặc ghi chú có ngày, người ghi, nơi dự kiến và nơi thực thấy. Gắn bằng chứng với đúng lần quan sát hoặc dòng biên bản. Khi bổ sung hay đính chính, giữ bản gốc và thời điểm bổ sung để người xem đối chiếu.
- Cho xem trước một bản in biên bản nhận/trả hoặc phiếu bàn giao, với phạm vi đã chọn, dấu thời gian, mã hồ sơ và liên kết tới việc đang mở. Chốt trường cần hiện trên bản in, người được xem, thời gian lưu và cách che dữ liệu nhạy cảm trước khi thử bằng hồ sơ thật.
- Sau đợt dùng thử, ưu tiên mẫu hồ sơ mà Mai thực sự cần chia sẻ hoặc lưu. Tận dụng liên kết tới việc và phiếu đã có để một sự cố tiếp tục được theo dõi từ một đầu mối.

**Điều kiện hoàn tất** · Có thể đi từ biên bản phòng 201 đến kết quả thấy ấm ở 305, lần bổ sung bằng chứng và việc thu hồi tương ứng. Bản in và màn hình cùng chỉ đúng phiên bản đã chọn. UAT-37 đạt.

## Kịch bản nghiệm thu đề xuất

| Ca | Điều kiện ban đầu và người thực hiện | Các bước chính | Kết quả mong đợi |
| --- | --- | --- | --- |
| **UAT-28 · Tiếp tục sau lỗi lưu** | Lan kiểm 305, quan sát đèn thuộc 201, lần gửi bị gián đoạn. Kế thừa UAT-15, UAT-16. | Bấm lưu, tải lại trang, khôi phục bản nháp rồi thử gửi lại. Chạy cả hai nhánh yêu cầu trước đã tới và chưa tới máy chủ. | Đúng đợt, đúng phòng và đủ nội dung đã nhập. Một quan sát hiện hành cho lần ghi, với trạng thái lưu và vị trí thực tế chính xác. |
| **UAT-29 · Đợt đã nộp còn dở** | Mai nhận đợt có quan sát đèn chờ đối chiếu và điều kiện khóa đã đủ căn cứ. Kế thừa UAT-23, UAT-24. | Mở xác nhận đợt, xem phần còn lại, đối chiếu riêng kết quả khóa, sau đó quay lại Giao ca. | Kết quả khóa được đối chiếu riêng. Quan sát đèn còn người phụ trách và mở tiếp được. Trạng thái phòng phản ánh các điều kiện cản thực sự còn mở. |
| **UAT-30 · Đọc và thao tác bằng bàn phím** | Hùng mở Giao ca phòng 305 bằng bàn phím. Danh sách có cả việc và quan sát. | Bỏ qua điều hướng, mở bộ lọc, mở một quan sát và quay lại ca. Thử lại với trình đọc màn hình và chữ lớn hơn. | Đọc được tên vùng và ô lọc. Tiêu điểm trở về mục vừa mở hoặc tiêu đề nhóm. Thông báo lưu và lỗi được đọc, nút chính luôn tới được. |
| **UAT-31 · Tem và camera thật** | Lan có hai tem phòng và một tem món để thử trên Safari iPhone và Chrome Android. | Quét tem phòng khác và thử tem mờ. Từ chối camera rồi nhập mã. Kiểm tra lần nữa khi chuyển vào 305. | Cảnh báo sai phòng chỉ rõ địa điểm. Nhập mã, xác minh phòng và ghi quan sát tiếp được. Hồ sơ xác nhận đúng phòng thực thấy. |
| **UAT-32 · Ba điểm vào cùng một việc** | Mai có một việc khóa và một nhắc theo hồ sơ liên quan. | Mở lần lượt từ Tổng quan, hàng việc và nhắc theo hồ sơ. Đối chiếu số trên thẻ với danh sách đã khóa phạm vi. | Cùng việc, cùng hạn và đúng số đếm theo phạm vi. Mai nhận biết được mục nào cần hành động ngay. |
| **UAT-33 · Chuyển đúng vai trò** | Lan đang giữ việc thu hồi ấm, đề nghị Hùng tiếp nhận sau hạn. Kế thừa UAT-12, UAT-25. | Xem danh sách theo Lan và Hùng, tiếp nhận, rồi mở lịch sử. | Trước khi nhận, vai trò của mỗi người rõ ràng. Sau khi nhận, lịch sử giữ thời điểm chuyển, hạn cũ và nhãn quá hạn. |
| **UAT-34 · Mở lại ca hôm qua** | Mai chốt phiếu giao ca 305 còn việc thu hồi ấm. | Hôm sau đóng việc. Mở phiếu ca cũ và mở hồ sơ việc từ phiếu. | Phiếu cũ vẫn hiển thị tình trạng tại mốc chốt. Hồ sơ hiện hành có kết quả mới và đường quay lại phiếu. |
| **UAT-35 · Có thay đổi khi chốt ca** | Mai đã xem trước phiếu, Hùng cập nhật một việc trước lúc chốt. | Mai thử chốt, xem dòng thay đổi và xác nhận lại. Gửi lại cùng lần chốt. | Thấy điểm đã đổi và giữ ghi chú đang nhập. Lần xác nhận cuối tạo một phiếu với nội dung Mai đã xem. |
| **UAT-36 · Lịch chuyển và phòng chưa sẵn sàng** | Bình có lượt chuyển từ 201 sang 305. Phòng 305 còn chỗ và có hai điều kiện cản là khóa và quạt. Kế thừa UAT-03, UAT-24. | Mai mở lịch 7 ngày, xem lượt, xử lý khóa rồi quay lại cùng ngày và khu vực. | Hai mốc chuyển truy được. Sau khi xử lý khóa, dòng phòng 305 vẫn hiện điều kiện quạt và liên kết tiếp theo. |
| **UAT-37 · Truy vết bằng chứng** | Có biên bản 201, quan sát ấm ở 305 và một việc thu hồi. Kế thừa UAT-21, UAT-26, UAT-27. | Lan bổ sung ảnh có căn cứ, Mai đối chiếu và xem bản in. Mở lại bản gốc và lần bổ sung. | Bằng chứng nằm ở đúng lần ghi, có thời điểm và người thực hiện. Màn hình và bản in chỉ đúng hồ sơ và phiên bản. |

## Chỉ số, thứ tự và điểm cần chốt

- **Đo trước và sau với cùng dữ liệu và thiết bị** · số bước mở việc cản giao, thời gian từ xác nhận phòng đến lưu một món, số lần phải nhập lại và thời gian tìm ra việc cần bàn giao cho ca mới. Lần kiểm tra Đợt 19 mở được việc thay khóa sau hai lần bấm, tính từ lúc chọn **Việc cần làm** ở thanh bên. Mục tiêu đề xuất là giữ mốc đó, khôi phục được bản nháp ở cả hai nhánh của UAT-28, và khớp số đếm với danh sách trong UAT-32. Chốt mục tiêu về thời gian sau khi có lần đo trên điện thoại thật.
- **Thứ tự thực hiện** · Đợt 20 xử lý P0 và tạo căn cứ từ ca thử. Đợt 21 thống nhất nguồn việc và số đếm cho Đợt 22. Đợt 23 dùng các trạng thái phòng đã ổn định để đưa lên lịch. Đợt 24 ưu tiên loại bằng chứng hoặc bản in mà ca thử cho thấy cần dùng. Các đợt có thể nghiệm thu độc lập theo các ca nêu trên.
- **Tài khoản và phân quyền** · Lộ trình hiện hành giữ quyết định đưa đăng nhập, thành viên và vai trò vào hạng mục duyệt riêng. Đợt 21 dùng bộ lọc người tham gia do người vận hành chọn. Đợt 22 ghi vai trò nghiệp vụ trên phiếu ca. Việc tự xác định **Việc của tôi**, xác nhận danh tính người nhận theo tài khoản, gửi thông báo cá nhân ra ngoài và dùng hồ sơ thật với nhiều nhóm quyền phụ thuộc vào hạng mục đó. [Quyết định trong lộ trình](../specs/2026-11-20-roadmap-design.md#chờ-bạn-bảo-đăng-nhập-thành-viên-phân-quyền)
