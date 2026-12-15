# Kế hoạch bảo hành sau sửa chữa và xử lý lỗi tái phát

**Đề xuất ngày 15/12/2026** · Home Platform

Sau khi phòng đã nghiệm thu và mở lại, một sự cố tái phát cần được xử lý trên hai việc song song. Mai quyết định phòng có thể tiếp tục giao hay cần tạm ngưng. Hùng đối chiếu phạm vi sửa cũ, điều khoản bảo hành và mốc liên hệ nhà cung cấp. Ca phòng 305 nối tiếp lần sửa nước đã duyệt **390.000 đồng** và đối soát **380.000 đồng**. [Kế hoạch sửa chữa thuê ngoài và duyệt chi](2026-12-15-outsourced-repairs-and-spend-approval-business-plan.md)

Home Platform đã có thao tác mở lại việc sửa thuê ngoài sau khi nghiệm thu, tạm ngưng xếp chỗ và kiểm tra lại tình trạng phòng khi xác nhận xếp lượt. Ngày hết bảo hành ở hồ sơ đồ đạc phục vụ nhắc hạn của món đồ. Phần đề xuất bổ sung điều khoản bảo hành **theo lần sửa**, ca yêu cầu nhà cung cấp xử lý và liên kết về lần nghiệm thu, quyết định mở phòng và khoản chi gốc. [Sửa chữa thuê ngoài](../../../registry-service/src/main/java/com/home_platform/registry/work/OutsourcedRepairService.java) · [Tạm ngưng xếp chỗ](../../../registry-service/src/main/java/com/home_platform/registry/roomops/RoomSuspensionService.java) · [Danh sách chờ xếp chỗ](2026-12-15-waiting-list-for-stays-business-plan.md) · [Bảo hành đồ đạc](../specs/2026-11-25-maintenance-and-reminders-design.md)

## 1. Hồ sơ và phạm vi bản đầu

- **Điều khoản sau sửa.** Khi ghi kết quả nghiệm thu, Hùng nhập nhà cung cấp, hạng mục được bảo hành, ngày bắt đầu, ngày cuối, mốc dùng để xét hạn, cách liên hệ và căn cứ đã thỏa thuận. Ghi rõ trường hợp chưa có căn cứ hoặc nhà cung cấp xác nhận hạng mục không có bảo hành. Mai xác nhận khi phải đính chính dữ liệu đã ghi. Giữ nội dung và người xác nhận của từng lần cập nhật.
- **Ca tái phát.** Từ phản ánh hoặc lần sửa gốc, ghi giờ phát hiện, người báo, hiện trạng tại chỗ, phần công việc có thể liên quan, ảnh hưởng đến người ở và lịch nhận tới, người phụ trách và hạn cập nhật. Lưu riêng giờ liên hệ nhà cung cấp và quyết định về phạm vi nhận bảo hành.
- **Kết quả.** Mỗi ca có một việc xử lý chính, kết quả nghiệm thu và phương án về phòng. Hồ sơ giữ liên kết ngược tới lần sửa trước. Phạm vi bản đầu là theo dõi và ghi quyết định trên Home Platform, với nhân viên liên hệ nhà cung cấp và người ở qua kênh vận hành đang dùng.

## 2. Luồng xử lý và trách nhiệm

