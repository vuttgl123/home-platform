# Đợt 15 · Kiểm kê đồ đạc tại chỗ bằng QR

Ngày 09/12/2026 · Đề xuất nghiệp vụ chi tiết

Sau khi Bình chuyển từ phòng 201 sang 305 ngày 19/12 và trả phòng 305 ngày 20/12, Mai tổ chức kiểm kê sáng 21/12. Phạm vi gồm đồ đạc được quản lý tại hai phòng. Kết quả kiểm kê cần trả lời món nào đã thấy, số lượng và tình trạng thực tế, vị trí đang đặt, và chênh lệch nào còn cần xử lý. [Tình huống của Bình ở Đợt 13](2026-12-09-residency-handover-business-design.md#luồng-chính-của-bình) · [Việc cần làm ở Đợt 14](2026-12-09-active-todos-business-design.md)

## 1. Ai thực hiện

| Vai trò | Trách nhiệm trong lượt kiểm kê của Bình |
| --- | --- |
| **Mai · Quản lý địa điểm** | Mở đợt kiểm kê, chọn hai phòng, thời điểm đối chiếu và người thực hiện. Duyệt kết quả, xác định việc cần xử lý, giao người và hạn. Xác nhận phòng đủ điều kiện bàn giao sau khi mọi vướng mắc ảnh hưởng lượt tiếp theo đã được xử lý. |
| **Lan · Người kiểm kê** | Đến từng phòng, nhận diện món bằng tem hoặc đối chiếu thủ công, ghi số lượng, tình trạng, vị trí thực tế, ngày kiểm tra và căn cứ nếu có chênh lệch. Nộp kết quả để Mai đối chiếu. |
| **Hùng · Người nắm tình trạng phòng 201** | Kiểm tra các lần bàn giao, chuyển đồ và vị trí dự kiến ở phòng 201. Phối hợp đưa món về chỗ cũ hoặc xác minh căn cứ điều chuyển. |
| **Tùng · Người xử lý kỹ thuật** | Kiểm tra món hỏng hoặc xử lý khóa theo việc Mai giao. Ghi kết quả để người được giao kiểm tra hoặc Mai xác nhận. |
| **Bình · Người phối hợp xác minh** | Cung cấp thông tin món đã trả hoặc đã di chuyển trong thời gian ở nếu cần. Việc thu hồi, sửa hoặc điều chuyển vẫn do người vận hành được phân công theo dõi. |

## 2. QR xác nhận được gì

| Thao tác | Điều xác định được | Người kiểm kê xác nhận tại chỗ |
| --- | --- | --- |
| Quét **tem phòng** | Nhận diện hồ sơ phòng và phạm vi kiểm đang đứng. | Đối chiếu biển phòng, chọn đúng địa điểm kiểm. Mỗi khi chuyển phòng, xác nhận lại phòng thực tế trước khi ghi các món tiếp theo. |
| Quét **tem món đồ** | Nhận diện hồ sơ món để xem tên, mã, nơi đang ghi nhận và số lượng dự kiến. | Đối chiếu tem với vật đang cầm hoặc đang nhìn thấy. Sau đó ghi số lượng thực tế, tình trạng và nơi đang đặt. Một lần quét thành công chỉ ghi nhận nhận diện. Món được tính đã kiểm sau khi người kiểm kê xác nhận kết quả. |
| Một hồ sơ có **nhiều đơn vị** | Tem nhận diện hồ sơ của cả nhóm, chẳng hạn sáu ghế. | Đếm từng đơn vị và ghi số lượng theo vị trí thực tế. Quét lặp cùng tem chỉ để tra lại hồ sơ. Khi nhóm bị chia giữa hai phòng, ghi số thực thấy ở từng phòng. |
| Tem rách, mã cũ hoặc có dấu hiệu dán nhầm | Có thể cần tra bằng mã hiện hành, mô tả, số nhận dạng hoặc đối chiếu với người phụ trách. | Nếu mã mở hồ sơ khác vật đang thấy, ghi nghi vấn về tem và xác minh cả hai hồ sơ liên quan. Khi đủ căn cứ, xác nhận thủ công và ghi cách nhận diện. Nếu còn nghi ngờ, ghi **Chưa xác minh**. Mai xác nhận đúng hồ sơ trước khi cho sửa vị trí dán hoặc in lại tem. |

Biên bản kiểm kê ghi **đã thấy ở đâu, bao nhiêu đơn vị, tình trạng gì, lúc nào và ai kiểm tra**. Thao tác kiểm kê giữ nguyên thông tin hồ sơ đồ đạc cho tới khi Mai xác nhận thao tác cần thực hiện, chẳng hạn điều chuyển hoặc cập nhật tình trạng. Khi có mã mới, dùng tem tương ứng với mã đang áp dụng. [Quy tắc mã địa điểm và đồ đạc](2026-11-16-auto-codes-design.md) · [Lộ trình Đợt 15](2026-11-20-roadmap-design.md#đợt-15-tem-mã-qr-và-dùng-trên-điện-thoại)

## 3. Trình tự kiểm kê

1. **Mở lượt kiểm.** Mai xác định hai phòng cần kiểm, thời điểm lấy danh sách dự kiến, món đang ghi nhận tại từng phòng và số lượng. Xem các biên bản nhận, trả và việc còn mở có thể giải thích sai lệch. Với phòng 305, đã có việc xử lý chìa và thu hồi ấm từ ngày 20/12.
2. **Kiểm tại phòng.** Lan xác nhận phòng thực tế, tìm từng món và ghi số lượng, tình trạng. Nếu thấy món dự kiến ở phòng 201 tại phòng 305, ghi nơi thực thấy là 305. Nếu phòng chưa được tiếp cận hoặc chưa kiểm xong, để **Chưa kiểm**. Nếu đã kiểm nhưng chưa chắc món hoặc nguồn gốc, ghi **Chưa xác minh**.
3. **Đối chiếu trước khi kết luận.** Lan và Hùng xác minh trường hợp đang sửa, thực tế đã chuyển sang phòng khác hoặc đã trả sau thời điểm lấy danh sách. Giữ danh sách đầu buổi và thời điểm thực thấy để Mai đối chiếu với lần điều chuyển đã thực hiện, có xác nhận. Kế hoạch chuyển chưa thực hiện chưa đủ căn cứ xác nhận vị trí mới. Món vắng mặt có lý do đã xác minh, như đang gửi sửa theo ghi nhận, được ghi đúng lý do và đối chiếu với việc liên quan. Nếu cùng món xuất hiện ở hai lần kiểm do di chuyển giữa buổi, dùng thời điểm quan sát và ghi nhận di chuyển để chốt kết quả mà không cộng trùng.
4. **Xác nhận kết quả.** Mai xác nhận các mục đã đủ căn cứ. Những phòng hoặc món chưa kiểm và những điểm chưa xác minh được ghi rõ để kiểm lại. Kết quả đã xác nhận chỉ thay đổi bằng đính chính có người ghi, thời điểm và căn cứ. Nếu phát hiện vấn đề cản giao phòng, Mai có thể xác nhận và giao xử lý ngay mục đó trong khi các mục khác vẫn chờ đối chiếu.

## 4. Khi nào phát sinh việc ở Đợt 14

| Phát hiện | Điều kiện xác nhận và phát sinh việc | Người xử lý và kết quả để đóng |
| --- | --- | --- |
| **Thiếu đồ** | Đã kiểm đúng vùng cần tìm, đối chiếu số lượng, biên bản và các nơi đồ có thể đã tới. Mai xác nhận còn thiếu và cần xử lý. Nếu cùng món và cùng vụ việc đã được theo dõi, bổ sung kết quả kiểm kê vào việc đang mở. Số còn thiếu có thể giảm khi tìm lại được một phần. | Mai giao người phụ trách tìm hoặc thu hồi, ấn định hạn. Việc đóng khi nhận lại đủ, có phương án thay thế đã xác nhận hoặc có kết luận có căn cứ. Món chưa được kiểm thực tế hoặc phòng chưa tiếp cận vẫn là **Chưa kiểm**. |
| **Đồ hỏng** | Lan đã nhận diện đúng món, xác nhận có mặt và ghi triệu chứng hoặc tình trạng nhìn thấy. Sau khi Mai xác nhận cần kiểm tra hoặc sửa, phát sinh việc cho lần hỏng đó. Nếu đang có việc xử lý cùng lần hỏng, bổ sung bằng chứng vào việc đang mở. | Tùng hoặc người được giao kiểm tra, sửa hoặc ghi phương án thay thế. Người được giao xác nhận kết quả trước khi đóng. Mai đánh dấu **Cần chuẩn bị** và ưu tiên việc nếu đồ hỏng ảnh hưởng việc giao phòng. |
| **Sai vị trí** | Xác minh đúng món, đúng phòng dự kiến, đúng phòng thực thấy và đối chiếu các lần di chuyển đã có. Nếu vẫn lệch và chưa có lý do phù hợp, tạo một việc xử lý sai vị trí. Món đã thấy ở 305 được ghi là ở 305, nên không phát sinh thêm việc thiếu món đó ở 201. | Mai giao Hùng hoặc người quản lý đồ xác minh và đưa về đúng chỗ, hoặc xác nhận điều chuyển. Đóng khi đã kiểm tra món về lại chỗ hoặc đã xác nhận vị trí mới trong hồ sơ. |
| **Chưa kiểm, chưa xác minh hoặc thấy đồ chưa rõ hồ sơ** | Giữ kết quả chờ xác minh. Có thể tạo việc tự giao để tra cứu hoặc quay lại kiểm nếu cần. Việc thiếu, hỏng hoặc sai vị trí chỉ phát sinh khi có căn cứ tương ứng. | Người kiểm kê hoặc đầu mối được Mai giao xác minh. Nếu sau đó xác nhận có chênh lệch, ghi kết quả và dùng việc đang theo dõi nếu cùng mục tiêu xử lý. |

Khi Mai xác nhận chênh lệch cần xử lý, việc mới hiện **Cần làm** với người phụ trách và hạn. Mai giữ đầu mối nếu chưa giao người hoặc chưa ấn định hạn. Một chênh lệch lặp lại qua lần kiểm kê sau vẫn dùng việc đang mở nếu cùng sự việc. Nếu việc trước đã đóng nhầm, Mai mở lại cùng việc, ghi căn cứ và giữ lịch sử theo Đợt 14. Nếu việc trước đã xử lý đúng và lần kiểm này phát hiện sự cố mới, ghi một việc mới. Trường hợp một món vừa hỏng vừa sai vị trí, ghi đủ hai chênh lệch. Nếu cần hai hành động có người phụ trách hoặc điều kiện đóng khác nhau, có thể giao hai việc liên quan.

## 5. Áp dụng vào hai phòng của Bình

| Mốc hoặc phát hiện | Ghi nhận kiểm kê | Kết quả ở Đợt 14 |
| --- | --- | --- |
| **21/12 · Vẫn thiếu một chìa tại 305** | Lan đối chiếu biên bản trả 20/12 và kết quả kiểm tại phòng. Chìa có thể đối chiếu bằng danh sách và số lượng bàn giao dù chưa có tem riêng. | Bổ sung bằng chứng vào việc xử lý khóa đã giao Tùng. Khi Tùng xử lý và Mai kiểm tra xong, việc khóa đóng theo kết quả. |
| **21/12 · Vẫn chưa thấy ấm** | Lan xác nhận hiện chưa có ấm tại 305 và đối chiếu với mục thiếu đã ghi lúc Bình trả phòng. | Bổ sung kết quả kiểm kê vào việc thu hồi ấm của Lan, giữ hạn 22/12. Ngày 22 Bình trả ấm, Lan xác nhận đồ thực nhận và Mai đóng việc. Phiếu kiểm ngày 21 vẫn phản ánh tình trạng lúc kiểm. |
| **21/12 · Thấy quạt dự phòng ở 305 nhưng không chạy** | Ví dụ bổ sung cho lần kiểm. Lan quét tem quạt, ghi **có mặt, số lượng 1, không chạy**. Mai xác nhận cần kiểm tra. | Tạo việc kiểm tra quạt giao Tùng nếu đây là lần hỏng mới. Quạt dự phòng chỉ cản bàn giao nếu Mai xác nhận nó là điều kiện cần của lượt kế tiếp. |
| **21/12 · Thấy đèn bàn của 201 tại 305** | Ví dụ bổ sung cho lần kiểm. Lan xác nhận phòng 305, quét tem đèn và ghi nơi thực thấy. Hùng đối chiếu, Mai xác nhận chưa có lần điều chuyển phù hợp. | Tạo một việc **Sai vị trí** cho Hùng. Mai quyết định đưa đèn về 201 hoặc xác nhận chuyển sang 305. Chốt kết quả sau khi kiểm tra lại nơi đặt hoặc hồ sơ điều chuyển. |

## 6. Checklist nghiệm thu nghiệp vụ

Mai mở lượt kiểm sáng 21/12 cho phòng 201 và 305. Lan kiểm tại chỗ, Hùng đối chiếu lịch sử phòng 201 và Mai xác nhận chênh lệch. Mỗi mục đạt khi tra được kết quả quan sát hoặc lý do chưa thể xác nhận, người kiểm, căn cứ và việc xử lý tương ứng nếu có. Các ca ngoại lệ chạy từ mốc liên quan của luồng chính.

### Luồng kiểm kê hai phòng của Bình

- [ ] **Xác định đúng phòng và phạm vi.** Mai chọn phòng 201 và 305, ghi thời điểm lấy danh sách dự kiến. Lan quét tem phòng, đối chiếu với biển phòng và xác nhận nơi đang kiểm. Khi sang phòng khác, Lan xác nhận lại vị trí trước khi ghi các món tiếp theo.
- [ ] **Xác nhận một món tại chỗ.** Lan quét tem để tra hồ sơ rồi xác nhận số lượng thực tế, tình trạng và nơi đặt. Mốc kiểm kê ghi nhận người kiểm và thời điểm. Món chỉ được tính là đã kiểm sau khi có kết quả quan sát được xác nhận.
- [ ] **Phòng hoặc món chưa được kiểm.** Nếu Lan chưa thể vào một phòng hoặc chưa kiểm xong một món, giữ **Chưa kiểm** và ghi phạm vi còn lại. Nếu đã thấy vật nhưng chưa xác minh đúng hồ sơ, giữ **Chưa xác minh**. Việc thu hồi đồ thiếu chỉ phát sinh khi Mai đã đủ căn cứ xác nhận thiếu.
- [ ] **Đối chiếu chìa và ấm còn thiếu ở phòng 305.** Lan đối chiếu với biên bản trả phòng ngày 20. Ghi nhận ngày 21 được bổ sung vào việc khóa của Tùng và việc thu hồi ấm của Lan. Ngày 22 Bình trả ấm, Lan đối chiếu và Mai xác nhận kết quả. Phiếu ngày 21 vẫn phản ánh tình trạng thiếu tại thời điểm kiểm.
- [ ] **Thấy quạt dự phòng ở 305 nhưng quạt hỏng.** Lan ghi quạt có mặt, số lượng một và tình trạng đã kiểm. Nếu Mai xác nhận đây là lần hỏng mới, giao Tùng kiểm tra hoặc sửa. Nếu quạt là điều kiện cần để giao phòng, Mai đánh dấu **Cần chuẩn bị** và nâng ưu tiên việc xử lý cho tới khi đủ điều kiện bàn giao.
- [ ] **Thấy đèn của 201 ở phòng 305.** Lan xác nhận đúng đèn và nơi thực thấy. Hùng kiểm tra lịch sử điều chuyển. Nếu Mai xác nhận chưa có lần điều chuyển phù hợp, phát sinh một việc **Sai vị trí** cho Hùng và đèn được tính là đã tìm thấy ở 305. Đóng việc khi đã kiểm tra đèn về 201 hoặc sau khi Mai xác nhận điều chuyển và cập nhật nơi đặt mới.

### Ngoại lệ 1 · Tem QR hỏng hoặc dán nhầm

- [ ] **Tem món bị rách nhưng có căn cứ nhận diện.** Lan đối chiếu mã ghi trên vật, thông tin nhận dạng hoặc biên bản để xác nhận đúng món. Lan ghi cách kiểm thủ công cùng số lượng, tình trạng và nơi thực thấy. Món được tính đã kiểm. Mai quyết định in lại đúng tem theo hồ sơ và mã đang có hiệu lực.
- [ ] **Tem rách hoặc mã cũ và chưa xác minh được món.** Lan ghi **Chưa xác minh**, mô tả vật và nơi thực thấy. Mai giao người kiểm lại nếu cần. Các hồ sơ có khả năng liên quan tiếp tục chờ đối chiếu. Chênh lệch đồ thiếu hoặc sai vị trí chỉ được xác nhận sau khi đủ căn cứ.
- [ ] **Tem món quét được nhưng dán trên vật khác.** Nếu quạt ở 305 mang tem mở hồ sơ đèn bàn của 201, Lan ghi nghi vấn dán nhầm và đối chiếu riêng quạt, đèn. Lượt quét đó chưa xác nhận đèn có mặt ở 305 hay thất lạc ở 201. Khi đã xác minh đúng từng món, Mai cho sửa tem và xác nhận lại các kết quả quan sát liên quan.
- [ ] **Tem phòng dẫn tới hồ sơ phòng khác.** Nếu Lan đứng tại 305 nhưng tem mở hồ sơ 201, Lan dừng xác nhận kết quả theo phòng 201 và đối chiếu lại biển phòng, kế hoạch kiểm và người phụ trách. Sau xác minh, ghi đồ vào phòng thực tế. Nếu đã ghi nhầm, đính chính kết quả có căn cứ và sửa cách nhận diện phòng trước khi tiếp tục.

### Ngoại lệ 2 · Quét lặp cùng một tem

- [ ] **Quét lại tem của cùng một món.** Lan đã xác nhận một đèn tại 305 rồi quét lại tem để xem hồ sơ hoặc bổ sung ghi chú. Kết quả vẫn là một đèn đã kiểm tại 305. Nếu đếm lại cho kết quả khác, Lan cập nhật số đã xác nhận và ghi căn cứ thay đổi.
- [ ] **Một tem đại diện cho sáu ghế ở hai phòng.** Lan đếm bốn ghế ở 201 và Hùng xác minh hai ghế cùng nhóm ở 305. Sau đối chiếu ghi đủ sáu đơn vị, trong đó hai ở vị trí khác nếu chưa có điều chuyển được xác nhận. Kết quả theo số thực đếm ở mỗi phòng, kể cả khi cả hai người cùng quét tem nhóm.
- [ ] **Cùng một món được nhìn thấy ở hai phòng trong cùng buổi.** Nếu đèn đã được chuyển giữa hai lần quan sát, Lan và Hùng đối chiếu thời điểm cũng như ghi nhận di chuyển. Kết quả xác nhận chỉ tính một đèn, giữ lịch sử các nơi đã quan sát và xác định nơi đặt tại mốc chốt.
- [ ] **Hai vật được quản lý riêng mang cùng một mã.** Lan ghi nghi vấn sai tem và kiểm nhận dạng từng vật. Kết quả của hồ sơ mà mã trỏ tới chưa được tăng thêm do vật thứ hai. Sau khi Mai xác nhận hai hồ sơ đúng, Lan ghi kết quả riêng từng món và Mai xác nhận xử lý tem nhầm.

### Ngoại lệ 3 · Chênh lệch đã có việc ở Đợt 14

- [ ] **Cùng sự việc vẫn còn mở.** Lần kiểm ngày 21 phát hiện cùng chiếc chìa và chiếc ấm đã thiếu lúc Bình trả phòng. Ghi kết quả, thời điểm, người kiểm và căn cứ vào từng việc đang mở. Giữ người phụ trách và hạn hiện hành. Mọi thay đổi người, hạn hoặc mức ưu tiên được ghi theo quy tắc Đợt 14 khi có lý do mới.
- [ ] **Tìm được một phần số lượng hoặc kiểm lại thấy ảnh hưởng bàn giao.** Nếu việc đang theo dõi thiếu hai ghế và đã tìm được một, cập nhật số còn thiếu là một trên cùng việc và giữ kết quả kiểm trước. Nếu chênh lệch đang hoãn nay được xác nhận cản giao phòng, việc hiện lại và báo ngay người phụ trách cùng Mai theo Đợt 14.
- [ ] **Việc đã đóng nhầm.** Ví dụ ngày 22 ghi đã nhận ấm, ngày 23 Lan đối chiếu và xác minh chưa nhận. Mai đính chính kết quả và mở lại chính việc thu hồi ấm, lưu căn cứ và hạn đang áp dụng. Nếu hạn vẫn là 22, việc hiện **Quá hạn**. Tra được lần đóng, lần mở lại và mốc kiểm kê làm căn cứ.
- [ ] **Một chênh lệch mới sau lần xử lý đúng.** Nếu lần hỏng trước của quạt đã được sửa và kiểm tra xong, sau đó xác nhận có lần hỏng mới, tạo việc cho lần mới. Kết quả đã xác nhận và việc đã đóng của lần trước vẫn tra được.
