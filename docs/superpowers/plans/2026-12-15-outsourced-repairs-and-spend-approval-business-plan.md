# Kế hoạch sửa chữa thuê ngoài và duyệt chi

**Đề xuất ngày 15/12/2026** · Home Platform

Khi một việc sửa chữa cần thuê ngoài, người điều phối theo dõi từ lúc lấy báo giá, duyệt phạm vi và mức chi, đến lúc nghiệm thu và đối soát. Mỗi quyết định gắn với việc sửa đang có để tra được ai duyệt, đã đồng ý cho làm gì, phòng khi nào đủ điều kiện mở lại và chi phí cuối cùng được ghi ở đâu.

Home Platform đã có **Dự toán**, **Chi thực tế**, liên kết khoản bảo trì, ảnh chứng từ và báo cáo **Đối soát chi phí** có xuất Excel. Phần đề xuất bổ sung báo giá theo từng lần, quyết định duyệt trước khi đặt sửa, ghi nhận phát sinh và căn cứ nghiệm thu. Kết quả chi tiếp tục đi vào báo cáo hiện có. [Chi phí xử lý](../../../frontend/src/features/work/WorkCostPanel.tsx) · [Đối soát chi phí](../../../frontend/src/features/costs/components/CostReconciliationView.tsx) · [Kế hoạch Danh sách chờ xếp chỗ](./2026-12-15-waiting-list-for-stays-business-plan.md)

## 1. Phạm vi bản đầu

- Mở hồ sơ thuê ngoài từ một **Việc cần làm** gắn phòng hoặc tài sản. Ghi nhà cung cấp, người và kênh liên hệ, việc cần khảo sát, lịch hẹn, báo giá đã nhận và căn cứ quyết định. Có thể ghi nhiều báo giá hoặc phiên bản báo giá, với một phương án được chọn cho mỗi lần giao việc.
- Duyệt phạm vi và **mức chi tối đa** trước khi xác nhận đặt sửa. Người có thẩm quyền xét phần công, vật tư, vận chuyển và các khoản bao gồm trong giá để so sánh trên cùng cơ sở. Hạn mức và người được quyền duyệt áp dụng theo quy định của đơn vị. Các số tiền trong ca 305 dùng để minh họa.
- Theo dõi một khoản chi cuối mỗi việc ở bản đầu. Nếu phiếu bảo trì đã ghi khoản đó thì liên kết phiếu. Nếu chưa có phiếu thì ghi chi trực tiếp trên việc. Các ca có nhiều đợt thanh toán hoặc nhiều bên cùng tính chi đi qua quy trình xử lý ngoại lệ của đơn vị.

## 2. Ai xử lý và khi nào chuyển bước

