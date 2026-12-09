# Đợt 14 · Theo dõi việc cần làm đến khi có kết quả

Ngày 09/12/2026 · Đề xuất nghiệp vụ chi tiết

Đợt 14 nối mỗi việc với hồ sơ cần xử lý, một người phụ trách, một hạn và kết quả đã xác nhận. Trong ca của Bình, Mai quản lý hai phòng, Hùng bàn giao phòng 201, Lan bàn giao phòng 305 và Tùng phụ trách xử lý khóa. Ngày 20/12, Lan đã nhận lại phòng 305, còn một chìa khóa và một ấm đun nước chưa được trả. [Tình huống của Bình ở Đợt 13](2026-12-09-residency-handover-business-design.md#luồng-chính-của-bình) · [Lộ trình Đợt 14](2026-11-20-roadmap-design.md#đợt-14-việc-cần-làm-chủ-động)

## 1. Việc nào tự phát sinh

| Việc | Khi xuất hiện và hạn xử lý | Người phụ trách mặc định | Kết quả đủ để khép việc |
| --- | --- | --- | --- |
| **Bàn giao cho người đến nhận** | Lượt **Chờ nhận chỗ** có ngày nhận trong 7 ngày tới. Hạn là ngày nhận dự kiến. Xếp lịch khi đã vào khoảng nhắc thì việc xuất hiện ngay. | Người phụ trách bàn giao phòng đó, Hùng ở 201 hoặc Lan ở 305. Mai nhận trách nhiệm nếu chưa phân công. | Xác nhận biên bản nhận thực tế thì **Đã xong**. Nếu Mai hủy lượt trước khi giao chỗ thì **Không còn áp dụng**, kèm lý do hủy. |
| **Nhận lại phòng** | Lượt **Đã nhận chỗ** có ngày dự kiến trả trong 30 ngày tới. Hạn là ngày dự kiến trả. Khi có yêu cầu trả mà chưa có ngày dự kiến, việc xuất hiện ngay và Mai ghi hạn xác minh. | Người phụ trách nhận lại phòng. Mai điều phối nếu chưa xác minh được việc tiếp quản, quá hạn hoặc tranh chấp. | Xác nhận đã tiếp quản và biên bản trả thì **Đã xong**. Có thể còn việc đồ thiếu riêng. |
| **Xử lý chênh lệch bàn giao** | Mỗi mục thiếu, hỏng hoặc chưa đối chiếu được trong biên bản đã xác nhận và còn cần xử lý. Mục chưa đối chiếu được mở việc xác minh. Khi đủ căn cứ thiếu, tiếp tục thu hồi trên cùng việc. Mai xác nhận người phụ trách và hạn trong ngày phát sinh. | Người phụ trách được Mai giao theo từng mục. Trong ca Bình, Tùng xử lý khóa, Lan đối chiếu và thu hồi ấm. Mai là đầu mối khi chưa giao việc. | Có kết quả ở mục chênh lệch, gồm đồ đã nhận lại, phương án thay thế, sửa xong hoặc kết luận đối chiếu có căn cứ. Ghi người và ngày xác nhận. |
| **Làm phòng sẵn sàng** | Phòng được đánh dấu **Cần chuẩn bị**. Trường hợp có lượt kế tiếp, hạn theo mốc cần chuẩn bị trước khi bàn giao. Nếu chưa có lượt kế tiếp, Mai đặt hạn kiểm tra hoặc khắc phục. | Người được Mai giao khắc phục. Mai kiểm tra và xác nhận phòng đã sẵn sàng. | Các điều kiện đang cản giao phòng đã được xử lý và Mai xác nhận có thể bàn giao. Nếu nguyên nhân là một chênh lệch đã có việc, theo dõi cùng việc đó và ghi cả kết quả xử lý lẫn xác nhận phòng. |
| **Xem lại giấy tờ cư trú** | Giấy tờ hết hạn trong 30 ngày tới và lượt còn chờ nhận hoặc đã nhận. Hạn là ngày hết hạn giấy tờ. | Mai hoặc người Mai giao theo dõi giấy tờ. | Có ghi nhận gia hạn, thay giấy tờ hoặc kết luận có căn cứ cho mốc đó. Nếu lượt kết thúc và hết lý do theo dõi giấy tờ cho lượt này, việc **Không còn áp dụng**. |

**Mỗi việc bám vào một lần phát sinh.** Việc nhận và trả là hai việc của cùng lượt. Dời lịch nhận từ 15 sang 17/12 cập nhật việc nhận đang có và giữ mốc cũ trong lịch sử. Quá hạn, đã xem thông báo hoặc chuyển người phụ trách cũng dùng cùng việc đó. Chuyển sang phòng 305 tạo lượt khác nên có việc nhận và trả riêng. Nếu thay lõi khóa là cách xử lý chìa thiếu và lý do duy nhất phòng chưa sẵn sàng, Tùng chỉ nhận một việc có hai kết quả cần xác nhận. Nếu phòng còn hỏng nước, có thêm một việc riêng cho điều kiện đó.

**Việc do người vận hành tự tạo** dùng cho hành động ngoài các mốc trên, ví dụ Mai giao Lan gọi lại cho người từng nhận ấm nếu cần theo dõi riêng một đầu việc. Việc cần tên, hồ sơ liên quan, người phụ trách, hạn và kết quả mong đợi. Một lịch nhắc lặp chỉ nhắc lại cùng việc còn mở. Một công việc thực sự lặp theo kỳ, ví dụ kiểm tra chìa dự phòng hằng tháng, có một lần thực hiện và hạn riêng cho mỗi kỳ. Kỳ trước còn mở vẫn tra cứu và xử lý được.

## 2. Trách nhiệm và trạng thái của việc

- **Mai chịu trách nhiệm phân công và xử lý ngoại lệ.** Mỗi việc có một đầu mối chịu trách nhiệm cập nhật kết quả. Khi đổi ca, ghi người bàn giao, người nhận và thời điểm tiếp nhận. Người đang phụ trách giữ đầu mối tới khi người mới tiếp nhận. Nếu người cũ đã rời ca, Mai giữ đầu mối tạm thời. Bàn giao công việc gồm tình trạng hiện tại, hạn xử lý, việc đã làm và bước kế tiếp. Người thực hiện, người kiểm tra hoặc người phối hợp vẫn có thể khác nhau. Bình là người phối hợp xác nhận hoặc trả đồ, còn đầu mối theo dõi việc thuộc về người vận hành.
- **Cần làm → Đang xử lý** khi người phụ trách đã bắt đầu và ghi bước đang làm. Ví dụ Lan đã liên hệ Bình và đang chờ Bình mang ấm đến. Nếu công việc hoàn tất ngay khi bàn giao, có thể chuyển thẳng sang **Đã xong** khi có kết quả.
- **Đã xong** khi điều kiện khép việc đã được đáp ứng. Xác nhận nhận và trả phòng có thể hoàn tất việc tương ứng. Với một việc cần kiểm tra, người thực hiện ghi đã làm, người được giao xác nhận kiểm tra kết quả rồi mới đóng. Việc tự tạo được đóng khi có kết quả ghi nhận theo tiêu chí đã giao.
- **Không còn áp dụng** dùng khi lý do phát sinh đã mất, ví dụ Mai hủy lượt trước khi giao. Ghi lý do, người xác nhận và thời điểm. Việc phát sinh lại từ một lượt hoặc kỳ khác có hồ sơ riêng.
- **Mở lại việc đóng nhầm.** Mai ghi lý do và căn cứ, giữ kết quả đóng trước để truy vết và đính chính ghi nhận liên quan nếu ghi nhận đó cũng sai. Việc trở về **Đang xử lý** nếu đã có bước làm thực tế, hoặc **Cần làm** nếu chưa bắt đầu. Người phụ trách hiện tại nhận lại việc theo hạn đang có hiệu lực. Nếu đã qua hạn, việc hiện **Quá hạn** ngay. Khi có sự cố mới sau một lần xử lý đúng, theo dõi sự cố đó bằng một việc mới.
- **Đang hoãn nhắc**, **Đến hạn hôm nay** và **Quá hạn** là thông tin theo dõi cho việc còn mở. Người xem thông báo chỉ ghi nhận đã thấy. Trạng thái của lượt cư trú, phòng và từng mục tài sản tiếp tục căn cứ vào biên bản và kết quả kiểm tra tương ứng.

## 3. Khi nào được hoãn, đổi hạn hoặc đóng việc

| Tình huống | Người quyết định và cách xử lý |
| --- | --- |
| Cần chờ một người phản hồi, giao đồ hoặc bổ sung bằng chứng | Người phụ trách được **hoãn nhắc** khi đã có bước tiếp theo, lý do và ngày nhắc lại cụ thể. Ngày nhắc lại phải sau ngày hiện tại và chậm nhất vào hạn đang có hiệu lực. Việc vẫn mở và vẫn tra được cùng hạn gốc. |
| Việc ảnh hưởng nhận lại phòng, đang cản giao phòng tiếp hoặc đã quá hạn | Việc tiếp tục hiện trong danh sách ưu tiên. Người phụ trách được ghi mốc kiểm tra lại để phối hợp, và Mai quyết định phương án xử lý. Nếu một việc đang hoãn trở thành việc cản bàn giao, bỏ hoãn, nhắc ngay cho người phụ trách và Mai, đồng thời giữ hạn đang có hiệu lực cho tới khi Mai xác nhận đổi hạn nếu cần. |
| Hai bên thống nhất đổi ngày nhận, trả hoặc gia hạn giấy tờ | Mai cập nhật mốc trong hồ sơ liên quan. Việc đang mở nhận hạn mới, lưu hạn trước và lý do. Việc đang ở ngoài khoảng nhắc mới có thể được nhắc lại khi đến khoảng tương ứng. Một kỳ giấy tờ mới sau khi đã xử lý kỳ cũ được theo dõi riêng khi đến hạn nhắc. |
| Việc nội bộ cần thêm thời gian hoặc cần đổi người | Mai ghi lý do, hạn mới hoặc người tiếp nhận. Nếu từng quá hạn, lịch sử vẫn ghi mốc quá hạn trước đó. Khi việc đang cản bàn giao, thay đổi hạn nội bộ vẫn giữ ảnh hưởng đến lượt kế tiếp và yêu cầu Mai quyết định xử lý hoặc đổi lịch lượt đó. |
| Đã thực hiện một phần công việc | Người phụ trách ghi phần đã làm và phần còn lại. Ví dụ Tùng thay lõi khóa xong, việc còn mở tới khi Mai kiểm tra bộ chìa mới và xác nhận phòng sẵn sàng. Nếu phòng còn một điều kiện khác, việc xử lý khóa có thể đóng sau khi được xác nhận riêng, còn phòng tiếp tục **Cần chuẩn bị**. |
| Còn bất đồng hoặc chưa đủ căn cứ | Người phụ trách ghi ý kiến của các bên, căn cứ đang có và mốc xác minh lại. Mục đồ còn mở tới khi có kết quả hoặc quyết định xử lý có căn cứ được Mai xác nhận. Nếu việc tiếp quản phòng đã được xác minh, việc nhận lại phòng có thể đóng riêng. |

## 4. Xử lý quá hạn trong ca

1. **Nhận diện.** Việc còn mở sang ngày sau hạn xử lý theo ngày nghiệp vụ hiện **Quá hạn**. Việc cản lượt bàn giao được đưa lên ưu tiên ngay khi phát hiện, kể cả khi hạn còn ở phía trước. Mục phát sinh chưa được giao người hoặc chưa có hạn xử lý hiện cho Mai xem ngay và cần được phân công hoặc đặt hạn trong ngày.
2. **Báo người chịu trách nhiệm.** Khi mới quá hạn, nhắc người phụ trách và Mai. Danh sách đầu ca đưa các việc cản bàn giao lên trước, sau đó là việc quá hạn và việc đến hạn hôm nay. Nhắc lại trong ngày làm việc kế tiếp nếu việc còn mở. Đổi người phụ trách cần có người nhận rõ ràng để việc có người theo dõi liên tục.
3. **Quyết định trong ngày.** Người phụ trách cập nhật nguyên nhân, hành động kế tiếp và mốc kiểm tra. Mai chọn phương án phù hợp, chẳng hạn trực tiếp liên hệ, điều người xử lý, dời lịch nhận sang ngày đã thống nhất, bố trí phòng khác hoặc hủy lượt chưa từng giao nếu có căn cứ. Việc chưa xử lý vẫn hiện trong danh sách và giữ mức độ ảnh hưởng thực tế.
4. **Ghi nhận khi làm xong muộn hoặc nhập muộn.** Lưu ngày sự việc thực tế, thời điểm xác nhận và hạn đã áp dụng. Nếu đã thực hiện đúng hạn nhưng bổ sung biên bản muộn, phân biệt lúc hoàn thành với lúc ghi nhận. Việc từng hiện quá hạn vẫn tra được trong lịch sử xử lý.

## 5. Đi hết tình huống Bình

| Mốc | Việc và người xử lý | Trạng thái sau mốc |
| --- | --- | --- |
| **12–17/12 · Nhận phòng 201** | Ngày 12 việc nhận 201 xuất hiện cho Hùng, hạn 15. Sang 16 việc quá hạn. Mai gọi Bình và xác nhận lịch mới ngày 17. Hùng giao phòng ngày 17. | Cùng một việc đổi hạn từ 15 sang 17, giữ dấu vết đã quá hạn ngày 16. Việc **Đã xong** khi Hùng xác nhận nhận chỗ. |
| **18–19/12 · Đổi phòng** | Mai lập lượt 305 cho ngày 19. Việc nhận 305 xuất hiện cho Lan. Việc trả 201 của Hùng đổi hạn theo lịch chuyển sang 19. Sáng 19 Lan giao 305, chiều Hùng xác nhận nhận lại 201. | Việc nhận 305 xong vào buổi sáng. Việc trả 201 còn hiện đến buổi chiều. Việc trả 305 tới hạn ngày 20 và thuộc Lan. |
| **20/12 · Chờ xác minh rồi trả 305** | Buổi sáng Bình báo đã dọn. Lan giữ việc nhận lại phòng mở để xác minh. Buổi chiều Lan tiếp quản và ghi thiếu chìa, thiếu ấm. Mai giao Tùng xử lý khóa trước lượt kế tiếp và giao Lan thu hồi ấm, hạn 22/12. | Việc trả 305 **Đã xong**. Có hai việc còn mở. Việc khóa ưu tiên vì phòng **Cần chuẩn bị**. Việc ấm có hạn và người phụ trách riêng. |
| **21/12 · Kiểm tra khóa** | Tùng thay lõi khóa. Mai kiểm tra và xác nhận phòng sẵn sàng. Lan đã hẹn Bình mang ấm ngày 22 nên có thể hoãn nhắc việc ấm tới ngày đó. | Việc khóa **Đã xong** và phòng sẵn sàng. Việc ấm vẫn mở, hạn 22/12. |
| **22/12 · Nhận lại ấm** | Bình mang ấm đến. Lan đối chiếu thực nhận. Mai xác nhận kết quả. | Việc ấm **Đã xong**. Biên bản trả ngày 20 vẫn giữ ghi nhận thiếu tại thời điểm bàn giao. |
| **Nhánh khác · Sang 23/12 chưa nhận ấm** | Việc ấm quá hạn, Lan và Mai nhận nhắc. Lan ghi kết quả liên hệ và mốc kiểm tra. Nếu Bình bảo lưu, Mai đối chiếu bằng chứng và giữ việc mở tới khi có kết luận. | Việc ấm tiếp tục hiện **Quá hạn**. Phòng 305 vẫn sẵn sàng nếu mọi điều kiện bàn giao đã được xử lý. |

## 6. Checklist nghiệm thu nghiệp vụ

Đánh dấu đạt khi đối chiếu được cùng đầu việc hoặc lần phát sinh tương ứng, người chịu trách nhiệm, hạn đang áp dụng, trạng thái, người cần được nhắc và kết quả ở hồ sơ liên quan. Ba ca ngoại lệ dùng các nhánh riêng từ tình huống của Bình.

### Luồng chính của Bình

- [ ] **12–17/12 · Nhận phòng 201.** Ngày 12, một việc nhận chỗ tự xuất hiện cho Hùng, hạn 15. Sang 16, việc **Quá hạn**, Hùng và Mai được nhắc. Mai xác nhận lịch mới ngày 17 trên cùng lượt, việc đang có nhận hạn 17 và giữ lịch sử quá hạn. Hùng giao phòng ngày 17, việc **Đã xong** theo biên bản nhận.
- [ ] **18–19/12 · Đổi sang phòng 305.** Việc nhận 305 tự xuất hiện cho Lan. Việc trả 201 của Hùng đổi hạn sang 19, giữ mốc trước. Nhận 305 buổi sáng chỉ đóng việc nhận tại 305. Việc trả 201 vẫn mở tới khi Hùng tiếp quản và xác nhận vào buổi chiều. Việc trả 305 có hạn 20 và thuộc Lan.
- [ ] **20/12 · Trả 305, thiếu chìa và ấm.** Buổi sáng Bình báo đã dọn, việc trả còn mở để Lan xác minh. Buổi chiều Lan xác nhận đã tiếp quản, việc trả **Đã xong**. Có hai việc phát sinh. Tùng nhận việc khóa và Lan nhận việc ấm. Cùng một nguyên nhân thiếu chìa đang cản bàn giao dùng một việc để theo dõi cả chênh lệch và việc xử lý khóa.
- [ ] **21/12 · Hoãn nhắc ấm và hoàn tất khóa.** Lan hoãn nhắc việc ấm tới ngày Bình hẹn trả là 22, giữ hạn 22 và ghi lý do. Việc vẫn mở. Tùng báo đã thay lõi, việc khóa tiếp tục theo dõi tới khi Mai kiểm tra kết quả. Khi Mai xác nhận xong và phòng đã đủ điều kiện, việc khóa **Đã xong** và phòng sẵn sàng. Nếu còn điểm khác cản bàn giao, phòng vẫn **Cần chuẩn bị**.
- [ ] **22/12 · Bình trả ấm như hẹn.** Việc nhắc lại trong ngày 22. Lan xác minh đồ thực nhận và Mai xác nhận kết quả. Việc **Đã xong**, tra được ngày, người xác nhận và căn cứ. Biên bản ngày 20 vẫn phản ánh tình trạng thiếu ấm lúc bàn giao.
- [ ] **Nhánh quá hạn · Sang 23/12 chưa có ấm.** Việc **Quá hạn** với hạn 22. Lan và Mai được nhắc. Lan ghi việc đã làm và mốc kiểm tra tiếp theo. Mở thông báo hoặc ghi đã liên hệ vẫn để việc mở. Phòng 305 tiếp tục sẵn sàng nếu các điều kiện bàn giao đã được xử lý.

### Ngoại lệ 1 · Đổi người phụ trách khi việc còn mở

- [ ] **Lan nghỉ trước ngày nhận lại ấm.** Mai phân công Hùng tiếp nhận. Khi Hùng xác nhận nhận việc, đầu mối chuyển từ Lan sang Hùng trên cùng việc thu hồi ấm. Hùng nhận được tình trạng hiện tại, lịch hẹn với Bình, hạn 22/12 và bước tiếp theo. Lịch sử ghi người giao, người nhận và thời điểm. Trong lúc chờ, Lan giữ đầu mối nếu còn trong ca; nếu Lan đã rời ca, Mai giữ đầu mối tạm thời.
- [ ] **Đổi người khi đang hoãn.** Vào ngày 21, Hùng được báo ngay về việc đã tiếp nhận. Ngày nhắc lại 22/12, hạn 22/12, ghi chú liên hệ và trạng thái đang xử lý được giữ. Đến ngày nhắc lại, Hùng là người nhận nhắc theo trách nhiệm hiện tại.
- [ ] **Đổi người khi đã quá hạn.** Nếu sang 23/12 Mai mới chuyển việc cho Hùng, Hùng thấy ngay việc **Quá hạn**, với hạn 22/12 và lịch sử xử lý của Lan. Hùng cập nhật bước tiếp theo và Mai tiếp tục điều phối. Chỉ việc đang có được chuyển giao.

### Ngoại lệ 2 · Việc đang hoãn trở thành việc cản bàn giao

Trong nhánh này, ngày 20/12 chiếc chìa thiếu ban đầu được ghi là chìa tủ, chưa ảnh hưởng đến giao phòng. Việc thu hồi đã hoãn nhắc đến 22/12. Ngày 21/12, Lan đối chiếu lại và phát hiện đây là chìa mở cửa phòng 305, trong khi có người hẹn nhận phòng cùng ngày.

- [ ] **Ưu tiên thay đổi ngay khi có kết quả xác minh.** Mai xác nhận phòng 305 **Cần chuẩn bị**. Việc thu hồi chìa đang có hết hoãn, lên ưu tiên **Cản bàn giao** và nhắc ngay người đang phụ trách cùng Mai. Lý do hoãn cũ và lý do đổi mức ưu tiên còn tra được.
- [ ] **Mai ra quyết định trước lượt bàn giao.** Mai có thể giao Tùng xử lý khóa và xác nhận mốc cần xong trước giờ giao phòng, hoặc dời lịch, đổi phòng cho lượt tiếp theo. Thay người hoặc đổi hạn được ghi riêng trên cùng việc. Lượt kế tiếp vẫn **Chờ nhận chỗ** cho tới khi phòng đủ điều kiện và được giao thực tế.
- [ ] **Kiểm tra kết quả trước khi đóng.** Tùng báo đã làm xong, Mai xác nhận khóa đã xử lý. Khi hết các điều kiện cản giao phòng, Mai xác nhận phòng sẵn sàng. Việc chìa có kết quả kiểm tra riêng; việc ấm vẫn theo hạn và người phụ trách của nó.

### Ngoại lệ 3 · Đóng nhầm và phải mở lại

- [ ] **Ngày 22 ghi nhầm đã nhận ấm, ngày 23 phát hiện chưa nhận.** Mai mở lại chính việc thu hồi ấm, ghi lý do và đính chính ghi nhận thực nhận. Tra được lần đóng ngày 22 cùng với đính chính ngày 23. Việc trở về **Đang xử lý** vì Lan đã liên hệ Bình, giữ hạn 22/12 và hiện **Quá hạn** ngay. Người đang phụ trách và Mai được nhắc.
- [ ] **Phát hiện đóng nhầm trước hạn và chưa ai thực hiện.** Mai mở lại việc về **Cần làm**. Hạn đang có hiệu lực được giữ. Việc hiện lại để người phụ trách tiếp tục và chỉ báo quá hạn nếu qua hạn mà vẫn còn mở.
- [ ] **Ảnh hưởng đúng hồ sơ liên quan.** Mục ấm trở về **Còn mở**. Lượt 305 vẫn **Đã trả chỗ** và phòng vẫn sẵn sàng nếu việc ấm không cản bàn giao. Nếu đối chiếu ở một nhánh khác cho thấy việc khóa đã đóng nhầm và điều kiện cản giao vẫn tồn tại, Mai mở lại việc khóa, xác nhận phòng **Cần chuẩn bị** và xử lý lượt sắp nhận theo tình trạng thực tế.
- [ ] **Đóng lại bằng kết quả mới.** Khi Lan thực nhận ấm hoặc Mai có kết luận đủ căn cứ, ghi ngày và người xác nhận mới rồi đóng lại. Tra được cả lần đóng nhầm, lần mở lại và kết quả cuối. Nếu lần xử lý trước đã đúng và sau đó có một sự cố mới, sự cố mới có việc riêng.

### Các ca đối chiếu bổ sung

- [ ] **Mai hủy lịch trước khi giao phòng.** Việc giao phòng chuyển **Không còn áp dụng**, kèm lý do và người xác nhận. Việc đã quá hạn trước khi hủy vẫn tra được trong lịch sử.
- [ ] **Việc tự tạo và nhắc lặp.** Việc liên hệ hoặc kiểm tra thêm có hồ sơ liên quan, người phụ trách, hạn và kết quả mong đợi. Các lần nhắc tiếp tục theo cùng việc còn mở. Nếu là công việc thực hiện định kỳ, mỗi kỳ có hạn và kết quả riêng.
