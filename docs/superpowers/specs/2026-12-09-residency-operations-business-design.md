# Nghiệp vụ Home Platform sau Đợt 12

Ngày 09/12/2026 · Đề xuất nghiệp vụ cho Đợt 13–15

Home Platform đang quản lý hồ sơ về nơi ở, người và đồ đạc. Bước tiếp theo là dùng các hồ sơ đó để vận hành một lượt cư trú từ lúc xếp chỗ đến lúc nhận lại chỗ. Đợt 13 nên trả lời được ba câu hỏi mỗi ngày: **Ai sắp đến? Ai đã bàn giao hoặc còn chờ bàn giao? Chỗ nào có thể nhận người tiếp theo?**

[Luồng xuyên suốt của Bình và checklist nghiệm thu chung Đợt 13–15](2026-12-09-residency-operations-end-to-end-business-design.md)

## Nền nghiệp vụ đang có

| Nghiệp vụ | Hệ thống hiện hỗ trợ | Khoảng trống trong vận hành |
| --- | --- | --- |
| Địa điểm và sức chứa | Tổ chức địa điểm theo cây, đặt sức chứa, xem chỗ còn trống hôm nay, cảnh báo vượt sức chứa khi xếp người theo khoảng ngày. Chỗ cuối cây chưa đặt sức chứa cũng hiện trong danh sách hôm nay nếu đang trống. | Người quản lý cần xem chỗ còn xếp được trong một khoảng tương lai và biết chỗ nào còn cần chuẩn bị trước khi bàn giao. |
| Người, cư trú và sở hữu | Tra người theo hồ sơ, xem lịch sử ở theo địa điểm và người, ghi ngày kết thúc cư trú, quản lý sở hữu riêng. Trạng thái cư trú được suy ra từ ngày, tính cả ngày cuối. | Chưa có mốc xác nhận nhận và trả chỗ thực tế để phân biệt lịch đã xếp với việc đã diễn ra. |
| Đồ đạc và chi phí | Biết món đồ đang đặt ở đâu, của ai, tình trạng, đã thay hay gỡ, các lần bảo trì và tiền đã chi. | Chưa có biên bản đối chiếu tình trạng đồ lúc giao và lúc nhận lại; chi phí theo địa điểm được quy về nơi món đồ đang đặt. |
| Việc cần làm và lịch sử | Nhắc đồ hỏng, bảo hành, bảo trì, người sắp chuyển đi và các hạn tùy biến. Có thể xem hoạt động và khôi phục hồ sơ đã xóa. | Nhắc chuyển đi hiện dựa vào ngày kết thúc trong 30 ngày tới. Khi qua ngày, mục nhắc đó rời danh sách dù việc bàn giao có thể còn dang dở. |

[Nghiệp vụ nền](2026-11-13-business-rules-design.md) · [Sở hữu](2026-11-16-ownership-design.md) · [Sức chứa](2026-11-25-capacity-and-vacancies-design.md) · [Nhắc việc](2026-11-25-maintenance-and-reminders-design.md) · [Chi phí](2026-11-27-costs-design.md)

## Đợt 13 · Vận hành lượt cư trú

**Người quản lý địa điểm** xếp chỗ, ghi giấy tờ, cập nhật dự kiến và xử lý các trường hợp trễ. **Người phụ trách bàn giao** kiểm tra thực tế, xác nhận hai bên và ghi chênh lệch. **Người cư trú** là bên nhận và trả chỗ. Một người có thể kiêm nhiều vai trò vận hành.

[Đặc tả Đợt 13 về trách nhiệm, điều kiện chuyển trạng thái và các tình huống ngoại lệ](2026-12-09-residency-handover-business-design.md)

### Luồng chính