| Bước | Người chịu trách nhiệm | Kết quả chuyển bước |
| --- | --- | --- |
| **1. Xác nhận cần thuê ngoài** | Tùng kiểm tra sự cố và đề xuất phạm vi cần khảo sát. Mai chỉ định người theo dõi và mốc cần xong. | Việc sửa có yêu cầu rõ, điều kiện nghiệm thu và mốc cập nhật tiếp theo. Nếu sự cố cản nhận phòng, quyết định tạm ngưng và các lịch bị ảnh hưởng được theo dõi từ cùng việc. |
| **2. Nhận và chọn báo giá** | Hùng hoặc người được giao ghi nhà cung cấp, phiên bản báo giá, phạm vi, số tiền, ngày hiệu lực và lịch dự kiến. Mai chọn phương án và ghi lý do. | Báo giá đã chọn chuyển **Chờ duyệt**. Khi sửa báo giá, giữ bản trước để đối chiếu. |
| **3. Duyệt và đặt sửa** | Mai hoặc người có thẩm quyền duyệt đúng phiên bản, mức tối đa và điều kiện. Hùng xác nhận lịch với nhà cung cấp. | Có quyết định duyệt hợp lệ và có lịch đã thống nhất thì chuyển **Đã đặt sửa**. Đề nghị duyệt và lịch hẹn được theo dõi bằng hai mốc riêng. |
| **4. Theo dõi thực hiện và phát sinh** | Hùng ghi giờ đến, tiến độ và lần liên hệ. Khi phát sinh, nhà cung cấp giải thích phạm vi, giá và ảnh hưởng lịch. Người có thẩm quyền xác nhận thay đổi. | Phần ngoài phạm vi đã duyệt hoặc vượt mức tối đa chờ quyết định mới trước khi giao thêm. Phần đã duyệt có thể tiếp tục nếu thực hiện độc lập được. |
| **5. Kiểm tra và nghiệm thu** | Nhà cung cấp báo hoàn tất. Lan kiểm tra tại chỗ theo phạm vi đã giao và ghi phần đạt, phần cần làm lại. Mai quyết định mở lại phòng khi đủ các điều kiện bàn giao. | Việc có kết quả **Nghiệm thu đạt** hoặc **Yêu cầu làm lại**. Chỉ công bố 305 có thể xếp khi quyết định tạm ngưng đã được xử lý và các điều kiện bàn giao khác đã đạt. |
| **6. Ghi chi và đối soát** | Người phụ trách chi ghi số tiền, ngày chi và chứng từ. Mai hoặc người được giao rà khoản thực tế với mức đã duyệt và kết quả nghiệm thu. | Có một khoản chi theo đường trực tiếp hoặc liên kết bảo trì. Nếu chứng từ đến sau, việc sửa vẫn có kết quả nghiệm thu và phần chi hiện **Chờ chứng từ** cho người đang theo dõi. |

## 3. Quy tắc cần thống nhất khi dùng thử

**Tách bốn mốc tiền.** Dự toán là con số ước tính nội bộ. Báo giá là đề nghị của nhà cung cấp theo từng phiên bản. Mức đã duyệt là số tiền tối đa có hiệu lực cho phạm vi được giao. Chi thực tế là khoản có căn cứ ghi nhận để đối soát. Ví dụ dự toán **300.000 đồng**, báo giá và mức duyệt ban đầu **320.000 đồng**, mức duyệt bổ sung **390.000 đồng**, chi thực tế cuối cùng **380.000 đồng**. Mức duyệt mới **390.000 đồng** là tổng hạn mức có hiệu lực. Lịch sử giữ lần duyệt **320.000 đồng** và lý do tăng thêm **70.000 đồng**. Báo cáo dùng mức duyệt để so sánh và cộng **380.000 đồng** vào tổng chi thực tế đúng một lần.

| Ngoại lệ | Cách xử lý đề xuất |
| --- | --- |
| **Báo giá hết hiệu lực hoặc đổi nhà cung cấp** | Giữ quyền truy vết báo giá và lần duyệt cũ. Xác minh tình trạng lịch đã đặt, chọn phương án mới, xin duyệt đúng báo giá mới và cập nhật các lượt có thể bị ảnh hưởng. |
| **Cần làm ngay để hạn chế ảnh hưởng** | Người trực ghi biện pháp tạm theo quy định vận hành và báo người có thẩm quyền. Việc sửa thuê ngoài tiếp tục theo mức đã duyệt hoặc quyết định ngoại lệ có người duyệt, phạm vi, số tiền và lý do. Nếu công việc đã phát sinh trước khi có quyết định, ghi sự việc thực tế và đưa phần chi vào đối soát ngoại lệ. |
| **Phát sinh vật tư hoặc đổi phạm vi** | Ghi phần đã làm, phần đề nghị thêm và tổng mức mới. Nếu vật tư phát sinh có thể tách, giữ phần đã giao và chờ duyệt riêng phần thêm. Nếu phải dừng cả việc, người theo dõi cập nhật giờ dự kiến và Mai rà lịch phòng. |
| **Nhà cung cấp trễ hẹn hoặc phải làm lại** | Giữ lịch hẹn gốc, ghi giờ hẹn mới, người liên hệ và ảnh hưởng đến ngày mở phòng. Lan ghi tiêu chí chưa đạt và lịch kiểm tra lại. Phòng tiếp tục chờ xử lý nếu điều kiện đó còn cản bàn giao. |
| **Chi thực tế lệch báo giá hoặc mức duyệt** | Đối chiếu phạm vi, phiên bản báo giá, quyết định duyệt và chứng từ. Nếu khoản vượt đã chi, ghi đúng số thực tế và đánh dấu **Vượt mức duyệt** để xử lý. Nếu khoản đang tranh chấp, giữ phần chênh lệch ở trạng thái cần đối chiếu với người phụ trách và hạn xử lý. |
| **Cùng khoản đã ghi ở việc và phiếu bảo trì** | Đối chiếu chứng từ, việc và tài sản. Chọn bản ghi chi chính rồi liên kết từ hồ sơ còn lại. Tổng Chi phí và Excel đối soát chỉ cộng một lần. Nếu cần đính chính khoản đã ghi, giữ căn cứ và lịch sử số tiền trước khi sửa. |