| Bước | Ai xử lý | Điều kiện chuyển bước |
| --- | --- | --- |
| **1. Tiếp nhận và rà phòng** | Hùng ghi phát hiện, mở hồ sơ sửa trước và hẹn giờ cập nhật. Lan kiểm tra vị trí rò, tình trạng nước và điều kiện giao phòng. Mai hoặc người trực được giao quyền xác nhận tạm chặn nếu hiện trạng ảnh hưởng bàn giao. | Có người phụ trách, mốc cập nhật và quyết định vận hành dựa trên hiện trạng. Nếu chưa xác định nguyên nhân, vẫn ghi nhận ảnh hưởng và rà lịch nhận liên quan. |
| **2. Chọn việc cần xử lý** | Lan so bằng chứng lần nghiệm thu trước với hiện trạng. Mai xác nhận lỗi cũ còn tồn tại hoặc phát sinh một đợt mới. | Nếu việc cũ khép nhầm hoặc chưa khắc phục dứt điểm, mở lại việc cũ và phản ánh liên quan nếu cần. Nếu lần sửa trước đã đạt và đây là đợt mới, tạo việc mới liên kết lần sửa trước. Các lời báo cùng vị trí, cùng đợt và cùng mục tiêu khắc phục dùng chung một việc chính, với lịch sử phản hồi riêng cho từng người báo. |
| **3. Xác minh bảo hành và hẹn xử lý** | Hùng đối chiếu phạm vi và mốc xét hạn, gửi chứng cứ, ghi giờ báo và hạn phản hồi. Nhà cung cấp xác nhận phần nhận bảo hành và giờ đến. Mai quyết định phương án khi nhà cung cấp chỉ nhận một phần, từ chối hoặc quá hạn phản hồi. | Hồ sơ theo dõi **Chờ xác minh → Chờ nhà cung cấp → Đang khắc phục → Chờ nghiệm thu → Đã kết thúc**. Kết quả bảo hành ghi riêng theo phạm vi nhà cung cấp xác nhận. Hùng tiếp tục ghi thời điểm liên hệ và bước tiếp theo khi đang chờ. |
| **4. Rà lượt ở và danh sách chờ** | Mai xem các đề nghị, lượt chờ nhận và người đang ở chịu ảnh hưởng. Hùng ghi lần liên hệ. Với lượt đã xếp, Mai xác nhận phương án giữ lịch, đổi phòng hoặc đổi ngày sau khi rà đủ điều kiện và thống nhất với người ở. | Đề nghị bị ảnh hưởng có lý do dừng hoặc được rút với lịch sử phản hồi. Nhu cầu còn hiệu lực về danh sách chờ và giữ mốc xếp thứ tự nếu các tiêu chí chính giữ nguyên. Lượt đã xác nhận chỉ đổi khi Mai lưu phương án tương ứng. |
| **5. Nghiệm thu, mở phòng và chốt chi** | Tùng theo dõi khắc phục. Lan kiểm tra lại tại chỗ. Mai xác nhận mở lại khi các điều kiện còn cản bàn giao đều được xử lý. Người phụ trách chi đối chiếu phần nhà cung cấp chịu và khoản mới đơn vị thực trả, nếu có. | Kết quả kiểm tra, quyết định mở phòng và kết quả bảo hành có thời điểm riêng. Khi nhà cung cấp chịu toàn bộ, ghi kết quả bảo hành trên ca và giữ tổng thực chi theo khoản đã phát sinh. Với mỗi khoản mới đơn vị chịu, ghi hoặc liên kết đúng nguồn trên việc phát sinh để đối soát một lần. |

## 3. Quy tắc cần chốt trong đợt dùng thử

| Tình huống | Quy tắc đề xuất |
| --- | --- |
| **Đúng ngày cuối bảo hành hoặc nhà cung cấp trả lời sau hạn** | Xét mốc theo điều khoản đã lưu. Nếu điều khoản dùng ngày báo nhà cung cấp, lần báo trong ngày cuối được giữ nguyên căn cứ kể cả khi nhà cung cấp phản hồi hoặc đến sửa sau đó. Khi thiếu điều khoản hoặc chứng từ, giữ trạng thái **Cần xác minh** và hẹn mốc rà. |
| **Nhà cung cấp quá hẹn, chỉ nhận một phần hoặc từ chối** | Hùng ghi căn cứ, phạm vi nhà cung cấp nhận và hạn phản hồi tiếp theo. Mai chọn chờ có thời hạn, cử người xử lý nội bộ hoặc thuê phương án khác. Phần đơn vị phải trả đi qua duyệt chi theo phạm vi và báo giá mới. |
| **Sự cố cần xử lý ngay** | Người trực ghi biện pháp tạm, thông báo người chịu trách nhiệm và cập nhật tình trạng phòng. Nếu đơn vị đã phát sinh khoản chi trước quyết định, ghi đúng số và thời điểm chứng từ rồi xử lý theo luồng đối soát ngoại lệ. |
| **Bảo hành hết hạn hoặc lỗi nằm ngoài phạm vi** | Mai ghi căn cứ kết luận và dùng luồng sửa chữa thông thường cho hạng mục phát sinh. Việc mới dẫn về lần sửa trước để người nhận ca tra được nguyên nhân và lịch sử. |
| **Mở lại việc cũ sau khi đã đối soát** | Giữ lần nghiệm thu, mức duyệt, chứng từ và quyết định đối soát đã ghi. Nếu kết quả mới hoặc chứng từ đính chính làm thay đổi căn cứ khoản cũ, giao người rà lại khoản đó và ghi lý do. Chi phí dành cho phạm vi mới có quyết định riêng trước khi giao việc, kể cả khi cùng nhà cung cấp. |