| Bước | Người vận hành làm gì | Kết quả cần ghi nhận |
| --- | --- | --- |
| 1. Xếp chỗ | Chọn người, địa điểm và ngày bắt đầu dự kiến. Nhập ngày cuối dự kiến nếu đã biết. Kiểm tra sức chứa trên cả khoảng ngày. | Lượt ở ở trạng thái **Chờ nhận chỗ**. Lịch đã xếp được tính vào sức chứa dự kiến. Lưu lý do nếu người quản lý xác nhận xếp vượt sức chứa. |
| 2. Nhận chỗ | Xác nhận ngày đến thực tế và hai bên bàn giao. Ghi chìa khóa, thẻ, đồ bàn giao, số lượng và tình trạng ban đầu nếu có. | Chuyển sang **Đã nhận chỗ**. Lịch sử cư trú dùng ngày nhận thực tế. Biên bản trở thành mốc đối chiếu khi trả chỗ. |
| 3. Thay đổi kế hoạch | Dời lịch hoặc đổi chỗ trước khi nhận. Sau khi nhận, gia hạn nếu ở cùng chỗ hoặc xếp một lượt liên kết tại chỗ mới. | Giữ lịch sử thay đổi và lý do. Mỗi chỗ chỉ xác nhận nhận hoặc trả khi việc bàn giao của chỗ đó đã diễn ra. |
| 4. Trả chỗ | Ghi ngày ở cuối thực tế, người giao và nhận. Đối chiếu từng mục và ghi nhận đồ thiếu, hỏng, thay thế hoặc chưa đối chiếu được. | Chuyển sang **Đã trả chỗ**. Việc bàn giao đã hoàn thành và việc xử lý chênh lệch có trạng thái riêng. Chỗ được giải phóng theo quy ước tính ngày ở. |
| 5. Hủy trước khi đến | Ghi lý do nếu người đã được xếp chỗ hủy hoặc xác nhận sẽ không đến. | Chuyển sang **Đã hủy**, bỏ phần sức chứa dự kiến và giữ lại lý do trong lịch sử. |

### Ngày ở, chỗ trống và ngoại lệ

1. **Ngày dự kiến và ngày thực tế được ghi riêng.** Ngày nhận và ngày ở cuối thực tế có thể ghi bổ sung sau khi sự việc xảy ra. Ngày ở cuối phải từ ngày nhận thực tế trở đi. Người đến muộn vẫn ở trạng thái Chờ nhận chỗ cho tới khi được xác nhận. Lượt đã nhận qua ngày cuối dự kiến hiện cảnh báo **Quá hạn trả**, tiếp tục chiếm sức chứa khi tính khả năng xếp người kế tiếp. Cư trú chưa có ngày cuối dự kiến được tính là mở cho tới khi có mốc mới.
2. **Tính sức chứa theo từng ngày tại đúng địa điểm được xếp.** Khi lập kế hoạch, tính các lượt đã xác nhận và các lượt đã xếp giao với khoảng cần xem. Một lượt chờ nhận được tính trong khoảng đã xếp, kể cả khi đã qua ngày bắt đầu dự kiến và còn chờ xác nhận. Nếu đã qua cả ngày cuối dự kiến, lượt vẫn cần xử lý nhưng thôi giữ sức chứa cho những ngày sau. Khi đã nhận, dùng ngày nhận thực tế và ngày cuối dự kiến cho kế hoạch, dùng ngày cuối thực tế khi đã trả. Số người đã nhận chỗ hôm nay và số chỗ còn xếp được là hai chỉ số riêng.
3. **Giữ cách tính ngày cuối hiện có.** Nếu ngày cuối thực tế là 20/12, lượt vẫn được tính trong sức chứa ngày 20/12. Ngày 21/12 là ngày đầu tiên mặc định có thể dùng lại suất đó. Nếu xếp người kế tiếp ngay ngày 20/12 làm vượt sức chứa, người quản lý thấy ngày vượt và xác nhận lý do. Lượt quá hạn chưa xác nhận trả chỗ cần được tính cả khi xem ngày tương lai. Chỗ chưa đặt sức chứa hiển thị **Chưa đặt sức chứa** để người quản lý xác nhận khả năng xếp.
4. **Khi đổi lịch hoặc xác nhận thực tế, kiểm tra lại cả khoảng bị ảnh hưởng.** Giữ quy tắc một người có tối đa một lượt giao nhau tại cùng địa điểm, kể cả lịch đã xếp. Hai lượt ở hai địa điểm khác nhau vẫn có thể giao ngày. Lượt đã hủy được bỏ qua khi kiểm tra. Sức chứa áp dụng cảnh báo kèm lý do ngoại lệ; sức chứa bằng 0 biểu thị địa điểm dành cho mục đích khác và đề xuất chặn xếp lượt mới tại đó.
5. **Phân biệt sức chứa với tình trạng sẵn sàng.** Khi trả chỗ có vấn đề ảnh hưởng lượt sau, người bàn giao có thể ghi **Cần chuẩn bị** tại địa điểm, kèm lý do. Chỗ đó vẫn hiện số chỗ theo sức chứa. Việc xác nhận nhận chỗ của lượt mới chỉ thực hiện sau khi người quản lý xác nhận chỗ đã sẵn sàng. Các chênh lệch nhỏ tiếp tục được theo dõi ở biên bản.
6. **Áp dụng quy trình khi tạo lượt mới có quản lý bàn giao.** Hồ sơ cư trú đang có tiếp tục dùng ngày đã ghi, kể cả dữ liệu nhập Excel. Chủ động bắt đầu quy trình trả chỗ cho một lượt cũ nếu cần. Cách này cho phép đối chiếu lịch sử mà không đòi tạo lại biên bản nhận chỗ cho dữ liệu cũ.

