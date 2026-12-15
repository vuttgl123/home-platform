# Kế hoạch phát triển Danh sách chờ xếp chỗ

**Đề xuất ngày 15/12/2026** · Home Platform

Khi một người cần chỗ nhưng chưa có phòng phù hợp, Mai ghi nhu cầu, người phụ trách và mốc liên hệ lại. Khi phòng mở lại hoặc có suất được giải phóng, Mai thấy ngay nhu cầu nào phù hợp theo toàn bộ khoảng ở. Một đề nghị gửi cho người đang chờ có thời hạn phản hồi. **Suất chỉ được tính vào lịch cư trú khi Mai kiểm tra lại và xác nhận xếp lượt.**

Kế hoạch nối tiếp luồng phản ánh và tạm ngưng theo từng phòng. Trong tình huống phòng 305, lịch của An đã chuyển sang 306 trước khi Mai mở lại 305. Suất tại 305 có thể được xét cho một nhu cầu đang chờ sau khi kiểm tra sức chứa và các điều kiện bàn giao. [Nghiệp vụ đang có](../../../README.md) · [Kịch bản Bình ở phòng 305](../specs/2026-12-15-resident-reports-and-room-availability-business-design.md)

## 1. Phạm vi bản đầu

- Nhân viên ghi một nhu cầu cho một người và một khoảng ngày ở mong muốn, tính cả ngày đầu và ngày cuối. Hồ sơ gồm người cần chỗ, kênh liên hệ, khoảng ngày, khu vực hoặc loại phòng, điều kiện bắt buộc, điều kiện ưu tiên, người theo dõi, mốc liên hệ lại và lý do đang chờ.
- Tách **chưa có phòng phù hợp** khỏi **đã có lượt và cần đổi phòng hoặc đổi ngày**. An đã có lượt xếp nên Mai xử lý trên hồ sơ cư trú hiện có. Khi đang rà một lượt đã cam kết, Mai ghi phương án điều phối tương ứng trước khi đưa suất liên quan ra đề nghị cho người khác.
- Một nhu cầu có thể trải qua nhiều lần liên hệ. Gộp các lần hỏi trùng của cùng người, cùng kỳ ở và cùng nhu cầu trên một hồ sơ. Mai phân biệt yêu cầu nhập trùng với hai kỳ ở thực sự khác nhau. Sửa lỗi nhập liệu hoặc bổ sung kênh liên hệ giữ thứ tự đang có. Khi người ở đổi khoảng ngày hay điều kiện bắt buộc, Mai xác nhận lại tính phù hợp, ghi trước và sau, rồi tính thứ tự theo mốc đủ thông tin của nhu cầu đã đổi.
- Bản đầu áp dụng cho nhân viên điều phối theo từng không gian, nhập một người một lần, đề nghị một phương án cụ thể và ghi phản hồi qua kênh đang dùng. Nếu người ở linh hoạt về ngày, nhân viên ghi phương án vào hồ sơ và xác nhận lại khoảng ngày trước khi đề nghị.

## 2. Người phụ trách và luồng chính

| Bước | Ai làm và ghi nhận gì | Điều kiện chuyển bước |
| --- | --- | --- |
| **1. Tiếp nhận nhu cầu** | Hùng hoặc Lan ghi thông tin, kiểm tra yêu cầu trùng và hẹn mốc liên hệ. | **Cần bổ sung** khi thiếu người, khoảng ngày hoặc điều kiện bắt buộc. Chuyển **Đang chờ** khi Mai hoặc người được giao xác nhận đủ thông tin. |
| **2. Rà phòng phù hợp** | Mai xem các nhu cầu theo khu vực, khoảng ngày và thứ tự ưu tiên. Rà từng ngày trong khoảng để biết sức chứa, tạm ngưng và điều kiện bàn giao. | Phòng đủ điều kiện có thể đem ra đề nghị. Phòng còn chờ mở lại hoặc chưa đủ điều kiện được đánh dấu cần kiểm tra kèm lý do và mốc xem lại. |
| **3. Đề nghị và hẹn phản hồi** | Mai hoặc người được giao ghi phòng, khoảng ngày, giờ gửi đề nghị, hạn trả lời và kênh liên hệ. | Chuyển **Đang chờ phản hồi**. Mỗi nhu cầu có một đề nghị còn hiệu lực. Với suất cuối cùng của một phòng trong khoảng ngày giao nhau, xử lý xong đề nghị đang mở rồi mới gửi đề nghị tiếp theo cho suất đó. |
| **4. Xác nhận xếp lượt** | Người cần chỗ đồng ý. Nhân viên ghi giờ nhận phản hồi. Mai kiểm tra lại suất, khoảng ngày và tình trạng phòng ngay trước khi xác nhận. | Khi xếp thành công, nhu cầu chuyển **Đã xếp chỗ**, liên kết với một lượt **Chờ nhận chỗ**. Lượt bàn giao tiếp tục theo nghiệp vụ hiện có. |
| **5. Chuyển ca hoặc kết thúc** | Người giữ đầu mối bàn giao tình trạng, hạn phản hồi, lần liên hệ gần nhất và bước tiếp theo. Mai xác nhận khi nhu cầu **Đã hủy** hoặc **Hết nhu cầu**. | Người mới nhận trách nhiệm sau khi xác nhận tiếp nhận. Khi đề nghị hết hạn hoặc bị từ chối nhưng người ở vẫn cần chỗ, đưa nhu cầu về **Đang chờ** và ghi lý do. |