## 4. Diễn tập với phòng 305

Đây là nhánh diễn tập trong đó Tùng xác minh việc rò nước ở 305 cần thuê ngoài. Bình vẫn trả 305 ngày 20/12 và An đã được xếp sang 306 theo kịch bản trước. Linh và Hòa vẫn đang chờ một suất ở 305.

1. **Ngày 20/12.** Hùng nhận báo giá thay đoạn ống tại 305 với tổng **320.000 đồng**. Mai có thẩm quyền trong giả định của ca thử, duyệt đúng báo giá và đặt lịch sáng 21/12. Hùng ghi giờ hẹn lên cùng việc sửa nước.
2. **Sáng 21/12.** Khi khảo sát lại, thợ đề nghị thêm một đầu nối với tổng chi phí mới **390.000 đồng**. Hùng ghi phần phát sinh và giữ báo giá **320.000 đồng** để đối chiếu. Mai duyệt mức mới rồi xác nhận cho làm thêm. Nếu Mai giữ mức cũ, Hùng thống nhất lại phạm vi có thể thực hiện và báo thời điểm cập nhật cho Mai.
3. **Trước khi mở phòng.** Lan kiểm tra hết rò nước. Mai đối chiếu thêm kết quả xử lý khóa của 305 rồi xác nhận mở lại. Từ mốc này Mai mới rà Linh và Hòa theo Danh sách chờ. Nếu lần kiểm tra nước thất bại, Lan ghi yêu cầu làm lại. Mai rà mốc liên hệ Linh và Hòa theo lịch sửa mới. An vẫn theo lượt đã xác nhận ở 306.
4. **Khi có chứng từ.** Người phụ trách ghi chi **380.000 đồng** và liên kết đúng nguồn. Báo cáo đối soát nhìn được dự toán, mức duyệt đang có hiệu lực và số chi. Nếu chứng từ đến sau khi đã mở 305, phần chi tiếp tục được theo dõi theo hạn và người phụ trách riêng.

## 5. Thứ tự thực hiện

| Chặng | Đầu ra cần có | Điều kiện hoàn tất |
| --- | --- | --- |
| **1. Báo giá và duyệt đặt sửa** | Từ một việc đang có, ghi nhà cung cấp, báo giá theo phiên bản, phương án chọn, người duyệt, hạn mức và lịch hẹn. | Người nhận ca đọc được phiên bản đang có hiệu lực, phạm vi được giao và người cần quyết định tiếp theo. |
| **2. Phát sinh, nghiệm thu và lịch phòng** | Ghi đề nghị thay đổi, duyệt bổ sung, trễ hẹn, kết quả kiểm tra và yêu cầu làm lại. Nối kết quả với điều kiện bàn giao và danh sách chờ. | Phát sinh tra được theo lịch sử. 305 chỉ được mở khi các điều kiện cản đã được xác nhận. Lượt ở 306 và thứ tự chờ của Linh, Hòa có thể đối chiếu được. |
| **3. Chi thực tế và đối soát** | Dùng lại nguồn chi hiện có, đối chiếu mức duyệt với khoản đã chi, cho thấy chênh lệch và tình trạng chứng từ. Kiểm tra cùng bộ lọc trên màn hình và Excel. | Một khoản chỉ xuất hiện một lần trong tổng chi. Từ dòng đối soát mở được lần duyệt, việc sửa và căn cứ chi. Chạy thử một hồ sơ thuê ngoài từ đầu đến cuối trong một ca mẫu. |