### Biên bản và chênh lệch đồ đạc

- Biên bản ghi địa điểm, ngày bàn giao, hai bên, danh sách mục, số lượng, tình trạng và ghi chú. Có thể ghi ngày bàn giao khác ngày ở cuối thực tế, ví dụ người đã chuyển ra hôm trước và bàn giao chìa khóa hôm sau. Chọn món có trong kho hoặc ghi mục bàn giao ngoài danh mục, chẳng hạn chìa khóa. Biên bản đã xác nhận giữ tên, mã nếu có, số lượng và tình trạng tại lúc bàn giao để tra lại sau khi món đồ được sửa, đổi tên, chuyển đi hoặc thay thế.
- Biên bản trả cho phép đối chiếu các mục nhận lúc đầu và ghi mục phát sinh trong thời gian ở. Với một lượt cũ chưa có biên bản nhận, biên bản trả ghi rõ **Chưa có mốc đối chiếu** và ghi những gì thực tế nhận được.
- Chênh lệch gắn với món đồ khi xác định được món. Người quản lý có thể cập nhật tình trạng món hiện có hoặc mở việc kiểm tra, sửa chữa. Khoản chi thực tế tiếp tục ghi theo nhật ký sửa chữa hoặc bảo trì. Biên bản đã xác nhận được đính chính bằng ghi nhận có ngày, người thực hiện và lý do, đồng thời giữ nội dung đã xác nhận trước đó.

### Giấy tờ và nhắc việc