## 4. Diễn tập với phòng 305

1. **Ca gốc.** Bình đã trả 305, An có lịch đã xác nhận ở 306, Linh đứng trước Hòa trong danh sách chờ. Lan đã nghiệm thu phần nước và xác nhận khóa. Mai đã mở lại 305, sau đó ghi đối soát **380.000 đồng** theo mức duyệt cuối **390.000 đồng**.
2. **Giả định để thử.** Nhà cung cấp bảo hành phần công và đầu nối đã thay đến hết **20/01/2027**, tính hạn theo ngày báo nhà cung cấp. Sau lần mở lại và khi Linh mới có đề nghị nhận 305 cho kỳ tới, Lan phát hiện nước rỉ ở đầu nối. Mai cho tạm ngưng 305 lần nữa và giao Hùng liên hệ Linh trước mốc nhận. Hùng ghi lý do rút đề nghị. Linh tiếp tục đứng trước Hòa nếu cả hai vẫn giữ nhu cầu ban đầu. Lịch của An ở 306 tiếp tục là căn cứ bố trí.
3. **Nhánh chính.** Lan xác nhận lần nghiệm thu trước có căn cứ và đây là một đợt tái phát. Mai mở việc mới liên kết lần sửa gốc. Nhà cung cấp nhận bảo hành toàn bộ. Lan thử nước và kiểm tra các điều kiện còn cản bàn giao, Mai xác nhận mở lại rồi rà cả khoảng ở trước khi gửi đề nghị mới. Tổng thực chi ca gốc vẫn là **380.000 đồng**, với kết quả bảo hành ghi trên ca tái phát.
4. **Nhánh có chi hoặc khép nhầm.** Chạy lại từ lúc phát hiện. Nếu nhà cung cấp chỉ chịu tiền công, Mai duyệt trước phần vật tư đơn vị phải trả. Giả định duyệt và thực chi thêm **60.000 đồng** cho lần mới, báo cáo cùng phạm vi và kỳ thử có tổng thực chi **440.000 đồng**. Nếu Lan xác minh lỗi cũ chưa được khắc phục dứt điểm ở lần nghiệm thu trước, Mai mở lại việc cũ, giữ dấu vết nghiệm thu trước và ghi căn cứ rà lại. [Ca rò trở lại sau khi đã báo xong](../specs/2026-12-15-resident-reports-and-room-availability-business-design.md#uat-305-12--rò-trở-lại-sau-khi-đã-báo-xong-a4-b3)

## 5. Thứ tự thực hiện

| Chặng | Đầu ra | Tiêu chí hoàn tất |
| --- | --- | --- |
| **1. Ghi điều khoản và phân loại tái phát** | Ghi phạm vi, hạn, căn cứ bảo hành và lần liên hệ từ hồ sơ sửa. Nối phản ánh với việc cũ hoặc việc phát sinh. | Người nhận ca tra được đúng lần sửa, bằng chứng nghiệm thu và lý do mở lại hoặc tạo việc mới. |
| **2. Theo dõi nhà cung cấp và điều phối phòng** | Theo dõi người phụ trách, hạn phản hồi và lịch hẹn. Rà ảnh hưởng tới đề nghị, lượt xếp và điều kiện bàn giao. | Diễn tập được lần chặn thứ hai của 305, rút đề nghị bị ảnh hưởng, giữ thứ tự chờ và chỉ mở lại khi đủ điều kiện. |
| **3. Đối soát và chạy thử trọn ca** | Ghi kết quả bảo hành toàn phần, một phần hoặc từ chối. Liên kết chi phát sinh đúng việc và so báo cáo với Excel. | Tổng mẫu là **380.000 đồng** khi bảo hành toàn phần và **440.000 đồng** ở nhánh đơn vị chi thêm 60.000 đồng, mỗi khoản có đúng một nguồn tính. |

Trong buổi dùng thử, ghi thời gian từ lúc phát hiện tái phát đến lúc có phương án phòng, số ca quá mốc phản hồi của nhà cung cấp và số đề nghị xếp chỗ cần liên hệ lại. Các số đo dùng để chọn hạn nhắc phù hợp cho từng loại sự cố.

## 6. Ca nghiệm thu đề xuất

Mỗi ca chạy từ điều kiện ban đầu của hàng tương ứng. Những tình huống về Linh đã được xếp và Linh mới có đề nghị là hai nhánh độc lập.

| Ca | Điều kiện ban đầu | Ai thực hiện và các bước | Kết quả mong đợi |
| --- | --- | --- | --- |
| **BH-01 · Có căn cứ bảo hành** | Hồ sơ 305 có nghiệm thu và điều khoản bảo hành đầu nối. | Hùng mở hồ sơ sửa cũ, ghi ngày báo nhà cung cấp và căn cứ. Mai kiểm tra phạm vi. | Ca có liên kết lần nghiệm thu, ngày và phạm vi bảo hành, người phụ trách cùng hạn cập nhật. |
| **BH-02 · Lỗi cũ còn tồn tại** | 305 đã mở lại. Lan xác minh lần nghiệm thu trước bỏ sót dấu hiệu rò. | Lan ghi bằng chứng. Mai mở lại việc cũ và quyết định chặn lần hai. Hùng ghi bổ sung vào phản ánh liên quan. | Tra được lần đóng và lần mở lại của cùng việc, căn cứ rà lại và quyết định chặn hiện hành. |
| **BH-03 · Tái phát khi đang đề nghị phòng** | Lần sửa trước đạt. Linh đang có đề nghị 305 và Hòa đứng sau. | Mai lập việc mới liên kết, tạm ngưng 305. Hùng ghi lý do rút đề nghị và hẹn Linh cập nhật. Khi đủ điều kiện, Mai rà lại toàn bộ kỳ ở. | Trong thời gian chặn, xác nhận xếp 305 bị từ chối. Lịch sử đề nghị giữ nguyên và Linh vẫn đứng trước Hòa khi cả hai giữ tiêu chí cũ. |
| **BH-04 · Lượt đã xếp** | Linh đã được xếp 305, An đã được xếp 306. | Mai xem ảnh hưởng, Hùng trao đổi với Linh. Mai kiểm tra cả kỳ ở của phương án thay thế trước khi lưu lựa chọn đã thống nhất. | Linh có một lượt với lịch sử điều phối. Lượt của An tiếp tục ở 306. |
| **BH-05 · Báo đúng hạn, xử lý sau hạn** | Điều khoản tính theo ngày báo. Hùng báo vào ngày cuối và nhà cung cấp trả lời hôm sau. | Hùng lưu mốc báo và phản hồi. Mai kiểm tra căn cứ. Chạy thêm nhánh thiếu điều khoản để thử yêu cầu xác minh. | Phạm vi xét bảo hành dựa trên ngày báo đã ghi. Nhánh thiếu căn cứ hiện người xác minh và hạn cập nhật. |
| **BH-06 · Bảo hành toàn phần** | Nhà cung cấp nhận cả công và vật tư. Khoản gốc đã đối soát 380.000 đồng. | Lan nghiệm thu lại. Mai mở 305 khi đủ điều kiện. Người phụ trách chi kiểm tra báo cáo và Excel dưới cùng bộ lọc. | Ca bảo hành hoàn tất, thực chi tổng cộng 380.000 đồng. |
| **BH-07 · Bảo hành một phần hoặc từ chối** | Nhà cung cấp chỉ chịu công hoặc có văn bản từ chối. | Hùng ghi phạm vi được nhận và căn cứ. Mai duyệt phương án có chi mới. Người phụ trách chi ghi hoặc liên kết khoản thực trả. | Tra được hai quyết định và hai nguồn chi riêng khi có chi mới. Với vật tư 60.000 đồng đã chi trong mẫu, tổng thực chi là 440.000 đồng. |
| **BH-08 · Hai người báo cùng đợt và còn chặn khác** | Hùng và Lan cùng nhận tin về một đầu nối. Tầng vẫn có chặn đường nước chung. | Mai xác minh trùng, giữ một việc chính. Lan nghiệm thu đầu nối. Mai thử mở 305 khi chặn tầng còn áp dụng. | Có một việc chính và đủ lịch sử nguồn báo. Phòng tiếp tục bị chặn bởi lý do của tầng. |