## 3. Quy tắc chọn người và xử lý ngoại lệ

**Thứ tự đề xuất để dùng thử.** Xét yêu cầu phù hợp với phòng và toàn bộ kỳ ở trước, sau đó lấy mốc nhu cầu đủ thông tin sớm hơn. Nếu những mốc đó trùng nhau, dùng thứ tự tiếp nhận. Trường hợp điều phối cần ưu tiên ngoại lệ, Mai ghi rõ người quyết định, lý do và các yêu cầu bị ảnh hưởng. Người khác có thể tra lại thứ tự đã áp dụng tại thời điểm gửi đề nghị.

| Tình huống | Cách xử lý |
| --- | --- |
| **Có suất theo số đếm, phòng chưa mở lại** | Có thể rà nhu cầu để chuẩn bị liên hệ. Đề nghị chính thức chỉ gửi sau khi Mai xác nhận căn cứ mở lại và các điều kiện cho khoảng ở yêu cầu. |
| **Phòng còn một suất nhưng thiếu ở giữa kỳ** | Hiện ngày cụ thể làm phương án chưa đạt. Mai đề nghị phòng khác hoặc xác nhận lại khoảng ngày với người ở trước khi gửi phương án mới. |
| **Phòng chưa đặt sức chứa** | Đánh dấu **Cần kiểm tra thực tế**. Mai chỉ gửi đề nghị sau khi ghi căn cứ xác nhận có thể bố trí thêm người trong toàn bộ kỳ ở. |
| **Người ở đồng ý nhưng lịch vừa thay đổi** | Ghi đã nhận phản hồi và lý do phương án không còn khả thi. Mai giữ cùng hồ sơ chờ, liên hệ lại và đề nghị phòng hoặc khoảng ngày khác. Chỉ nhận **Đã xếp chỗ** khi lượt cư trú thật đã được xác nhận. |
| **Hai nhân viên xử lý cùng nhu cầu hoặc cùng suất cuối** | Lượt xác nhận thành công đầu tiên là căn cứ tính lại sức chứa. Người còn lại xem tình trạng mới trước khi quyết định tiếp. Một nhu cầu tạo tối đa một lượt cho cùng lần xác nhận, kể cả khi gửi lại sau lỗi lưu. |
| **Hết hạn đề nghị hoặc trả lời muộn** | Ghi thời điểm và kết quả liên hệ. Nếu người ở vẫn cần chỗ, giữ hồ sơ chờ. Mai chỉ xác nhận đề nghị mới sau khi kiểm tra lại suất và thứ tự tại thời điểm đó. |
| **Từ chối một phương án** | Ghi lý do và rà nhu cầu còn hiệu lực. Chỉ đề nghị lại cùng phòng và khoảng ngày khi thông tin hoặc điều kiện đã thay đổi. |
| **Đã qua ngày cần nhận** | Đưa hồ sơ lên danh sách cần xác minh lại. Mai xác nhận khoảng ngày mới nếu người đó còn cần chỗ, hoặc ghi **Hết nhu cầu** theo kết quả liên hệ. |
| **Hủy hoặc dời một lượt đã xếp từ danh sách chờ** | Giữ liên kết và lịch sử của lượt cũ. Nếu người ở còn cần chỗ, Mai xác nhận nhu cầu tiếp tục và đặt mốc liên hệ mới. Suất cũ đưa ra xét lại theo lịch cư trú đã cập nhật và điều kiện phòng thực tế. |

## 4. Diễn tập với phòng 305

1. Chiều 20/12, Bình đã trả 305. An đã đồng ý nhận 306. Linh và Hòa cùng có nhu cầu ở từ 21 đến 23/12 và chấp nhận phòng 305. Giả định Linh hoàn tất thông tin trước Hòa, còn 305 vẫn tạm ngưng và chưa xử lý xong khóa. Hùng ghi hai nhu cầu **Đang chờ**. Mai thấy lý do 305 chưa đủ điều kiện để đề nghị.
2. Ngày 21/12 lúc 11:00, Lan kiểm tra xong, Mai xác nhận nước và khóa đã đạt rồi mở lại 305. Mai thấy còn đúng một suất theo sức chứa suốt kỳ 21–23/12 và gửi đề nghị cho Linh vì Linh đứng trước. Mai ghi hạn phản hồi 12:00. Lượt của An tiếp tục theo phòng 306.
3. Nếu Linh đồng ý lúc 11:30, Mai kiểm tra lại rồi xác nhận xếp 305. Linh có đúng một lượt **Chờ nhận chỗ**, Hòa vẫn **Đang chờ**, và có thể thấy lý do suất 305 vừa được xếp.
4. Trong nhánh Linh chưa trả lời đến 12:00, Hùng ghi đề nghị hết hạn và báo Mai. Mai kiểm tra lại 305 rồi liên hệ Hòa. Nếu Linh trả lời muộn sau khi suất đã được xếp, Hùng giữ nguyên lịch đã xác nhận và trao đổi với Linh về phương án khác.

