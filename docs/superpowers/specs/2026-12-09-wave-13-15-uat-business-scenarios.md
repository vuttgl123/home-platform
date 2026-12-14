# Kịch bản UAT nghiệp vụ Đợt 13–15 · Tình huống của Bình

Bộ kịch bản chuyển lần lượt 27 tiêu chí của checklist chung thành các lượt thực hiện và đối chiếu kết quả. [Quy tắc chuyển giao và checklist gốc](2026-12-09-residency-operations-end-to-end-business-design.md#4-checklist-nghiệm-thu-chung)

## Dữ liệu và cách thực hiện

- **Mai** quản lý phòng 201 và 305. **Hùng** bàn giao 201 và đối chiếu đồ của phòng này. **Lan** bàn giao 305, kiểm kê hai phòng và thu hồi ấm. **Tùng** xử lý khóa và quạt. **Bình** là người cư trú. Người nhận phòng kế tiếp chỉ xuất hiện ở các ca kiểm tra khả năng giao phòng.
- **Luồng chính** bắt đầu ngày 12/12. Phòng 201 có một suất cho Bình từ 15–20/12. Bình nhận muộn ngày 17, sang 305 ngày 19 và trả 305 ngày 20. Biên bản nhận 305 có hai chìa và một ấm. Lúc trả, Bình giao lại một chìa và còn thiếu ấm. Quạt dự phòng hỏng và đèn bàn của 201 tại 305 là hai phát hiện bổ sung sáng 21/12. Quạt và đèn không phải điều kiện giao 305 ở luồng chính.
- **Cách chạy** là thực hiện UAT-01 đến UAT-08 theo thứ tự. UAT-09 đến UAT-25 bắt đầu lại từ điều kiện riêng của từng ca. Các nhánh trong cùng một ca xuất phát từ cùng mốc ban đầu, trừ khi các bước ghi rõ nối tiếp. UAT-26 và UAT-27 dùng kết quả luồng chính sau ngày 23/12.
- **Cách ghi kết quả** là đánh dấu **Đạt**, **Không đạt** hoặc **Chưa thực hiện** theo từng mã ca. Ghi kết quả quan sát và dẫn chiếu tới biên bản, lịch sử lượt, phiếu kiểm kê hoặc việc đang theo dõi. Đánh dấu đạt sau khi kiểm tra đủ kết quả mong đợi ở từng nhánh của ca.

| Phạm vi | Kịch bản | Nội dung đối chiếu |
| --- | --- | --- |
| [Luồng chính](#luồng-chính) | UAT-01–08 | Từ xếp phòng đến kiểm kê, nhận lại phòng và đóng các việc chênh lệch. |
| [Ngoại lệ phải đạt](#ngoại-lệ-phải-đạt) | UAT-09–16 | Người đến muộn hoặc bảo lưu, phòng chưa sẵn sàng, chuyển việc, đóng nhầm và sai lệch khi quét tem. |
| [Ca bổ sung sau rà soát chuyển giao](#ca-bổ-sung-sau-rà-soát-chuyển-giao) | UAT-17–25 | Phân biệt các mốc ngày, đối chiếu cùng vụ việc, kiểm kê một phần và nhiều điều kiện cản giao. |
| [Đối chiếu cuối luồng](#đối-chiếu-cuối-luồng) | UAT-26–27 | Truy vết giữa ba đợt và đếm việc chênh lệch còn mở theo mốc. |

## Luồng chính

### UAT-01 · Xếp phòng và phát sinh việc nhận

**Điều kiện ban đầu**

Ngày 12/12, Bình chưa có lượt nào tại phòng 201. Phòng 201 có một suất còn xếp được trong cả khoảng 15–20/12.

**Người thực hiện**

Mai xếp phòng. Hùng tiếp nhận trách nhiệm bàn giao phòng 201.

**Các bước**

1. Mai kiểm tra sức chứa 201 cho cả khoảng 15–20/12 và xác nhận xếp phòng cho Bình.
2. Hùng đối chiếu việc nhận phòng được phát sinh và lịch sức chứa của 201.

**Kết quả mong đợi**

Lượt 201 ở trạng thái **Chờ nhận chỗ**. Một việc nhận phòng xuất hiện cho Hùng với hạn 15/12. Lịch dự kiến tính suất của Bình từ ngày 15 đến hết ngày 20. Lịch sử ở thực tế chưa bắt đầu.

### UAT-02 · Đến muộn và nhận thực tế

**Điều kiện ban đầu**

Lượt từ UAT-01 còn chờ nhận. Sang ngày 16/12, Hùng chưa giao phòng 201 cho Bình.

**Người thực hiện**

Hùng kiểm tra việc giao. Mai liên hệ và xác nhận lịch mới. Bình nhận phòng.

**Các bước**

1. Sáng 16/12, Hùng và Mai kiểm tra trạng thái lượt và việc nhận phòng.
2. Mai thống nhất với Bình ngày nhận mới 17/12, giữ ngày cuối dự kiến 20/12, kiểm tra lại sức chứa và cập nhật lượt.
3. Ngày 17/12, Hùng thực tế giao phòng, lập và xác nhận biên bản nhận.

**Kết quả mong đợi**

Ngày 16, lượt vẫn **Chờ nhận chỗ**, việc nhận **Quá hạn** và Hùng, Mai được nhắc. Sau khi dời lịch, cùng việc có hạn 17/12, giữ lịch ban đầu và dấu vết quá hạn. Khi Hùng xác nhận giao, lượt **Đã nhận chỗ**, ngày ở đầu là 17/12 và việc nhận **Đã xong**.

### UAT-03 · Chuyển phòng với hai lần bàn giao

**Điều kiện ban đầu**

Bình đã nhận phòng 201. Ngày 18/12, phòng 305 có thể xếp cho 19–20/12. Bình cần nhận phòng mới trước để chuyển đồ.

**Người thực hiện**

Mai xác nhận phương án. Lan bàn giao 305. Hùng tiếp quản 201. Bình trực tiếp giao nhận.

**Các bước**

1. Mai xếp lượt 305 liên kết với lượt 201 và cập nhật ngày dự kiến trả 201 thành 19/12.
2. Sáng 19/12, Lan giao 305, ghi hai chìa và một ấm trong biên bản nhận. Đối chiếu cả hai lượt ngay sau việc này.
3. Chiều 19/12, Hùng tiếp quản 201, xác nhận biên bản trả và đối chiếu lịch sức chứa.

**Kết quả mong đợi**

Sau khi Lan giao 305, lượt 305 **Đã nhận chỗ** và việc nhận 305 **Đã xong**. Lượt 201 vẫn **Đã nhận chỗ** và việc trả 201 vẫn mở. Sau xác nhận của Hùng, lượt 201 **Đã trả chỗ**, việc trả 201 **Đã xong**. Hai biên bản và liên kết giữa hai lượt tra được riêng. Ngày 19 tính một suất ở mỗi phòng. Suất của Bình ở 201 được tính lại từ ngày 20.

### UAT-04 · Báo đã dọn và chờ xác minh trả

**Điều kiện ban đầu**

Sáng 20/12, Bình đang có lượt 305 **Đã nhận chỗ**. Việc trả 305 thuộc Lan, hạn 20/12. Lan chưa tiếp quản phòng.

**Người thực hiện**

Bình báo đã dọn ra. Lan ghi kết quả liên hệ. Mai kiểm tra khả năng xếp lượt tiếp theo.

**Các bước**

1. Bình báo đã chuyển đồ ra khỏi phòng 305 và hẹn bàn giao vào buổi chiều.
2. Lan ghi thông tin đang chờ kiểm tra thực tế. Mai đối chiếu lượt, việc trả và sức chứa ngay sau khi nhận tin.

**Kết quả mong đợi**

Lượt 305 vẫn **Đã nhận chỗ**, kèm **Chờ xác minh trả**. Việc trả còn mở. Suất của Bình vẫn được tính là đang sử dụng khi Mai kiểm tra chỗ cho lượt kế tiếp.

### UAT-05 · Xác nhận trả và giao xử lý đồ thiếu

**Điều kiện ban đầu**

Chiều 20/12, Lan có thể tiếp quản phòng 305. Biên bản nhận ghi hai chìa và một ấm. Bình chỉ giao lại một chìa.

**Người thực hiện**

Lan tiếp quản và đối chiếu. Mai xác nhận ảnh hưởng và phân công. Tùng và Lan nhận việc tương ứng.

**Các bước**

1. Lan kiểm tra phòng đã được giao lại và ghi ngày ở cuối thực tế, thời điểm tiếp quản, thực nhận một chìa và thiếu ấm.
2. Lan xác nhận biên bản trả. Mai xác nhận chìa thiếu ảnh hưởng việc giao phòng tiếp, giao Tùng xử lý khóa trước giờ hẹn bàn giao ngày 21/12 và giao Lan thu hồi ấm, hạn 22/12.
3. Đối chiếu lượt 305, tình trạng phòng và các việc phát sinh.

**Kết quả mong đợi**

Lượt 305 **Đã trả chỗ**, ngày ở cuối 20/12. Việc trả **Đã xong**. Phòng **Cần chuẩn bị** và có đúng hai việc chênh lệch còn mở. Chìa thiếu và kết quả khắc phục khóa được theo dõi trong một việc của Tùng. Việc thu hồi ấm thuộc Lan với hạn 22/12.

### UAT-06 · Kiểm kê và bàn giao kết quả xử lý

**Điều kiện ban đầu**

Sáng 21/12, hai việc chìa và ấm từ UAT-05 còn mở. Quạt dự phòng ở 305 có mặt nhưng không chạy. Đèn bàn có hồ sơ tại 201 đang ở 305 và chưa có điều chuyển phù hợp.

**Người thực hiện**

Mai mở lượt kiểm và xác nhận kết quả. Lan kiểm tại chỗ. Hùng đối chiếu vị trí của đèn.

**Các bước**

1. Mai chọn 201 và 305, chốt danh sách dự kiến. Lan xác nhận phòng thực tế trước khi ghi nhận từng món.
2. Lan đối chiếu chìa và ấm với biên bản ngày 20, quét và ghi quạt có mặt với số lượng một, tình trạng hỏng, rồi ghi vị trí đèn thực thấy tại 305.
3. Hùng rà lại việc điều chuyển. Mai xác nhận kết quả và giao xử lý hai chênh lệch mới.

**Kết quả mong đợi**

Phiếu kiểm ghi người kiểm, thời điểm, số lượng, tình trạng và nơi thực thấy. Chìa và ấm bổ sung căn cứ vào hai việc cũ. Quạt có một việc kiểm tra hoặc sửa giao Tùng. Đèn có một việc sai vị trí giao Hùng, được ghi đã tìm thấy ở 305 và hồ sơ vẫn ghi 201 cho tới khi có quyết định điều chuyển. Có bốn việc chênh lệch còn mở.

### UAT-07 · Xử lý khóa và xác nhận phòng sẵn sàng

**Điều kiện ban đầu**

Ngày 21/12, suất của Bình tại 305 đã được tính lại. Người kế tiếp đã được xếp và đang chờ nhận. Khóa là điều kiện duy nhất đang cản giao phòng.

**Người thực hiện**

Tùng xử lý khóa. Mai kiểm tra và xác nhận sẵn sàng. Lan theo dõi việc giao phòng tiếp.

**Các bước**

1. Lan đối chiếu khả năng giao 305 khi khóa chưa được kiểm tra.
2. Tùng thay lõi khóa và ghi kết quả. Lan đối chiếu lại khi Mai chưa xác nhận.
3. Mai kiểm tra bộ chìa mới, xác nhận kết quả xử lý và kiểm tra phòng đủ điều kiện.

**Kết quả mong đợi**

Trước xác nhận của Mai, phòng vẫn **Cần chuẩn bị** và người kế tiếp vẫn **Chờ nhận chỗ**. Sau xác nhận, phòng sẵn sàng và việc khóa **Đã xong**. Việc ấm, quạt và đèn vẫn mở. Lượt kế tiếp chỉ đổi sang **Đã nhận chỗ** khi Lan thực tế giao phòng và xác nhận bàn giao.

### UAT-08 · Hoàn tất từng chênh lệch theo bằng chứng

**Điều kiện ban đầu**

Sau UAT-07, ba việc ấm, quạt và đèn còn mở. Vị trí đang ghi trên hồ sơ đèn là 201.

**Người thực hiện**

Bình trả ấm. Lan đối chiếu. Hùng đưa đèn về 201. Tùng sửa quạt. Mai kiểm tra và xác nhận kết quả.

**Các bước**

1. Ngày 22/12, Bình giao ấm cho Lan. Lan đối chiếu thực nhận, Mai xác nhận kết quả và đóng việc thu hồi.
2. Cùng ngày, Hùng đưa đèn về 201 và xác nhận nơi đặt. Mai xác nhận đã xử lý sai vị trí.
3. Ngày 23/12, Tùng ghi kết quả sửa quạt. Mai kiểm tra quạt và xác nhận kết quả.

**Kết quả mong đợi**

Mỗi việc chỉ **Đã xong** sau khi có kết quả, người và ngày xác nhận riêng. Hồ sơ đèn vẫn ghi vị trí 201 sau khi đèn được đưa về đúng chỗ. Sau ba xác nhận, các việc xử lý của tình huống chính đều đã xong. Biên bản 20/12 và phiếu kiểm 21/12 còn nguyên kết quả ở thời điểm quan sát.

## Ngoại lệ phải đạt

### UAT-09 · Không liên lạc được trước ngày nhận

**Điều kiện ban đầu**

Lượt 201 đã xếp 15–20/12. Hùng xác nhận chưa từng giao phòng. Mai chưa liên lạc được với Bình.

**Người thực hiện**

Mai liên hệ và quyết định giữ hoặc hủy. Hùng xác minh việc chưa giao.

**Các bước**

1. Ngày 16/12, Mai ghi lần liên hệ và mốc xem lại. Kiểm tra việc và lượt trong khi vẫn chưa có phản hồi.
2. Giữ lịch đến hết ngày 20/12. Ngày 21, đối chiếu lịch sức chứa, tình trạng lượt và việc còn mở.
3. Mai xác minh lại với Hùng và hủy với lý do đã liên hệ nhưng chưa giao phòng.

**Kết quả mong đợi**

Trước hủy, lượt vẫn **Chờ nhận chỗ** và việc nhận **Quá hạn**. Lịch giữ suất trong khoảng 15–20/12. Từ 21/12 lịch cũ thôi chiếm suất, việc vẫn hiện. Sau hủy, lượt **Đã hủy**, việc **Không còn áp dụng** và tra được lý do, người thực hiện, lần liên hệ và mốc quá hạn.

### UAT-10 · Phòng mới chưa sẵn sàng

**Điều kiện ban đầu**

Mai đã xếp lượt 305 cho Bình, phòng 305 **Cần chuẩn bị**. Chạy hai nhánh. Nhánh A, Bình còn ở 201. Nhánh B, Hùng đã xác nhận tiếp quản 201.

**Người thực hiện**

Lan báo tình trạng 305. Hùng kiểm tra lượt 201. Mai quyết định lịch hoặc phòng thay thế.

**Các bước**

1. Lan báo 305 chưa đủ điều kiện trước mốc nhận và ghi lý do.
2. Ở nhánh A, Mai xác nhận lại mốc trả 201 nếu Bình còn ở đó và dời lịch 305. Ở nhánh B, Mai bố trí phòng khác hoặc lịch nhận mới dựa trên việc 201 đã được tiếp quản.
3. Khi 305 đủ điều kiện, Mai xác nhận sẵn sàng. Nếu Bình vẫn nhận 305, Lan thực tế giao và xác nhận riêng.

**Kết quả mong đợi**

Ở nhánh A, lượt 201 vẫn **Đã nhận chỗ**. Ở nhánh B, 201 vẫn **Đã trả chỗ**. Lượt 305 còn **Chờ nhận chỗ** trong thời gian dời lịch. Việc xác nhận phòng sẵn sàng chỉ thay đổi khả năng bàn giao. Lượt 305 chuyển **Đã nhận chỗ** sau sự kiện Lan thực tế giao phòng và xác nhận.

### UAT-11 · Bình bảo lưu việc thiếu ấm

**Điều kiện ban đầu**

Ngày 20/12, biên bản nhận 305 ghi có một ấm, hiện Lan chưa nhận được ấm. Bình nói đã giao ấm cho người khác. Chạy một nhánh tiếp quản phòng đã xác minh và một nhánh chính việc tiếp quản còn bất đồng.

**Người thực hiện**

Bình nêu ý kiến. Lan ghi nhận. Mai xác minh việc tiếp quản và căn cứ về ấm.

**Các bước**

1. Lan ghi số lượng phải đối chiếu, số thực nhận và nội dung Bình bảo lưu.
2. Ở nhánh đã tiếp quản, Lan xác nhận trả phòng. Mai giao người xác minh ấm và hẹn mốc xem lại.
3. Ở nhánh chưa xác minh được tiếp quản, Mai kiểm tra tình trạng phòng trước khi xác nhận trả.

**Kết quả mong đợi**

Nhánh đã tiếp quản cho kết quả lượt **Đã trả chỗ**, việc trả **Đã xong**, thông tin bảo lưu và mục ấm còn mở theo dõi. Nếu dữ kiện về ấm chưa đủ, kết quả là **Chưa đối chiếu được**. Nhánh còn bất đồng về tiếp quản giữ lượt **Đã nhận chỗ**, kèm **Chờ xác minh trả**, việc trả còn mở và suất vẫn được tính là đang sử dụng.

### UAT-12 · Đổi người phụ trách việc đang mở

**Điều kiện ban đầu**

Việc thu hồi ấm thuộc Lan, hạn 22/12. Chạy nhánh ngày 21, việc đang hoãn nhắc đến 22 và Lan sắp hết ca. Chạy lại từ nhánh ngày 23, việc đã quá hạn và ấm vẫn chưa trả.

**Người thực hiện**

Lan bàn giao việc, Mai phân công, Hùng xác nhận tiếp nhận.

**Các bước**

1. Mai chọn Hùng tiếp nhận. Ở nhánh ngày 21, kiểm tra đầu mối trong khoảng Lan đã rời ca và Hùng chưa nhận.
2. Hùng xác nhận tiếp nhận và kiểm tra hạn, bước tiếp theo, lịch sử và mốc nhắc đang có.
3. Ở nhánh ngày 21, kiểm tra người nhận lần nhắc ngày 22. Ở nhánh ngày 23, kiểm tra tình trạng việc ngay khi Hùng tiếp nhận.

**Kết quả mong đợi**

Mai giữ đầu mối tạm thời nếu Lan đã rời ca và Hùng chưa nhận. Hùng được báo khi tiếp nhận, kể cả lúc nhắc chung đang hoãn. Cùng một việc giữ hạn 22, ghi chú, lịch sử và mốc nhắc 22 nếu còn hiệu lực. Lần nhắc tiếp theo thuộc Hùng. Ở nhánh ngày 23, Hùng thấy ngay việc **Quá hạn** với hạn 22.

### UAT-13 · Việc đang hoãn trở thành việc cản giao phòng

**Điều kiện ban đầu**

Trong nhánh này, ngày 20/12 chìa thiếu được ghi là chìa tủ. Việc theo dõi đã hoãn nhắc đến 22/12. Ngày 21 có người hẹn nhận 305.

**Người thực hiện**

Lan xác minh loại chìa. Mai xác nhận mức độ ảnh hưởng và quyết định phương án. Tùng xử lý khóa nếu được giao.

**Các bước**

1. Lan đối chiếu biên bản và xác minh chiếc chìa thiếu là chìa cửa 305.
2. Mai xác nhận ảnh hưởng đến lượt sau, kiểm tra việc đang hoãn và quyết định xử lý khóa trước bàn giao hoặc dời lịch hay đổi phòng.
3. Nếu chọn xử lý khóa, Tùng ghi kết quả, Mai kiểm tra rồi xác nhận phòng sẵn sàng khi đủ điều kiện.

**Kết quả mong đợi**

Phòng 305 **Cần chuẩn bị**. Cùng việc bỏ hoãn, lên ưu tiên **Cản bàn giao** và nhắc ngay người đang phụ trách cùng Mai. Hạn vẫn theo mốc đang có cho tới khi Mai ghi thay đổi. Lượt kế tiếp tiếp tục chờ nhận cho tới khi phòng đủ điều kiện và đã được giao thực tế.

### UAT-14 · Việc đóng nhầm và sự cố phát sinh mới

**Điều kiện ban đầu**

Nhánh A, ngày 22 việc ấm được ghi xong nhầm dù Bình chưa trả, hạn đang áp dụng là 22/12. Nhánh B, quạt đã được sửa và kiểm tra đúng ngày 23, sau đó xuất hiện một lần hỏng mới.

**Người thực hiện**

Lan đối chiếu đồ thực nhận. Tùng kiểm tra quạt. Mai đính chính hoặc giao việc mới.

**Các bước**

1. Ở nhánh A, ngày 23 Lan trình căn cứ ấm chưa từng được nhận. Mai đính chính kết quả và mở lại việc thu hồi.
2. Đối chiếu hạn, mục ấm, lịch sử việc, lượt cư trú và người nhận nhắc.
3. Ở nhánh B, Tùng xác minh sự cố quạt mới sau lần sửa đã kiểm tra. Mai ghi căn cứ và giao xử lý lần mới.

**Kết quả mong đợi**

Nhánh A mở lại đúng việc cũ, mục ấm **Còn mở**, hạn 22 được giữ và việc hiển thị **Quá hạn** ngay. Người phụ trách hiện tại và Mai được nhắc. Lượt Bình vẫn **Đã trả chỗ**. Lần đóng nhầm và đính chính đều tra được. Nhánh B có một việc mới cho lần hỏng mới, kết quả xử lý lần trước vẫn tra được riêng.

### UAT-15 · Tem hỏng hoặc dán nhầm

**Điều kiện ban đầu**

Lượt kiểm ngày 21 gồm phòng 201 và 305. Chuẩn bị riêng các nhánh tem rách, tem món mở hồ sơ khác vật thực tế và tem phòng 305 mở hồ sơ 201.

**Người thực hiện**

Lan kiểm và ghi nghi vấn. Hùng đối chiếu vật hoặc phòng 201. Mai xác nhận căn cứ và cách sửa tem.

**Các bước**

1. Với tem rách, Lan nhận diện thủ công một vật có đủ thông tin. Chạy lại với vật tương tự nhưng thiếu căn cứ nhận diện.
2. Với quạt mang tem đèn, Lan quét và so đặc điểm vật thực tế với hồ sơ được mở. Hùng đối chiếu hồ sơ đèn trước khi Mai kết luận.
3. Với tem phòng sai, Lan đối chiếu biển phòng và phạm vi kiểm. Mai kiểm tra vị trí thực tế trước khi xác nhận lại, đính chính kết quả đã ghi sai nếu có và quyết định sửa tem.

**Kết quả mong đợi**

Vật đủ căn cứ ghi cách kiểm thủ công và kết quả thực tế. Vật thiếu căn cứ giữ **Chưa xác minh**. Tem quạt mở hồ sơ đèn chưa đủ để ghi đèn đã thấy ở 305 hoặc kết luận đèn thiếu ở 201. Khi tem phòng sai, kết quả chỉ được xác nhận cho phòng thực tế sau đối chiếu. Mai xác nhận đúng hồ sơ trước khi sửa tem. Các mục chưa xác minh chưa phát sinh việc thiếu hoặc sai vị trí.

### UAT-16 · Quét lặp và đối chiếu cùng món ở hai nơi

**Điều kiện ban đầu**

Lượt kiểm gồm 201 và 305. Chuẩn bị ba nhánh độc lập gồm một đèn được quét lại, cùng đèn thực tế được chuyển giữa hai lần quan sát và nhóm sáu ghế có một tem.

**Người thực hiện**

Lan kiểm và ghi mốc. Hùng xác minh chuyển đồ hoặc đếm bổ sung. Mai đối chiếu kết quả cuối.

**Các bước**

1. Lan xác nhận một đèn có mặt, sau đó quét lại cùng tem để xem hồ sơ.
2. Ở nhánh có di chuyển, Lan và Hùng ghi hai lần thấy cùng đèn ở 201 rồi 305. Mai đối chiếu thời điểm quan sát và ghi nhận di chuyển.
3. Ở nhánh ghế, Lan đếm bốn ghế tại 201. Hùng xác minh hai ghế cùng nhóm tại 305. Mai kiểm tra số lượng và căn cứ vị trí.

**Kết quả mong đợi**

Quét lặp cùng đèn vẫn ghi một đèn. Hai lần quan sát sau di chuyển còn tra được nhưng chỉ tính một đèn tại mốc chốt. Nhóm ghế đủ sáu đơn vị, ghi bốn ở 201 và hai ở 305. Hai ghế được xử lý theo kết quả xác minh vị trí và điều chuyển, chưa kết luận thiếu dựa riêng vào số ghế tại 201.

## Ca bổ sung sau rà soát chuyển giao

### UAT-17 · Hoãn nhắc và đổi lịch nhận là hai thao tác

**Điều kiện ban đầu**

Ngày 12/12, lượt 201 **Chờ nhận chỗ**, lịch 15–20/12 và việc nhận của Hùng có hạn 15/12.

**Người thực hiện**

Hùng hoãn nhắc. Mai thống nhất và xác nhận lịch thực tế mới với Bình.

**Các bước**

1. Hùng ghi lý do và hoãn nhắc tới 14/12. Đối chiếu hạn việc và các ngày đang giữ suất.
2. Sau đó, Mai thống nhất với Bình đổi ngày nhận sang 17/12, giữ ngày cuối 20/12, kiểm tra sức chứa và cập nhật lượt.
3. Đối chiếu lại ngày nhắc đã ghi, hạn việc và lịch giữ suất.

**Kết quả mong đợi**

Bước hoãn chỉ đặt nhắc ngày 14, hạn vẫn là 15 và lịch giữ suất vẫn là 15–20/12. Sau xác nhận của Mai, cùng việc nhận có hạn 17 và suất tính theo khoảng 17–20/12. Hạn cũ và ghi nhận hoãn nhắc vẫn tra được.

### UAT-18 · Bình quay lại sau khi lượt đã hủy đúng

**Điều kiện ban đầu**

Mai đã xác minh chưa giao 201 và hủy đúng lượt 15–20/12. Việc nhận cũ là **Không còn áp dụng**. Ngày 21/12, Bình xuất hiện và xin xếp lại.

**Người thực hiện**

Mai xác minh, kiểm tra chỗ và tạo kế hoạch mới. Hùng đối chiếu việc nhận mới.

**Các bước**

1. Mai tra lần hủy cũ để xác nhận lý do và việc chưa từng giao phòng.
2. Mai kiểm tra sức chứa trong khoảng mới Bình đề nghị và xếp lượt mới tại phòng đủ điều kiện.
3. Hùng đối chiếu lượt mới, việc nhận mới và lịch sử lượt cũ.

**Kết quả mong đợi**

Lượt cũ vẫn **Đã hủy** và việc cũ **Không còn áp dụng** với lý do hủy. Lượt mới **Chờ nhận chỗ**, có khoảng dự kiến, phần sức chứa và việc nhận riêng tương ứng.

### UAT-19 · Ngày ở cuối, lúc tiếp quản và lúc xác nhận khác nhau

**Điều kiện ban đầu**

Bình ở 305 đến hết 20/12. Lan tiếp quản thực tế lúc 10 giờ ngày 21, đến 11 giờ mới xác nhận. Trong nhánh này, 305 đủ điều kiện vật chất sau tiếp quản và có người chờ nhận.

**Người thực hiện**

Lan tiếp quản và xác nhận. Mai đối chiếu khả năng giao chỗ kế tiếp. Người nhận tiếp theo phối hợp bàn giao sau khi đủ điều kiện.

**Các bước**

1. Sau 10 giờ và trước 11 giờ ngày 21, Mai kiểm tra suất dùng để bố trí lượt kế tiếp khi Lan chưa xác nhận.
2. Lúc 11 giờ, Lan ghi ngày ở cuối 20/12, thời điểm tiếp quản 10 giờ ngày 21 và xác nhận trả.
3. Mai đối chiếu lại lịch sử ở, sức chứa tính từ ngày 21 và khả năng giao người tiếp theo. Lan xác nhận nhận chỗ sau sự kiện giao thực tế nếu lượt sau diễn ra.

**Kết quả mong đợi**

Trước xác nhận, suất vẫn tính đang sử dụng để bố trí lượt tiếp theo. Sau xác nhận, lượt Bình **Đã trả chỗ**, lịch sử ghi ngày cuối là 20 và suất được tính lại từ 21. Ba mốc, cùng khoảng chờ xác minh, đều tra được. Lượt kế tiếp chỉ được ghi **Đã nhận chỗ** sau bàn giao thực tế khi đủ điều kiện.

### UAT-20 · Biên bản nháp và việc xác minh đồ

**Điều kiện ban đầu**

Ngày 20/12 có việc trả 305 đang mở. Lan chưa xác định Bình đã trả ấm cho ai và đang lập biên bản trả.

**Người thực hiện**

Lan lập và xác nhận biên bản khi đã tiếp quản. Mai phân công xác minh, đặt hạn và xác nhận kết quả.

**Các bước**

1. Lan lưu nháp với mục ấm **Chưa đối chiếu được**. Đối chiếu trạng thái lượt, việc trả và việc thu hồi ấm.
2. Lan xác nhận tiếp quản và biên bản trả. Mai giao Lan xác minh ấm, đặt hạn 22/12 trong ngày phát sinh.
3. Từ kết quả này, chạy riêng hai nhánh. Mai có căn cứ ấm còn thiếu và giao thu hồi. Mai có căn cứ ấm đã trả và xác nhận kết luận.

**Kết quả mong đợi**

Biên bản nháp giữ việc trả đang mở và chưa phát sinh việc thiếu đồ. Sau xác nhận, việc trả **Đã xong** và có một việc xác minh ấm với người, hạn rõ. Nếu kết luận thiếu, việc theo dõi chuyển sang thu hồi trên cùng việc. Nếu xác minh đã trả, ghi căn cứ và đóng việc xác minh. Tra được tình trạng chưa đối chiếu ban đầu và kết luận sau đó.

### UAT-21 · Cùng chênh lệch được ghi lại và tìm lại một phần

**Điều kiện ban đầu**

Trong nhánh này, biên bản ghi thiếu hai chìa tủ cùng loại, đã có một việc thu hồi do Lan phụ trách. Một vật khác cũng được gọi là chìa tủ nhưng chưa rõ liên quan tới biên bản nào.

**Người thực hiện**

Lan kiểm tại chỗ. Hùng kiểm lại. Mai đối chiếu nguồn và quyết định giao xác minh nếu cần.

**Các bước**

1. Lan và Hùng cùng xác nhận tình trạng thiếu của mục đã ghi trên cùng biên bản. Đối chiếu số việc và các căn cứ.
2. Lan tìm lại được một chìa thuộc đúng nhóm và ghi thực nhận. Mai xác nhận số còn thiếu.
3. Với vật tên giống nhưng chưa đối chiếu được biên bản, Mai xem căn cứ trước khi quyết định liên kết hay giao xử lý.

**Kết quả mong đợi**

Cùng mục thiếu giữ một việc, một hạn, người phụ trách hiện hành và có cả hai căn cứ. Sau khi nhận lại một chìa, việc ghi còn thiếu một và vẫn mở, lịch sử thiếu hai vẫn tra được. Vật tên giống giữ tình trạng chờ xác minh tới khi xác định đúng vụ việc, trước khi gộp hoặc giao thu hồi.

### UAT-22 · Điều chuyển trong lúc kiểm kê

**Điều kiện ban đầu**

Danh sách đầu buổi 21/12 ghi đèn ở 201. Mai có kế hoạch chuyển đèn sang 305. Chạy nhánh đã thực hiện và nhánh tại mốc kiểm chỉ mới có kế hoạch.

**Người thực hiện**

Mai xác nhận phương án và kết quả đối chiếu. Hùng thực hiện, ghi mốc chuyển. Lan kiểm vị trí thực tế.

**Các bước**

1. Mai mở lượt kiểm và giữ danh sách dự kiến ban đầu có đèn tại 201.
2. Ở nhánh đã chuyển, Hùng chuyển đèn và ghi xác nhận trước lúc Lan thấy đèn tại 305. Mai đối chiếu hai mốc.
3. Ở nhánh chỉ có kế hoạch, Lan ghi nơi thực thấy và Mai yêu cầu kiểm tra thêm căn cứ điều chuyển trước khi kết luận.

**Kết quả mong đợi**

Nhánh đã chuyển giữ danh sách đầu buổi, mốc chuyển và kết quả thực thấy tại 305. Mai xác nhận điều chuyển hợp lệ, một món được tính đã thấy và chưa có việc sai vị trí cho sự kiện hợp lệ đó. Nhánh chỉ có kế hoạch giữ kết quả chờ đối chiếu nếu chưa xác minh được thực hiện. Kế hoạch chưa đủ căn cứ để công nhận vị trí mới hợp lệ.

### UAT-23 · Kiểm kê còn dở nhưng đã xác minh việc cản giao

**Điều kiện ban đầu**

Lượt kiểm gồm 201 và 305. Lan chưa tiếp cận được 201. Tại 305, Lan có đủ căn cứ về vấn đề khóa ảnh hưởng việc giao phòng. Kiểm tra một nhánh việc khóa đã mở từ biên bản trả và một nhánh đây là vấn đề mới.

**Người thực hiện**

Lan ghi nhận. Mai xác nhận từng mục và phân công. Tùng tiếp nhận việc khóa.

**Các bước**

1. Lan ghi 201 **Chưa kiểm**, bổ sung kết quả kiểm khóa của 305 và chuyển Mai xác nhận.
2. Mai xác nhận mục khóa cản bàn giao. Ở nhánh đã có việc, bổ sung căn cứ và ưu tiên vào việc hiện hữu. Ở nhánh mới, giao Tùng xử lý và đặt hạn trước lượt cần giao.
3. Đối chiếu trạng thái phòng 305, mục 201 và mức hoàn tất của phiếu kiểm.

**Kết quả mong đợi**

Việc khóa được xử lý theo mức ưu tiên ngay khi có xác nhận. Cùng vụ giữ cùng việc, vụ mới có một việc mới. Phòng 305 **Cần chuẩn bị**. Phòng 201 vẫn **Chưa kiểm**, phiếu còn phần phải kiểm và kết quả khóa chưa được dùng để kết luận đã hoàn tất kiểm kê hai phòng.

### UAT-24 · Phòng còn một điều kiện cản bàn giao sau khi sửa khóa

**Điều kiện ban đầu**

Nhánh này khác luồng chính. 305 có hai điều kiện cản bàn giao được Mai xác nhận là khóa và chiếc quạt cần cho lượt kế tiếp. Người nhận tiếp theo đang **Chờ nhận chỗ**.

**Người thực hiện**

Tùng xử lý khóa và quạt. Mai kiểm tra từng kết quả. Lan bàn giao phòng khi đủ điều kiện.

**Các bước**

1. Tùng xử lý khóa trước. Mai kiểm tra và xác nhận riêng kết quả khóa. Lan kiểm tra khả năng giao 305 trong khi quạt chưa sửa xong.
2. Tùng sửa quạt. Mai kiểm tra kết quả và xác nhận phòng sẵn sàng sau khi mọi điều kiện cản đã được xử lý.
3. Đối chiếu lượt kế tiếp trước khi giao. Sau đó Lan thực tế giao phòng và xác nhận.

**Kết quả mong đợi**

Việc khóa **Đã xong** sau khi kiểm tra khóa, còn việc quạt vẫn mở và phòng **Cần chuẩn bị**. Sau xác nhận kết quả quạt, phòng sẵn sàng và việc quạt **Đã xong**. Lượt kế tiếp vẫn **Chờ nhận chỗ** cho đến khi Lan thực tế giao và xác nhận, rồi mới chuyển **Đã nhận chỗ**.

### UAT-25 · Hoàn thành đúng hạn và ghi nhận muộn

**Điều kiện ban đầu**

Việc ấm có hạn 22/12. Bình thực tế đã giao lại ấm cho Lan ngày 22, có căn cứ về mốc thực nhận. Kết quả chưa được ghi và sang ngày 23 việc đã hiện quá hạn.

**Người thực hiện**

Lan bổ sung ghi nhận và căn cứ. Mai kiểm tra mốc thực nhận và xác nhận kết quả.

**Các bước**

1. Trước khi bổ sung ngày 23, kiểm tra trạng thái quá hạn của việc.
2. Lan ghi ngày thực nhận 22/12 kèm căn cứ. Mai xác minh và xác nhận ngày 23.
3. Đối chiếu đánh giá đúng hạn, lịch sử quá hạn và phiếu kiểm ngày 21.

**Kết quả mong đợi**

Việc **Đã xong**, có ngày xử lý thực tế 22 và ngày xác nhận 23. Kết quả được ghi là thực tế hoàn thành đúng hạn. Lịch sử vẫn thể hiện việc từng hiện quá hạn khi chưa có ghi nhận. Phiếu kiểm ngày 21 vẫn thể hiện ấm thiếu ở thời điểm quan sát.

## Đối chiếu cuối luồng

### UAT-26 · Truy vết từ lượt ở đến kết quả xử lý

**Điều kiện ban đầu**

UAT-01 đến UAT-08 đã hoàn thành trên luồng chính. Có hai lượt ở và các kết quả xử lý đến hết ngày 23/12.

**Người thực hiện**

Mai kiểm tra xuyên suốt. Hùng và Lan đối chiếu các biên bản và phiếu kiểm mà mình phụ trách.

**Các bước**

1. Từ hồ sơ Bình, tra lịch dự kiến ban đầu, lần dời lịch, hai lượt ở, biên bản nhận và trả, cùng việc nhận, trả tương ứng.
2. Từ phiếu kiểm ngày 21, đối chiếu kết quả của chìa, ấm, đèn và quạt với việc xử lý và lần xác nhận cuối của từng mục.
3. Đối chiếu biên bản trả ngày 20 và phiếu kiểm ngày 21 sau khi đã xác nhận nhận lại ấm, đặt lại đèn và sửa quạt.

**Kết quả mong đợi**

Lịch sử của Bình ghi 201 từ 17–19/12 và 305 từ 19–20/12. Tra được liên kết giữa hai lượt, người xác nhận, các mốc thực tế và lịch sử hạn. Mỗi kết quả kiểm kê có căn cứ và việc xử lý tương ứng. Kết quả xác nhận sau này được nối vào lịch sử. Nội dung biên bản và phiếu kiểm cũ vẫn phản ánh đúng tình trạng lúc ghi nhận.

### UAT-27 · Đối chiếu số việc chênh lệch còn mở theo mốc

**Điều kiện ban đầu**

Có kết quả quan sát của luồng chính tại các mốc UAT-05 đến UAT-08. Phạm vi đếm là các việc xử lý chênh lệch của tình huống Bình, gồm khóa, ấm, đèn và quạt.

**Người thực hiện**

Mai đối chiếu số việc. Lan, Hùng và Tùng xác nhận nội dung công việc mình phụ trách.

**Các bước**

1. Đối chiếu danh sách còn mở ngay sau trả 305 ngày 20 và sau kiểm kê sáng 21.
2. Đối chiếu lại ngay sau xác nhận khóa ngày 21, sau khi nhận ấm và đưa đèn về ngày 22, rồi sau xác nhận sửa quạt ngày 23.
3. Kiểm tra trạng thái cuối của hai lượt và khả năng giao mỗi phòng tại các mốc liên quan.

**Kết quả mong đợi**

| Mốc chốt | Việc chênh lệch còn mở | Số lượng |
| --- | --- | --- |
| Chiều 20/12, sau trả 305 | Khóa, ấm | **2** |
| Sáng 21/12, sau kiểm kê | Khóa, ấm, đèn, quạt | **4** |
| 21/12, sau xác nhận khóa | Ấm, đèn, quạt | **3** |
| 22/12, sau nhận ấm và đưa đèn về | Quạt | **1** |
| 23/12, sau xác nhận sửa quạt | Các việc chênh lệch đã hoàn tất | **0** |

Hai lượt của Bình đều **Đã trả chỗ**. Suất 201 được tính lại từ ngày 20. Suất 305 được tính lại từ ngày 21 và có thể giao tiếp sau khi Mai xác nhận sẵn sàng. Số việc chênh lệch còn mở được đối chiếu riêng với điều kiện giao phòng.