Trong đợt dùng thử, theo dõi thời gian từ lúc có đủ báo giá đến khi đặt được lịch, số lần phải xin duyệt bổ sung và số việc đã nghiệm thu còn chờ đối soát. Đơn vị có thể dùng kết quả này để xác định mốc duyệt và mốc nhắc chứng từ phù hợp.

## 6. Ca nghiệm thu đề xuất

| Ca | Điều kiện ban đầu | Người thực hiện và các bước | Kết quả mong đợi |
| --- | --- | --- | --- |
| **TH-01 · Duyệt và đặt lịch đúng phiên bản** | Có việc sửa nước 305 và báo giá còn hiệu lực. | Hùng ghi báo giá, Mai duyệt, Hùng xác nhận lịch. | Tra được nhà cung cấp, phạm vi, số tiền, người duyệt và giờ hẹn. Hồ sơ nhận đúng phiên bản đã chọn. |
| **TH-02 · Phát sinh vượt mức đã duyệt** | Mức đang duyệt là 320.000 đồng, nhà cung cấp đề nghị tổng 390.000 đồng. | Hùng ghi đề nghị thêm. Thử nhánh Mai duyệt và nhánh Mai giữ mức cũ. | Chỉ nhánh có quyết định mới được giao thêm. Lịch sử vẫn có mức 320.000 đồng. Mức đang hiệu lực là một số tổng, khớp quyết định mới nhất. |
| **TH-03 · Đổi nhà cung cấp sau khi duyệt** | Nhà cung cấp đã chọn rút lịch. | Hùng ghi lần hủy, lấy phương án khác. Mai rà lại báo giá và duyệt trước khi đặt lịch mới. | Tra được hai phương án, hai căn cứ và lịch mới. Quyết định có hiệu lực gắn với nhà cung cấp và báo giá được chọn cho lịch mới. |
| **TH-04 · Kiểm tra chưa đạt và ảnh hưởng tới lịch nhận** | Thợ báo xong, Lan vẫn thấy rò, Linh và Hòa đang chờ 305. | Lan ghi phần chưa đạt, Mai hẹn sửa lại, Hùng cập nhật mốc liên hệ. Thử lại sau khi nghiệm thu đạt và khóa được xác nhận. | 305 giữ chặn ở nhánh chưa đạt. Khi đủ điều kiện, Mai mở lại và rà đúng danh sách chờ. Lượt An ở 306 tra được theo lịch đã xác nhận. |
| **TH-05 · Chứng từ về sau hoặc chi bị lệch** | Phòng đã nghiệm thu, chứng từ đến muộn và số tiền vượt mức duyệt. | Người phụ trách ghi đúng khoản thực tế, Mai đối chiếu và ghi người xử lý chênh lệch. | Việc sửa và trạng thái phòng phản ánh kết quả thực tế. Phần chi còn hiển thị ngoại lệ, căn cứ và người theo dõi. |
| **TH-06 · Đối soát một khoản đã ghi bảo trì** | Khoản 380.000 đồng đã có trong nhật ký bảo trì. | Người phụ trách liên kết từ việc sửa rồi so sánh màn Chi phí với Excel dưới cùng bộ lọc. | Cùng một khoản được tính một lần. Tra được phiên bản duyệt, kết quả nghiệm thu và nguồn chi đã dùng. |