## 5. Thứ tự thực hiện và tiêu chí hoàn tất

| Chặng | Đầu ra cần có | Tiêu chí hoàn tất |
| --- | --- | --- |
| **1. Sổ nhu cầu chờ** | Ghi, lọc, bổ sung và bàn giao nhu cầu theo nơi, khoảng ngày, người phụ trách và mốc liên hệ. | Cùng một nhu cầu tra được từ khi nhận đến khi kết thúc. Phân biệt được hồ sơ thiếu thông tin, người đang chờ và lượt đã có lịch. |
| **2. Tìm phòng và đề nghị** | Từ phòng vừa mở lại hoặc từ yêu cầu đang chờ, rà các cặp phù hợp theo ngày và mức sẵn sàng. Ghi đề nghị, hạn và lần phản hồi. | Luồng 305 chọn đúng người theo quy tắc, hiện ngày không đủ suất, giữ hạn khi giao ca và xử lý được từ chối hoặc quá hạn phản hồi. |
| **3. Xác nhận xếp và chạy thử vận hành** | Chuyển nhu cầu sang lượt cư trú có liên kết, kiểm tra lại tại thời điểm xác nhận. Dùng thử một ca trong một khu vực trước khi mở rộng. | Kiểm tra được xếp thành công, suất vừa mất, gửi lại thao tác, đổi lịch sau khi xếp và truy vết lịch của An. Người điều phối biết ai cần gọi, đến giờ nào và vì sao một yêu cầu vẫn chờ. |

Trong ca dùng thử, ghi thời gian từ lúc xác nhận phòng mở lại đến đề nghị đầu tiên, số nhu cầu đến mốc liên hệ mà chưa được cập nhật, và số đề nghị phải đổi vì suất hoặc điều kiện phòng thay đổi. Dùng số đo này để chốt nhịp rà danh sách và thời hạn phản hồi phù hợp cho các ca sau.

## 6. Ca nghiệm thu đề xuất cho bản đầu

| Ca | Điều kiện ban đầu | Người thực hiện và các bước | Kết quả mong đợi |
| --- | --- | --- | --- |
| **CH-01 · Tiếp nhận trùng** | Linh đã có nhu cầu 21–23/12 và nhắn thêm qua kênh khác. | Hùng tìm theo người và kỳ ở, ghi lần liên hệ bổ sung. | Một hồ sơ nhu cầu, hai lần liên hệ, giữ mốc đủ thông tin ban đầu. |
| **CH-02 · Phòng còn điều kiện cản** | Bình đã trả 305, còn suất theo ngày và khóa chưa được xác nhận. | Mai mở danh sách Linh và Hòa, rà 305, rồi kiểm tra lại sau khi Lan kiểm tra khóa và Mai mở phòng. | Trước khi mở có lý do chưa thể đề nghị. Sau khi mở, Linh đứng trước theo mốc đủ thông tin. |
| **CH-03 · Còn chỗ ngày đầu nhưng hết ở giữa kỳ** | Phòng 305 còn một suất ngày 21 và đã đầy ngày 22, nhu cầu là 21–23. | Mai rà 305 và xem ngày vướng, sau đó kiểm tra phương án khác. | Hiện ngày 22 làm khoảng 21–23 chưa đạt. Phương án khác được tính lại trên toàn bộ kỳ. |
| **CH-04 · Đề nghị quá hạn qua giao ca** | Linh có đề nghị đến 12:00. Hùng hết ca trước mốc này. | Hùng bàn giao, Lan tiếp nhận và kiểm tra sau 12:00. Mai rà lại suất trước khi đề nghị Hòa. | Hạn 12:00 và lịch sử giữ nguyên. Đề nghị cũ hết hạn, nhu cầu của Linh vẫn có người theo dõi nếu còn hiệu lực. |
| **CH-05 · Mất suất lúc xác nhận** | Linh đã đồng ý, một lượt khác vừa chiếm suất cuối trong khoảng. | Mai xác nhận xếp, đọc lại tình trạng rồi ghi phương án tiếp theo. | Hệ thống từ chối xác nhận trùng suất. Hồ sơ Linh giữ lần đồng ý và quay về bước tìm phương án. |
| **CH-06 · Xếp thành công và gửi lại** | 305 đủ điều kiện, Linh đã đồng ý đúng hạn. | Mai xác nhận xếp rồi thử lại cùng lần xác nhận. | Một lượt **Chờ nhận chỗ** liên kết với nhu cầu. Suất được tính một lần. Lịch đã xác nhận của An ở 306 tiếp tục tra được. |
