# Đợt 13 · Xếp chỗ, nhận chỗ và bàn giao khi trả

Ngày 09/12/2026 · Đề xuất nghiệp vụ chi tiết

Một **lượt cư trú** ghi nhận một người tại một địa điểm trong một khoảng thời gian. Ngày dự kiến dùng để xếp lịch và tính sức chứa. Ngày thực tế dùng để tra lịch sử ở. Biên bản ghi việc hai bên đã giao nhận và những mục còn cần xử lý. [Đề xuất tổng thể](2026-12-09-residency-operations-business-design.md#đợt-13--vận-hành-lượt-cư-trú)

## 1. Ai làm gì

| Bước | Người chịu trách nhiệm | Người tham gia và kết quả |
| --- | --- | --- |
| Xếp chỗ | **Người quản lý địa điểm** chọn người, địa điểm, khoảng dự kiến và kiểm tra sức chứa. | Người cư trú hoặc người liên hệ xác nhận kế hoạch nếu đã liên lạc được. Người quản lý ghi lý do khi chấp nhận vượt sức chứa. |
| Chuẩn bị nhận chỗ | **Người phụ trách bàn giao** kiểm tra chỗ, đồ giao, chìa khóa và thẻ. | Người quản lý giải quyết hoặc bố trí chỗ khác nếu nơi dự kiến chưa sẵn sàng. |
| Xác nhận nhận chỗ | **Người phụ trách bàn giao** xác nhận việc giao đã diễn ra và lập biên bản nhận. | Người cư trú hoặc người đại diện thực tế nhận chỗ, đối chiếu đồ ngay khi nhận. Ghi rõ trường hợp giao chỗ nhưng hai bên còn khác ý kiến về đồ. |
| Dời lịch, gia hạn, hủy hoặc đổi chỗ | **Người quản lý địa điểm** thống nhất lại kế hoạch và kiểm tra các lịch liên quan. | Người cư trú báo thay đổi. Khi đổi chỗ, đầu mối quản lý lượt đi phối hợp với người phụ trách ở chỗ đến để thống nhất hai mốc bàn giao. |
| Xác nhận trả chỗ | **Người phụ trách bàn giao** kiểm tra đã nhận lại chỗ, ghi ngày ở cuối, ngày bàn giao và kết quả đối chiếu. | Người cư trú hoặc đại diện trả chỗ. Nếu bên trả vắng mặt hoặc có bất đồng về việc đã giao lại chỗ, người quản lý xem căn cứ kiểm tra để xác nhận đã tiếp quản hay cần xác minh thêm. |
| Xử lý đồ thiếu, hỏng và chuẩn bị chỗ | **Người quản lý địa điểm** chỉ định đầu mối xử lý, hẹn ngày kiểm tra lại và xác nhận kết quả. | Người phụ trách bàn giao ghi nhận ban đầu. Người phụ trách đồ đạc hoặc bảo trì kiểm tra, bổ sung, sửa hoặc xác nhận kết quả theo việc được giao. |

Một người có thể kiêm quản lý địa điểm và phụ trách bàn giao. Biên bản vẫn ghi rõ người nào đã kiểm tra thực tế và ai xác nhận ngoại lệ.

## 2. Khi nào được chuyển trạng thái

| Thao tác | Chuyển trạng thái | Điều kiện xác nhận |
| --- | --- | --- |
| Xếp chỗ | Tạo **Chờ nhận chỗ** | Có người, địa điểm và ngày bắt đầu dự kiến. Nếu có ngày cuối, ngày đó từ ngày bắt đầu trở đi. Kiểm tra lượt trùng tại cùng địa điểm và sức chứa trên cả khoảng. Địa điểm có sức chứa bằng 0 dừng bước xếp chỗ. Nếu sức chứa chưa xác định, người quản lý xác nhận khả năng bố trí thực tế. |
| Xác nhận đã nhận | **Chờ nhận chỗ → Đã nhận chỗ** | Việc giao chỗ thực tế đã diễn ra. Người phụ trách ghi ngày nhận thực tế, người giao, người nhận và tình trạng từng mục được giao. Nếu lượt chỉ giao chỗ, ghi rõ danh sách đồ bàn giao rỗng. Địa điểm đang **Cần chuẩn bị** phải được xác nhận sẵn sàng trước khi bàn giao lượt mới. Khi ngày nhận thực tế lệch lịch, rà lại các lượt và sức chứa bị ảnh hưởng. |
| Dời lịch hoặc đổi chỗ trước khi nhận | Giữ **Chờ nhận chỗ** | Có kế hoạch mới được người quản lý xác nhận. Kiểm tra lại sức chứa và lượt trùng, cập nhật phần chỗ đã xếp, ghi lý do và giữ lịch trước đó để tra cứu. |
| Gia hạn sau khi nhận, vẫn ở cùng chỗ | Giữ **Đã nhận chỗ** | Người quản lý xác nhận ngày cuối dự kiến mới và kiểm tra phần thời gian tăng thêm. Mốc giấy tờ có thể cập nhật cùng lúc nếu đã có căn cứ. Biên bản nhận vẫn là mốc đối chiếu. |
| Xác nhận đã trả | **Đã nhận chỗ → Đã trả chỗ** | Đã xác minh người cư trú kết thúc việc ở tại chỗ đó và người phụ trách đã tiếp quản địa điểm. Có ngày ở cuối thực tế, ngày kiểm tra hoặc bàn giao, người xác nhận và kết quả đối chiếu, gồm cả món còn thiếu hoặc chưa kiểm tra được. |
| Hủy lịch | **Chờ nhận chỗ → Đã hủy** | Người quản lý xác nhận chưa từng giao chỗ và ghi lý do hủy. Lịch được bỏ khỏi tính sức chứa dự kiến và còn tra được. Khi đã giao chỗ, kết thúc bằng xác nhận trả. |

**Quá hạn nhận**, **Quá hạn trả** và **Chờ xác minh trả** là cảnh báo cần xử lý. Lượt tiếp tục giữ trạng thái đã được xác nhận gần nhất. **Cần chuẩn bị** là tình trạng của địa điểm. **Còn mở** và **Đã xử lý** là kết quả theo dõi cho từng chênh lệch. Vì vậy một lượt có thể **Đã trả chỗ**, còn một mục thiếu đồ **Còn mở**, và chỗ đang **Cần chuẩn bị**.

Từ ngày liền sau ngày cuối dự kiến, lượt đã nhận mà chưa xác nhận trả hiện **Quá hạn trả**. Sức chứa cho các ngày tiếp theo vẫn tính lượt này cho tới khi người phụ trách xác nhận đã bàn giao trả. Khi đủ căn cứ xác nhận muộn, dùng ngày ở cuối thực tế để tính lại số chỗ. Khoảng thời gian còn chờ xác minh vẫn được ghi nhận để giải thích vì sao chưa thể xếp lượt kế tiếp tại thời điểm đó.

Ngày nhận và ngày ở cuối thực tế là các ngày sự việc đã xảy ra. Ngày ở cuối từ ngày nhận trở đi. Khi trả chỗ, ghi riêng ngày ở cuối, thời điểm tiếp quản và thời điểm xác nhận. Nếu xác nhận muộn, lịch sử sức chứa dùng ngày ở cuối thực tế. Khả năng giao lượt sau còn phụ thuộc việc đã xác nhận tiếp quản và chỗ đã đủ điều kiện tại thời điểm giao. Chỉ đính chính thông tin đã xác nhận khi có dữ kiện mới, ghi người đính chính và lý do, giữ nội dung trước đó để đối chiếu.

Với hồ sơ cư trú cũ, người quản lý có thể bắt đầu từ bước trả chỗ, sử dụng ngày ở đã ghi. Nếu thiếu biên bản nhận, ghi **Chưa có mốc đối chiếu** và liệt kê những gì thực tế nhận lại. Món nghi ngờ thiếu được ghi là **Chưa đối chiếu được** cho tới khi tìm được căn cứ.

## 3. Người cư trú đến muộn

Từ ngày liền sau ngày nhận dự kiến, lượt chưa bàn giao hiện **Quá hạn nhận**. Người quản lý liên hệ người cư trú trong ngày và ghi kết quả. Hạn xem lại là trách nhiệm của người quản lý trong ca. Việc đã quá hạn hoặc đã xem thông báo chưa đủ để xác nhận người đã ở hay đã hủy.

| Kết quả liên hệ hoặc kiểm tra | Người quản lý và người bàn giao xử lý | Ảnh hưởng đến chỗ |
| --- | --- | --- |
| Người cư trú báo sẽ đến vào ngày mới | Người quản lý xác nhận lại ngày bắt đầu và hỏi rõ ngày cuối có đổi hay không. Kiểm tra sức chứa trên khoảng mới và ghi lý do dời. | Khoảng mới thay khoảng đã xếp khi tính kế hoạch. Các ngày trước lịch mới được giải phóng cho lượt này. |
| Người cư trú đến muộn mà chưa đổi lịch | Người phụ trách kiểm tra người đến và tình trạng chỗ. Người quản lý rà lại sức chứa nếu mốc thực tế thay đổi khả năng bố trí. Khi đã giao chỗ, ghi đúng ngày nhận thực tế và giữ ngày dự kiến trước đó. | Trước khi giao vẫn là **Chờ nhận chỗ**. Sau khi giao, lịch sử ở tính từ ngày nhận thực tế. |
| Chưa liên hệ được | Người quản lý ghi lần liên hệ, đặt mốc xem lại. Đến mốc đó, quyết định tiếp tục giữ lịch với mốc xem lại mới, hoặc hủy nếu đã xác minh chưa giao chỗ và chọn giải phóng theo quy ước vận hành. | Lịch chờ vẫn tính trong khoảng đã xếp. Qua ngày cuối dự kiến, lịch thôi chiếm chỗ cho các ngày sau nhưng vẫn hiện để xử lý. Lượt chưa có ngày cuối cần người quản lý chủ động xem lại để tránh giữ chỗ kéo dài. |
| Người cư trú báo chắc chắn không đến | Người quản lý hủy và ghi lý do sau khi xác minh chưa giao chỗ. | Trả lại phần sức chứa dự kiến. Giữ lịch hủy để tra cứu. |
| Người cư trú đến sau cả ngày cuối dự kiến | Người quản lý kiểm tra lịch của chỗ trong khoảng mới rồi xác nhận lịch mới hoặc bố trí chỗ khác trước khi giao. | Lịch cũ đã hết khoảng tính sức chứa. Lịch mới cần được thỏa thuận lại. |

Ví dụ, lịch hiện tại là **15–20/12**. Ngày 16/12 chưa giao chỗ thì báo **Quá hạn nhận**. Nếu hai bên thống nhất dời sang **17–20/12**, lịch dự kiến dùng khoảng mới. Nếu người cư trú bất ngờ có mặt ngày 17/12 và được bàn giao, ngày nhận thực tế là **17/12** và lịch xếp 15–20/12 vẫn tra được.

## 4. Người cư trú đổi chỗ

**Trước khi nhận chỗ A**, người quản lý đổi địa điểm trên chính lượt đang chờ. Xác nhận chỗ B cho cả khoảng ở, ghi lý do, sau đó giải phóng lịch ở A. Nếu B chưa bố trí được, lịch A vẫn có hiệu lực cho tới khi có quyết định mới.

**Sau khi đã nhận chỗ A**, chuyển sang B là một lần trả A và một lần nhận B. Hai lượt liên kết để người quản lý theo dõi cùng một lần chuyển.

1. **Lên lịch chuyển.** Người quản lý xác nhận B có thể xếp và tạo lượt B **Chờ nhận chỗ**. Ghi ngày dự kiến nhận B và ngày dự kiến trả A. Nếu cập nhật ngày dự kiến của A thì ghi rõ thay đổi. Lượt A vẫn **Đã nhận chỗ**.
2. **Bàn giao từng chỗ.** Người phụ trách ở A xác nhận trả A dựa trên việc nhận lại thực tế. Người phụ trách ở B xác nhận nhận B khi đã giao chỗ. Có thể nhận B trước rồi trả A nếu người quản lý đồng ý để có thời gian chuyển đồ. Ghi rõ ngày của từng việc. Các món chuyển đi theo người được đối chiếu riêng, gồm món gì, số lượng, nơi đến và ai xác nhận, nếu thuộc danh mục đồ đang quản lý.
3. **Xử lý khi một bên chậm.** Nếu B chưa sẵn sàng, người quản lý dời lịch B và xác nhận lại ngày dự kiến ở A nếu người đó còn ở A. Nếu người đó đã trả A, ghi A **Đã trả chỗ** theo thực tế rồi bố trí lại B hoặc chỗ khác. Nếu B đã giao còn A chưa nhận lại, lượt B **Đã nhận chỗ**, còn A vẫn do đầu mối chỗ đi theo dõi cho tới khi bàn giao xong. Hủy lịch B chỉ giải phóng phần lịch ở B. Người quản lý xem lại mốc trả A nếu trước đó đã đổi theo kế hoạch chuyển.
4. **Kết thúc lần chuyển.** Lần chuyển hoàn tất khi A **Đã trả chỗ** và B **Đã nhận chỗ**. Chênh lệch đồ đạc ở A tiếp tục đi theo biên bản A. Nếu A trả ngày 20/12 và B nhận cùng ngày, người đó chiếm một suất tại mỗi nơi trong ngày 20/12 theo cách tính ngày hiện có. Suất tại A được tính lại từ 21/12. [Quy tắc tính sức chứa](2026-11-25-capacity-and-vacancies-design.md#3-luật-nghiệp-vụ-tôi-chọn)

## 5. Người cư trú trả chỗ khi còn thiếu đồ

Người phụ trách bàn giao đối chiếu biên bản nhận, các món phát sinh đã bàn giao trong thời gian ở và số lượng thực tế nhận lại. Với mỗi chênh lệch, ghi mục, số lượng dự kiến và thực nhận, tình trạng, ghi chú hoặc căn cứ, ý kiến của các bên nếu có. Dùng **Thiếu** khi đã đối chiếu được. Dùng **Chưa đối chiếu được** khi còn thiếu dữ kiện. Nếu người cư trú vắng mặt hoặc bảo lưu, ghi điều đó trong biên bản và để người quản lý xác nhận riêng việc tiếp quản dựa trên kết quả kiểm tra thực tế.

| Tình trạng khi kiểm tra | Xác nhận lượt ở | Xử lý chỗ và đồ còn thiếu |
| --- | --- | --- |
| Đã tiếp quản chỗ, thiếu đồ rời và chỗ vẫn đáp ứng điều kiện bàn giao tiếp | Người phụ trách xác nhận **Đã trả chỗ**. | Mở ghi nhận chênh lệch cho từng mục. Suất được tính trống từ ngày sau ngày ở cuối theo quy ước hiện có. |
| Đã tiếp quản chỗ, thiếu chìa khóa hoặc hỏng hạng mục cần thiết khiến chỗ chưa thể giao tiếp | Xác nhận **Đã trả chỗ**. | Đánh dấu chỗ **Cần chuẩn bị**, ghi lý do và người xử lý. Chặn xác nhận nhận chỗ của lượt kế tiếp cho tới khi người quản lý kiểm tra và xác nhận chỗ đã sẵn sàng. Có thể dời lịch hoặc đổi chỗ cho lượt kế tiếp. |
| Chưa xác minh được đã nhận lại chỗ | Giữ **Đã nhận chỗ** và báo **Chờ xác minh trả**. | Giao người quản lý kiểm tra. Trong thời gian chờ xác minh, chỗ vẫn tính vào sức chứa đã dùng khi lập lịch. Khi có kết quả, ghi ngày ở cuối thực tế và ngày tiếp quản theo đúng sự việc. |

Người quản lý giao đầu mối và mốc kiểm tra lại cho từng mục còn mở. Có thể xử lý bằng việc thu hồi đồ, ghi nhận đồ thay thế, sửa xong hoặc ghi kết luận quản lý về trường hợp thiếu có căn cứ. Nếu còn bảo lưu, ghi ý kiến và căn cứ xử lý. Khi đóng chênh lệch, lưu kết quả, ngày và người xác nhận cùng với biên bản ban đầu. Phần chi phí đi theo khoản mua, sửa hoặc bảo trì thực tế. Tình trạng tài sản được cập nhật theo kết quả xác minh từng món.

Ví dụ, biên bản nhận ghi **hai chìa khóa và một quạt**. Khi trả, người phụ trách nhận lại một chìa, quạt vẫn đủ số lượng nhưng hỏng. Nếu đã tiếp quản phòng, lượt chuyển **Đã trả chỗ**. Ghi **thiếu một chìa** và **quạt hỏng** thành hai mục cần xử lý. Nếu chìa còn thiếu khiến phòng chưa giao được, người quản lý giữ trạng thái **Cần chuẩn bị** đến khi xử lý khóa và kiểm tra lại. Việc sửa quạt có thể theo dõi riêng nếu quạt không phải điều kiện giao phòng.

## 6. Giấy tờ và nhắc việc trong lượt ở

- Người quản lý ghi giấy tờ tham chiếu, ngày hiệu lực, ngày hết hạn và số tiền cọc theo giấy tờ nếu cần. Gia hạn giấy tờ tạo mốc mới để tra cạnh mốc cũ. Hết hạn giấy tờ cần được người quản lý xem lại và không tự xác nhận trả chỗ.
- Nhắc người quản lý lịch nhận trước 7 ngày và lịch trả hoặc hết hạn giấy tờ trước 30 ngày. Hạn nhận và trả tiếp tục hiện khi quá hạn cho tới khi có kết quả xác nhận hoặc kế hoạch đã đổi. Với chênh lệch đồ, Đợt 13 theo dõi người xử lý, mốc kiểm tra lại và kết quả ngay trong biên bản. Đợt 14 tiếp tục phát triển việc theo dõi các đầu việc đó.

## 7. Checklist nghiệm thu nghiệp vụ

Mai quản lý hai phòng, Hùng bàn giao phòng 201, Lan bàn giao phòng 305 và Bình là người cư trú. Mỗi mục bên dưới được đánh dấu đạt khi đối chiếu được người xử lý, trạng thái ngay sau mốc, ngày thực tế nếu đã xác nhận và ảnh hưởng đến chỗ có thể xếp hoặc bàn giao. Các ca ngoại lệ chạy từ mốc tương ứng của luồng chính.

### Luồng chính của Bình

- [ ] **12/12 · Xếp phòng 201 cho 15–20/12.** Mai kiểm tra sức chứa cả khoảng và ghi lịch. Lượt 201 là **Chờ nhận chỗ**, tính vào lịch xếp theo khoảng đã ghi. Hồ sơ ở thực tế chưa bắt đầu.
- [ ] **16–17/12 · Đến muộn.** Trước khi liên lạc được ngày 16, lượt 201 vẫn **Chờ nhận chỗ**, kèm **Quá hạn nhận**. Sau khi Mai thống nhất dời sang 17–20/12 và kiểm tra lại sức chứa, lịch mới dùng để xếp chỗ, lịch ban đầu còn tra được. Ngày 17, Hùng giao phòng, ghi biên bản nhận và chuyển lượt sang **Đã nhận chỗ**. Lịch sử ở bắt đầu ngày 17.
- [ ] **18–19/12 · Chuyển sang phòng 305.** Mai kiểm tra và tạo lượt 305 **Chờ nhận chỗ** cho 19–20/12, liên kết với lượt 201. Sáng 19, Lan giao 305 kèm hai chìa và một ấm đun, chuyển lượt 305 sang **Đã nhận chỗ**. Chiều 19, Hùng nhận lại 201 rồi mới xác nhận lượt 201 **Đã trả chỗ**. Hai biên bản tra được riêng. Ngày 19 tính một suất tại mỗi phòng, phòng 201 có thể xếp lại suất đó từ ngày 20.
- [ ] **Sáng 20/12 · Báo đã dọn phòng 305.** Lan chưa tiếp quản phòng. Lượt 305 vẫn **Đã nhận chỗ**, kèm **Chờ xác minh trả**, và vẫn tính vào sức chứa dùng để xếp lượt kế tiếp.
- [ ] **Chiều 20/12 · Trả phòng, thiếu một chìa và một ấm.** Lan xác nhận đã tiếp quản, ghi ngày ở cuối và kết quả đối chiếu. Lượt 305 **Đã trả chỗ**. Thiếu chìa và thiếu ấm là hai mục **Còn mở** riêng. Mai đánh dấu phòng **Cần chuẩn bị** vì chìa còn thiếu ảnh hưởng đến việc giao phòng tiếp.
- [ ] **21/12 · Xử lý khóa.** Phòng 305 có suất trống theo lịch từ ngày 21. Trước khi Mai kiểm tra và xác nhận khóa đã xử lý, lượt tiếp theo chưa được xác nhận nhận phòng. Sau xác nhận, phòng sẵn sàng và mục thiếu chìa **Đã xử lý**. Mục thiếu ấm vẫn mở và người tiếp theo có thể nhận phòng.
- [ ] **22/12 · Nhận lại ấm.** Lan đối chiếu ấm Bình trả. Mai ghi kết quả, ngày xử lý và người xác nhận, rồi đóng mục thiếu ấm. Biên bản ban đầu vẫn cho thấy thiếu ấm ở thời điểm trả phòng. Lượt 305 vẫn **Đã trả chỗ** với ngày ở cuối là 20/12.

### Ngoại lệ 1 · Không liên lạc được với Bình

- [ ] **Qua ngày hẹn nhận và chưa có phản hồi.** Từ 16/12, Mai ghi lần liên hệ và mốc xem lại. Lượt vẫn **Chờ nhận chỗ**, kèm **Quá hạn nhận**. Suất tiếp tục tính trong khoảng đã xếp. Đến mốc xem lại, Mai ghi quyết định giữ lịch và mốc xem lại tiếp theo, hoặc xác minh chưa giao phòng và hủy có lý do. Nếu hủy, suất dự kiến được giải phóng và lý do còn tra được.
- [ ] **Hết ngày 20/12 mà lượt chưa được xác nhận hay hủy.** Từ 21/12, lịch cũ thôi chiếm suất. Lượt vẫn **Chờ nhận chỗ**, còn cảnh báo để Mai xử lý. Nếu Bình xuất hiện sau khoảng đã xếp, Mai kiểm tra lại sức chứa, xác nhận lịch mới hoặc bố trí phòng khác trước khi Lan hoặc Hùng giao phòng.
- [ ] **Lượt chờ chưa có ngày cuối dự kiến.** Mai vẫn ghi mốc xem lại và quyết định giữ hay hủy. Suất chưa có ngày tự giải phóng theo lịch. Khi Mai xác nhận hủy do chưa giao phòng, suất dự kiến được giải phóng và lưu lý do.

### Ngoại lệ 2 · Phòng 305 chưa sẵn sàng khi đến ngày chuyển

- [ ] **Bình còn ở phòng 201.** Lan báo phòng 305 **Cần chuẩn bị** và ghi lý do. Mai dời lịch 305 hoặc bố trí phòng khác sau khi kiểm tra lại sức chứa. Lượt 305 vẫn **Chờ nhận chỗ** trong thời gian dời lịch. Lượt 201 vẫn **Đã nhận chỗ** và Mai xem lại ngày dự kiến trả nếu Bình cần ở thêm. Nếu Mai hủy lịch 305, chỉ lịch 305 được giải phóng.
- [ ] **Bình đã trả phòng 201.** Hùng xác nhận đã tiếp quản 201 theo thực tế. Lượt 201 là **Đã trả chỗ**. Mai bố trí phương án tạm hoặc lịch mới, còn lượt 305 **Chờ nhận chỗ** tới khi giao thực tế. Việc chậm ở 305 không mở lại lượt 201.
- [ ] **Phòng 305 đã xử lý xong.** Mai kiểm tra và xác nhận sẵn sàng. Lượt 305 vẫn **Chờ nhận chỗ** cho tới khi Lan giao phòng thực tế và xác nhận biên bản nhận. Nếu phải đổi sang phòng khác, Mai xác nhận sức chứa của phương án mới trước khi giải phóng lịch cũ.

### Ngoại lệ 3 · Bình không đồng ý về đồ thiếu

- [ ] **Bình đồng ý đã trả phòng nhưng bảo lưu việc thiếu ấm.** Lan ghi số lượng trong biên bản nhận, số thực nhận và ý kiến của Bình, chẳng hạn Bình nói đã trả ấm cho nhân viên trước đó. Nếu việc tiếp quản phòng đã được xác minh, lượt 305 **Đã trả chỗ**. Mục ấm vẫn **Còn mở**. Nếu dữ kiện chưa đủ, kết quả đối chiếu là **Chưa đối chiếu được**. Nếu đã xác minh thiếu tại thời điểm bàn giao, ghi nhận kết quả **Thiếu** và giữ ý kiến bảo lưu cùng biên bản.
- [ ] **Mai xác minh căn cứ và kết luận.** Mai đối chiếu biên bản giao nhận, người nhận đồ và bằng chứng bổ sung. Nếu xác minh ấm đã trả, ghi đính chính, căn cứ, ngày và người xác nhận, rồi đóng chênh lệch. Nếu xác minh còn thiếu, ghi kết luận và người tiếp tục xử lý. Nếu chưa đủ căn cứ kết luận, giữ mục mở và hẹn mốc kiểm tra lại. Tra được cả ghi nhận ban đầu và kết quả mới.
- [ ] **Bất đồng về việc đã giao lại chính căn phòng.** Nếu Lan chưa thể xác minh đã tiếp quản, Mai tiếp tục kiểm tra. Lượt 305 vẫn **Đã nhận chỗ**, kèm **Chờ xác minh trả**. Suất vẫn tính vào sức chứa đã dùng cho tới khi có xác nhận. Khi xác minh được, dùng ngày ở cuối thực tế để cập nhật lịch sử và sức chứa.

### Ca đối chiếu bổ sung

- [ ] **Đổi phòng trước khi nhận, phòng đích đã đầy.** Mai giữ lịch ở phòng ban đầu cho tới khi xác nhận được phương án mới. Nếu chấp nhận ngoại lệ sức chứa, ghi người quyết định, lý do và ngày vượt.
- [ ] **Trả phòng chỉ thiếu đồ rời, khóa và phòng vẫn dùng được.** Người bàn giao xác nhận **Đã trả chỗ** khi đã tiếp quản. Suất được dùng lại từ ngày sau ngày ở cuối. Mục đồ rời vẫn **Còn mở** tới khi có kết quả xử lý.