- Lượt cư trú có thể kèm thông tin giấy tờ tham chiếu. Đề xuất tối thiểu là loại giấy tờ, số tham chiếu, ngày hiệu lực và ngày hết hạn nếu có. Ngày hết hạn giấy tờ và ngày dự kiến trả chỗ theo dõi riêng. Khi gia hạn, ghi mốc giấy tờ mới và giữ mốc cũ để tra cứu. Nếu đồng thời đổi ngày dự kiến ở, người quản lý xác nhận thay đổi đó trong cùng lượt.
- Lộ trình có nhắc tiền cọc. Đề xuất Đợt 13 chỉ ghi **số tiền cọc theo giấy tờ** như thông tin tùy chọn khi cần tra cứu. Con số này nằm trong hồ sơ cư trú. Báo cáo Chi phí tiếp tục phản ánh các khoản mua, sửa và bảo trì đồ đạc. Quản lý giao dịch thu, hoàn cọc, tiền thuê, đặt phòng và hóa đơn là quyết định mở rộng phạm vi riêng. [Lộ trình Đợt 13](2026-11-20-roadmap-design.md#đợt-13-cư-trú-chi-tiết-hơn) · [Phạm vi Chi phí](2026-11-27-costs-design.md)
- Đề xuất nhắc **Sắp nhận chỗ** trước 7 ngày và nhắc trả chỗ, hết hạn giấy tờ trước 30 ngày. Hai mốc trả chỗ và hết hạn cùng ngày có thể hiển thị trong một mục có hai việc cần xử lý. Sau khi qua hạn, việc chờ nhận hoặc chờ trả vẫn hiện tới khi có xác nhận, dời lịch hoặc hủy theo trạng thái của lượt. Nhắc giấy tờ áp dụng cho lượt đang chờ nhận hoặc đã nhận chỗ và được tính lại khi cập nhật hạn. Việc xem thông báo chỉ ghi nhận người dùng đã thấy.

### Tiêu chí nghiệm thu nghiệp vụ

| Tình huống | Kết quả mong đợi |
| --- | --- |
| Phòng còn 1 chỗ hôm nay, suất cuối đã được xếp từ 18 đến 20/12. | Khoảng 19–21/12 báo đầy vào các ngày 19 và 20/12. Chỉ số hôm nay vẫn phản ánh ngày đang xem. |
| Lịch nhận 15/12, đến thực tế 17/12. | Ngày 16/12 vẫn chờ nhận. Khi xác nhận, lịch sử ở bắt đầu ngày 17/12 và lịch xếp ban đầu vẫn tra được. Nếu xác nhận hủy, lịch thôi chiếm sức chứa dự kiến. |
| Dự kiến trả 20/12; ngày 21/12 chưa xác nhận trả. | Lượt hiện quá hạn. Nếu có người kế tiếp ngày 21/12, người quản lý thấy xung đột. Nếu xác nhận ngày cuối thực tế là 20/12, từ ngày 21/12 suất lại tính là trống. |
| Một kho đặt sức chứa 0; một phòng chưa đặt sức chứa. | Kho được xác định là nơi không xếp người. Phòng hiện chưa đặt sức chứa và cần xác nhận thủ công trước khi dựa vào số chỗ. |
| Gia hạn cùng địa điểm tới 31/01, giấy tờ đồng thời có mốc hết hạn mới. | Giữ nguyên lượt và biên bản nhận, kiểm tra sức chứa trên khoảng gia hạn, lưu mốc cũ và cập nhật từng hạn nhắc. |
| Chuyển từ chỗ A sang chỗ B, bàn giao hai chỗ liên tiếp. | Tra được cả hai lượt và biên bản tương ứng. Đồ đạc cần chuyển được ghi nhận riêng theo từng món. |
| Biên bản đầu có hai chìa khóa, trả một, quạt bị hỏng. | Ghi nhận hai chênh lệch, cho phép hoàn tất trả chỗ; việc làm lại chìa hoặc sửa quạt vẫn có thể được theo dõi. Khoản chi chỉ phát sinh khi có ghi nhận thực tế. |
| Hồ sơ cũ có ngày vào và ngày ra, thiếu biên bản. | Lịch sử cư trú và số liệu theo quy ước ngày cũ vẫn tra được. Biên bản trả mới, nếu cần, ghi rõ chưa có mốc đối chiếu. |

## Đợt 14 · Theo dõi việc phát sinh đến khi xử lý xong

Phát triển từ các việc chờ nhận, chờ trả, đồ thiếu hoặc hỏng ở Đợt 13. Cho người vận hành tạo việc gắn với lượt cư trú, địa điểm, người hoặc món đồ; ghi người phụ trách, hạn và kết quả. Hoãn việc làm đổi ngày nhắc, còn hạn gốc vẫn tra được. Việc tự sinh nên theo hồ sơ và kỳ phát sinh để tránh trùng khi đổi ngày. Khi người phụ trách thực hiện bàn giao, ghi lần bảo trì hoặc cập nhật giấy tờ, kết quả đó có thể đóng việc tương ứng. Việc tự tạo được đóng bằng ghi nhận xử lý. [Lộ trình Đợt 14](2026-11-20-roadmap-design.md#đợt-14-việc-cần-làm-chủ-động)

[Đặc tả Đợt 14 về phát sinh, phụ trách, hoãn nhắc, quá hạn và xác nhận kết quả](2026-12-09-active-todos-business-design.md)

## Đợt 15 · Kiểm kê tại chỗ

Dùng mã hiện có để mở đúng hồ sơ khi đi kiểm kê. Một lần kiểm kê có phạm vi theo địa điểm, danh sách dự kiến và các kết quả thấy đủ, thiếu, sai vị trí, hỏng hoặc thừa. Quét mã giúp nhận diện món, sau đó người kiểm kê xác nhận số lượng và tình trạng. Chênh lệch có thể tạo việc xử lý ở Đợt 14. Sau khi đối chiếu, người quản lý xác nhận thao tác cần làm trên từng hồ sơ đồ đạc. [Lộ trình Đợt 15](2026-11-20-roadmap-design.md#đợt-15-tem-mã-qr-và-dùng-trên-điện-thoại)

[Đặc tả Đợt 15 về kiểm kê bằng QR, xác nhận chênh lệch và giao việc xử lý](2026-12-09-inventory-qr-business-design.md)

## Kết quả cần theo dõi

- **Lượt đến hoặc trả quá hạn chưa xác nhận** theo địa điểm để biết việc nào cần xử lý trong ca.
- **Số chỗ có thể xếp trong khoảng cần chọn**, tính trên ngày có mức sử dụng cao nhất trong khoảng, kèm các cảnh báo chuẩn bị chỗ.
- **Tỷ lệ lượt thực hiện quy trình có đủ biên bản nhận và trả**, trên số lượt có quản lý bàn giao đã hoàn tất trả trong kỳ.
- **Chênh lệch bàn giao đang mở và thời gian xử lý** để thấy vấn đề còn tồn tại sau khi người cư trú đã trả chỗ.
