# Tiếp nhận phản ánh của người ở và tạm ngưng xếp chỗ

**Đề xuất nghiệp vụ ngày 15/12/2026** · Tình huống Bình ở phòng 305

Khi Bình báo rò nước, Hùng tiếp nhận và giữ đầu mối phản hồi. Lan xác minh phòng, Mai quyết định phạm vi tạm ngưng và xử lý các lượt bị ảnh hưởng, Tùng sửa chữa. Phòng chỉ được đưa lại vào danh sách có thể xếp sau khi người có thẩm quyền kiểm tra và xác nhận mở lại. Lượt của Bình vẫn phản ánh việc nhận, ở và trả phòng thực tế.

Bản `main` tại `f4e6424` đã có lượt cư trú, lịch bàn giao theo ngày, việc cản bàn giao, điều kiện chuẩn bị phòng và giao ca. Nhãn **Tạm ngưng** của địa điểm hiện mang ý nghĩa mô tả. Tài liệu này đề xuất bổ sung luồng tiếp nhận phản ánh và quyết định tạm ngưng có hiệu lực theo khoảng ngày. [Luồng cư trú và bàn giao](./2026-12-09-residency-operations-end-to-end-business-design.md) · [Việc cần làm chủ động](./2026-12-09-active-todos-business-design.md) · [Quy tắc địa điểm](./2026-11-13-business-rules-design.md) · [Lịch bàn giao](../plans/2026-12-14-post-wave-19-roadmap.md)

## 1. Phạm vi và trách nhiệm

Phạm vi đầu tiên là nhân viên ghi phản ánh nhận qua gọi điện, tin nhắn hoặc trực tiếp, và áp dụng tạm ngưng cho từng phòng. Quy tắc tạm ngưng cả tầng được mô tả để dùng khi mở rộng phạm vi vận hành. Mốc trong ví dụ minh họa thứ tự xử lý. Thời hạn phản hồi của từng ca do đơn vị vận hành chốt khi dùng thử.

| Người | Trách nhiệm | Bàn giao hoặc quyết định |
| --- | --- | --- |
| **Bình · Người phản ánh** | Mô tả điều quan sát được, cung cấp vị trí và thời điểm nếu nhớ, phối hợp cho kiểm tra phòng, phản hồi nếu lỗi còn xảy ra. | Có thể báo tiếp theo cùng phản ánh sau khi đã trả phòng. |
| **Hùng · Người nhận tin, đầu mối phản hồi** | Ghi phản ánh, xác nhận đã nhận tin, hẹn mốc cập nhật, báo Mai khi cần ưu tiên, thông báo tiến độ và kết quả cho người báo. | Nếu được giao quyền trực ca, có thể tạm chặn ngay khi có căn cứ phòng có thể không sử dụng được. Giữ đầu mối đến khi người nhận ca xác nhận. |
| **Lan · Người kiểm tra và bàn giao phòng 305** | Xác minh đúng phòng, khu vực bị ảnh hưởng và khả năng sử dụng. Kiểm tra lại sau khi sửa và thực hiện nhận, trả phòng theo tình hình thực tế. | Giao kết quả và căn cứ kiểm tra cho Mai. Có thể tạm chặn nếu đang trực và có quyền tương ứng. |
| **Mai · Người quản lý địa điểm** | Kết luận mức ảnh hưởng, phân công và đặt hạn từng việc. Quyết định giữ hoặc bỏ chặn tạm, tạm ngưng chính thức, gia hạn, mở lại và phương án cho từng lượt bị ảnh hưởng. | Chỉ Mai hoặc người được ủy quyền trong ca xác nhận các quyết định này. Mai giữ đầu mối tạm thời nếu người nhận tin đã hết ca và chưa có người tiếp nhận. |
| **Tùng · Người khắc phục** | Nhận việc, báo dự kiến hoàn thành, ghi việc đã làm và phần còn lại, gửi kết quả để kiểm tra. | Trạng thái **Chờ kiểm tra kết quả** được dùng khi Tùng báo sửa xong. Lan kiểm tra và Mai xác nhận kết quả để khép việc. |

## 2. Tiếp nhận, xử lý và phản hồi

### A1. Ghi nhận và hẹn phản hồi

1. Hùng ghi người báo và kênh liên hệ phù hợp, thời điểm nhận tin, thời điểm người ở quan sát sự cố nếu biết, phòng được báo, mô tả, mức ảnh hưởng người ở ghi nhận và ảnh hoặc ghi chú nếu có. Liên kết với lượt của Bình tại thời điểm sự việc nếu xác định được. Nếu phòng hay lượt chưa chắc chắn, ghi **Chờ xác minh** và giao người làm rõ.
2. Hùng cấp mã phản ánh, báo đã nhận và hẹn mốc cập nhật tiếp theo. Ghi riêng **giờ xác nhận đã nhận tin**, **giờ hẹn cập nhật cho người ở** và **hạn hoàn thành việc xử lý**. Khi chưa biết ngày sửa xong, Hùng vẫn hẹn thời điểm sẽ báo lại.
3. Mỗi phản ánh còn mở có một đầu mối phản hồi. Hồ sơ giao ca ghi người báo, phòng, việc liên quan, việc đã làm, mốc hẹn gần nhất và bước tiếp theo. Người bàn giao giữ trách nhiệm đến khi người mới tiếp nhận. Nếu mốc hẹn đã lỡ, người nhận ca thấy cả mốc cũ và thời điểm cập nhật mới.

### A2. Xác minh và phân loại theo ảnh hưởng

| Kết quả sơ bộ | Hành động |
| --- | --- |
| **Cần xử lý ngay** · Có căn cứ phòng có thể không tiếp tục sử dụng được hoặc sự cố đang lan sang chỗ khác. | Báo ngay Mai/người được ủy quyền và người trực tại chỗ. Người có quyền trực ca có thể tạm chặn xếp chỗ, ghi căn cứ, phòng và hạn xác minh. Mai quyết định riêng việc Bình có thể tiếp tục ở, cần bố trí chỗ khác hay cần báo cho người ở quanh đó. |
| **Có thể ảnh hưởng lượt bàn giao kế tiếp** · Bình vẫn sử dụng được phòng trong ví dụ, nhưng cần kiểm tra hoặc sửa trước khi giao tiếp. | Lan kiểm tra, Mai đặt việc ưu tiên và quyết định có tạm ngưng xếp chỗ hay chỉ cần điều kiện chuẩn bị cho lượt kế tiếp. Chốt phương án trước mốc bàn giao bị ảnh hưởng. |
| **Xử lý thông thường** · Phòng đang sử dụng được và việc cần làm không cản bàn giao. | Giao người, hạn và kết quả mong đợi nếu cần xử lý. Hùng cập nhật người báo theo mốc đã hẹn. |

Nếu chưa tiếp cận được phòng, Lan ghi lần liên hệ, người phối hợp và mốc kiểm tra lại. Khi có căn cứ ảnh hưởng nghiêm trọng, giữ chặn tạm cho đúng phạm vi và chuyển Mai quyết định ngay. Khi kết quả kiểm tra cho thấy phòng sử dụng bình thường, Mai có thể bỏ chặn tạm với căn cứ ghi nhận được và xử lý phản ánh theo mức thực tế.

### A3. Gộp cùng sự cố, phân công theo kết quả cần đạt

- Một phản ánh lưu lời báo và lịch sử phản hồi của một người. Hai phản ánh được liên kết vào cùng việc xử lý khi Mai xác minh chúng cùng vị trí thực tế, cùng đợt phát sinh và cùng kết quả cần khắc phục. Cùng số phòng là dấu hiệu để đối chiếu. Bình và một người khác vẫn nhận phản hồi theo từng hồ sơ của mình.
- Giao mỗi việc một người chính, hạn và điều kiện kiểm tra. Ví dụ Tùng nhận việc **Xử lý rò nước 305**, với kết quả cần ghi là nguồn rò đã xử lý, Lan kiểm tra lại khu vực bị ảnh hưởng và ghi nhận tình trạng sau kiểm tra. Việc thay khóa do thiếu chìa và việc thu hồi ấm giữ người, hạn và kết quả riêng.
- Nếu lời báo gồm hai vấn đề độc lập, theo dõi hai việc liên quan đến cùng phản ánh. Nếu vẫn đang xác minh trùng, người phụ trách được giao mốc đối chiếu. Khi xác minh hai việc đã mở trùng nhau, Mai giữ một việc chính và ghi việc còn lại là trùng, chuyển căn cứ và liên kết về việc chính. Mỗi lần gửi lại cùng lời báo của cùng người bổ sung thông tin vào phản ánh đang có.

### A4. Kiểm tra, trả lời và mở lại

Luồng chính của phản ánh là **Đã tiếp nhận → Đang xác minh → Đang xử lý → Chờ phản hồi người báo → Đã kết thúc**. Nếu kết luận thông tin sai, không còn việc cần xử lý hoặc đã được giải quyết qua hồ sơ liên quan, ghi kết luận, người xác nhận và căn cứ rồi chuyển sang bước phản hồi. Một lần xác minh xong và trả lời ngay có thể hoàn tất hai bước trong cùng ca.

Tùng báo việc đã làm. Lan kiểm tra tại chỗ và ghi kết quả, thời điểm kiểm tra, phần còn vướng và bằng chứng phù hợp. Mai xác nhận kết quả, Hùng báo cho Bình. Phản ánh kết thúc khi đã gửi kết quả qua kênh phù hợp, hoặc khi Mai chốt đã thực hiện đủ các lần liên hệ theo quy định của đơn vị và ghi rõ kết quả liên hệ. Có thể kết thúc một phần việc đã đủ căn cứ, còn phản ánh tiếp tục theo dõi phần người ở đang chờ.

Nếu Bình báo rò lại, Mai đối chiếu kết quả kiểm tra cũ. Nếu lần trước khép nhầm hoặc cùng sự cố chưa được khắc phục dứt điểm, mở lại cùng việc, giữ lịch sử và đánh giá lại khả năng giao phòng ngay. Nếu phát sinh một đợt rò mới sau lần sửa đã được xác nhận đúng, mở việc mới và liên kết hồ sơ trước. Trường hợp chưa phân biệt được, giao Lan xác minh và quyết định chặn tạm dựa trên hiện trạng.

Khi trả lời người báo, Hùng cung cấp tình trạng và kết quả liên quan đến phản ánh của họ. Lịch bàn giao và giao ca hiển thị lý do vận hành, người đang xử lý và bước tiếp theo. Thông tin liên hệ, ảnh sinh hoạt trong phòng và nội dung trao đổi được xem theo vai trò có trách nhiệm với hồ sơ.

## 3. Tạm ngưng xếp chỗ theo thời gian

### B1. Lập quyết định và quản lý mốc mở lại

Mai ghi phòng hoặc khu vực, lý do, nguồn phát sinh nếu có, người phụ trách, ngày bắt đầu, ngày cuối dự kiến, mốc xem lại và căn cứ cần có để mở lại. Tạm ngưng có thể phát sinh từ phản ánh hoặc một kế hoạch sửa chữa đã biết trước. Nếu chưa dự kiến được ngày cuối, bắt buộc có mốc xem lại và đầu mối chịu trách nhiệm.

| Tình trạng | Khi nào áp dụng | Hiệu lực đối với xếp chỗ |
| --- | --- | --- |
| **Đã lên lịch tạm ngưng** | Mai duyệt trước ngày bắt đầu. | Chặn xếp các lượt giao với khoảng đã duyệt, kể cả khi hiện tại phòng vẫn sử dụng bình thường. |
| **Tạm chặn chờ xác minh** | Người trực có quyền ghi nhận rủi ro cần kiểm tra ngay. | Chặn ngay từ thời điểm ghi quyết định. Mai xác nhận tạm ngưng chính thức trên cùng hồ sơ hoặc bỏ chặn có căn cứ. Đến mốc xem lại thì báo Mai, trạng thái chặn tiếp tục có hiệu lực đến khi có quyết định. |
| **Đang tạm ngưng** | Đến ngày bắt đầu, hoặc Mai duyệt áp dụng ngay. | Chặn xếp lượt giao khoảng. Mai có thể đổi mốc dự kiến, kèm lý do và rà lại danh sách bị ảnh hưởng. |
| **Chờ xác nhận mở lại** | Chặn đã có hiệu lực và tới mốc kiểm tra mở lại hoặc các việc liên quan đã báo xong. | Tiếp tục chặn nhận phòng thực tế. Khi hết ngày cuối mà chưa mở lại, tiếp tục chặn xếp mới cho tới khi Mai mở lại hoặc cập nhật khoảng dự kiến trên quyết định đang theo dõi. |
| **Đã mở lại / Đã hủy** | Mai xác nhận đủ điều kiện mở lại, hoặc hủy một lịch chặn chưa áp dụng hay một chặn tạm đã xác minh nhầm. | Bỏ hiệu lực của quyết định này từ thời điểm xác nhận. Khoảng và lý do ban đầu, các lần điều chỉnh và kết quả xác nhận vẫn tra được. Các chặn khác tiếp tục áp dụng theo phạm vi của chúng. |

**Cách tính ngày đề xuất.** Khoảng dự kiến tính cả ngày đầu lẫn ngày cuối, theo ngày nghiệp vụ của địa điểm. Ví dụ dự kiến chặn **19–21/12** thì ngày **21/12** vẫn nằm trong khoảng, **22/12** là ngày đầu tiên ngoài khoảng. Một lượt 18–19/12 hoặc 21–22/12 đều giao khoảng. Khi kế hoạch tạm ngưng còn trong hạn và có ngày cuối, lượt bắt đầu sau khoảng có thể xếp theo sức chứa với nhãn **Chờ kiểm tra mở lại**. Lượt đó giữ suất theo quy tắc hiện có và chỉ được giao nếu đã xác nhận mở lại. Nếu ngày cuối chưa xác định hoặc đã qua mà chưa có quyết định mới, chặn xếp mới và đưa các lượt đã hẹn sau đó vào danh sách cần rà soát.

**Hiệu lực thực tế trong ngày.** Với chặn lập ngay trong ca, lưu giờ quyết định có hiệu lực. Khi mở lại sớm hoặc mở lại trong ngày cuối, chỉ cho xếp/giao sau giờ xác nhận và sau khi đủ các điều kiện khác. Ví dụ Mai xác nhận lúc 11:00 ngày 21/12 thì một lượt mới có thể được xếp hoặc giao sau 11:00 nếu đáp ứng sức chứa theo ngày và các điều kiện bàn giao. Các lượt đã được giao trước giờ phát sinh sự cố giữ nguyên lịch sử. Ghi nhận muộn lưu riêng giờ sự việc và giờ quyết định. Nếu phát hiện đã có lượt được giao trong khoảng lẽ ra cần chặn, Mai rà soát trường hợp đó theo thực tế.

### B2. Tính khả năng xếp chỗ và rà lượt bị ảnh hưởng

- Trên **Chỗ trống** và **Lịch bàn giao**, cho biết riêng số suất theo sức chứa, tình trạng tạm ngưng và các điều kiện chuẩn bị còn mở. Ví dụ ngày 21/12 có **1 suất theo sức chứa, đang tạm ngưng vì rò nước**. Chỉ coi phòng là lựa chọn có thể xếp khi toàn bộ khoảng yêu cầu đáp ứng sức chứa và nằm ngoài thời gian chặn. Đến lúc giao phòng thực tế, kiểm tra thêm điều kiện chuẩn bị và xác nhận mở lại nếu có.
- Kiểm tra tạm ngưng khi xếp lượt mới, khôi phục lượt chưa nhận, đổi phòng hoặc đổi khoảng ngày, lập lượt chuyển đến và xác nhận nhận phòng. Quyền chấp nhận vượt sức chứa chỉ dùng cho sức chứa. Nếu nơi nhận đang bị chặn, Mai chọn chỗ khác, đổi mốc hoặc xác nhận mở lại có căn cứ trước khi giao. **Xác nhận trả phòng, bàn giao lại phòng và ghi nhận người đang ở thực tế vẫn thực hiện được.** Mai xử lý riêng các đề nghị gia hạn có ngày ở thêm giao với phần bị chặn. Nếu người vẫn ở, ghi nhận đúng việc ở thực tế và quyết định xử lý. Lượt mới tiếp tục chịu điều kiện tạm ngưng của phòng.
- Những lượt **đã xếp nhưng chưa nhận** có ít nhất một ngày ở nằm trong khoảng tạm ngưng hiện trong danh sách ảnh hưởng. Theo dõi một lượt chuyển phòng ở mốc nhận phòng đích. Nếu chưa chuyển, mốc trả phòng nguồn tiếp tục căn cứ vào kế hoạch và việc thực tế. Việc cần điều phối hiện một lần trên mỗi lượt, kèm tất cả lý do đang cản.
- Những lượt **đang ở** hiện ở nhóm cần kiểm tra ảnh hưởng đến người đang ở để Mai quyết định ở tiếp, bố trí chỗ tạm hoặc chuyển phòng. Nếu chuyển thật, ghi nhận theo hai lượt và biên bản như nghiệp vụ hiện có. Lượt nhận, trả hoặc chuyển đã hoàn tất giữ kết quả thực tế.
- Trước mốc nhận bị ảnh hưởng, Mai giao người liên hệ và chọn giữ lịch chờ mở lại nếu còn đủ thời gian, thống nhất dời ngày, thống nhất đổi phòng hoặc hủy lượt chưa nhận khi đủ căn cứ. Phương án chờ có hạn quyết định cụ thể. Nếu chưa có phòng thay thế, Mai giữ đầu mối, hẹn thời điểm cập nhật và báo rõ phương án còn đang xác minh. Nếu chưa liên lạc được, lưu lần liên hệ, người phụ trách và mốc thử lại. Lượt vẫn giữ lịch cũ và được đánh dấu **Cần điều phối** tới khi Mai xác nhận phương án. Đến giờ nhận, Lan chỉ xác nhận được giao phòng khi đã hết chặn và đủ điều kiện bàn giao.
- Trước khi đổi sang phòng khác, Mai kiểm tra **toàn bộ khoảng ở** có đủ sức chứa, nằm ngoài các khoảng tạm ngưng và rà điều kiện bàn giao. Sau khi người ở đồng ý và Mai cập nhật lịch, việc nhận đang mở theo mốc mới, giữ hạn cũ và lịch sử. Khi phòng cũ mở lại, hệ thống cập nhật khả năng xếp chỗ và giữ phương án đã xác nhận với người ở.

### B3. Mở lại, gia hạn và áp dụng nhiều chặn

1. **Kiểm tra.** Lan ghi đã kiểm tra điều kiện nào, kết quả, thời điểm và bằng chứng. Mai được chọn mở lại sớm nếu kết quả đủ căn cứ. Khi chưa đạt, Mai gia hạn hoặc giữ chờ mở lại, đặt mốc kiểm tra mới và rà lại các lượt bị ảnh hưởng. Lịch sử giữ cả ngày dự kiến trước, lý do đổi, người xác nhận và giờ mở thực tế.
2. **Đánh giá từng điều kiện.** Khi kiểm tra đã hết rò nước, Mai có thể xác nhận xong việc sửa nước. Nếu chìa cửa vẫn thiếu, phòng vẫn **Cần chuẩn bị** theo điều kiện khóa. Trong luồng chính, Mai chốt mở lại xếp chỗ và xác nhận đủ điều kiện bàn giao sau khi đã kiểm tra cả nước và khóa. Việc thu hồi ấm có thể tiếp tục nếu Mai xác nhận nó không cản lượt kế tiếp.
3. **Áp dụng đồng thời.** Một phòng có thể nằm trong nhiều quyết định tạm ngưng. Bỏ chặn rò nước ở 305 chỉ bỏ lý do này. Nếu cả tầng còn chặn do sửa đường nước chung, 305 tiếp tục bị chặn. Khi mở một phần tầng, Mai xác nhận các phòng đã kiểm tra, cập nhật phạm vi còn hiệu lực và rà lại các lượt tương ứng. Các phòng chưa kiểm tra tiếp tục bị chặn.
4. **Chốt điều phối.** Sau khi mở lại hoặc gia hạn, rà lại các lượt còn chờ quyết định. Giữ lịch sử từ lịch gốc đến phương án cuối, kể cả người được liên hệ, giờ liên hệ, kết quả và việc nhận tương ứng. Nếu lịch hoặc phạm vi chặn đã thay đổi trong lúc Mai đang xem, Mai kiểm tra lại ảnh hưởng trước khi xác nhận phương án. Nếu xác nhận mở lại nhầm, Mai đính chính, áp dụng lại chặn từ lúc phát hiện và rà những lượt đã xếp hoặc đã giao kể từ lúc mở nhầm.

## 4. Kịch bản chính của Bình ở phòng 305

Bình chuyển từ 201 sang 305 ngày 19/12, trả 305 ngày 20/12, còn việc khóa và thu hồi ấm. Khóa được kiểm tra ngày 21/12 như trong kịch bản trước. Trong ca mới, giả định An hẹn nhận 305 lúc 09:00 ngày 21/12 và Mai xác minh được phòng 306 đủ điều kiện cho toàn bộ kỳ ở của An.

| Mốc | Ai làm gì | Kết quả cần nhìn thấy |
| --- | --- | --- |
| **19/12 · 18:00** | Bình gọi Hùng vì nước rò trong khu vệ sinh 305. Hùng lập phản ánh gắn đúng lần ở 305, gửi mã, hẹn cập nhật trước 19:30 và chuyển Lan kiểm tra. | Một phản ánh có Hùng làm đầu mối. Lịch sử cho thấy Bình đã nhận 305 và đã trả 201 theo biên bản có sẵn. |
| **19/12 · 18:15–19:30** | Lan xác minh rò nước, ghi vị trí và ảnh hưởng. Trong giả định của ca này, Mai cho Bình ở tiếp đến lịch trả ngày 20, tạm ngưng nhận lượt mới ở 305 trong khoảng 19–21/12, giao Tùng khắc phục và hẹn kiểm tra lại sáng 21. Hùng báo phương án cho Bình đúng mốc đã hẹn. | 305 có chặn rò nước. Một việc sửa nước được giao Tùng. Lượt của Bình **Đã nhận chỗ**. Lượt của An nổi lên vì giao khoảng tạm ngưng. |
| **20/12 · Trước giờ An đến** | Mai kiểm tra 306 cho toàn bộ kỳ ở của An. An đồng ý đổi phòng, Mai xác nhận trên lượt đã xếp và ghi kết quả liên hệ. Lan bố trí việc bàn giao theo lịch mới. | Lượt của An **Chờ nhận chỗ** ở 306. Việc nhận đang có theo phòng mới, lịch 305 và lý do đổi vẫn xem lại được. |
| **20/12 · Trả phòng** | Buổi sáng Bình báo đã dọn, Lan giữ lượt chờ xác minh cho đến khi tiếp quản. Buổi chiều Lan xác nhận trả 305, ghi thiếu chìa và ấm. | Lượt của Bình **Đã trả chỗ** với ngày ở cuối là 20/12. Có ba đầu việc riêng, gồm rò nước, khóa và thu hồi ấm. Ngày kế tiếp phòng có thể còn suất theo lịch nhưng vẫn bị chặn và còn điều kiện khóa. |
| **21/12 · 09:00–11:00** | Tùng báo đã sửa rò nước. Lan kiểm tra, Mai xác nhận kết quả nước. Trước khi khóa được xác nhận, lần thử giao 305 vẫn dừng vì khóa còn cản. Sau khi kiểm tra khóa lúc 11:00, Mai xác nhận mở lại sớm. Hùng báo kết quả cho Bình qua kênh đã thống nhất. | Giữ được khoảng dự kiến 19–21 và giờ mở thực tế 11:00 ngày 21. Phòng 305 lại đủ điều kiện xếp/giao nếu còn suất và đáp ứng các kiểm tra bàn giao. Lượt An theo lịch 306. Việc thu hồi ấm còn mở theo hạn của Lan. |

## 5. Ca nghiệm thu nghiệp vụ

Mỗi ca là một nhánh độc lập từ dữ liệu nêu trong mục **Điều kiện ban đầu**. Các ca kiểm tra cả phản ánh, việc xử lý, quyết định tạm ngưng và lượt cư trú khi có liên quan.

### UAT-305-01 · Tiếp nhận và kết thúc phản ánh đúng lượt (A1, A4)

- **Điều kiện ban đầu.** Bình đã chuyển sang 305. Vẫn tra được lượt cũ tại 201.
- **Người thực hiện.** Bình, Hùng, Lan, Mai và Tùng.
- **Các bước.** Bình gọi báo rò. Hùng ghi mã, giờ nhận và mốc hẹn, Lan xác minh, Mai phân công, Tùng báo xong, Lan kiểm tra, Mai xác nhận, Hùng báo lại Bình.
- **Kết quả mong đợi.** Phản ánh gắn đúng lượt 305. Lịch sử có mốc nhận, hẹn, kết quả kiểm tra và giờ phản hồi. Việc sửa hoàn tất theo căn cứ kiểm tra. Phản ánh kết thúc sau khi ghi kết quả liên hệ.

### UAT-305-02 · Hai người cùng báo một sự cố (A3)

- **Điều kiện ban đầu.** Bình đã báo rò phòng 305. Một người khác báo cùng vũng nước từ khu vực chung.
- **Người thực hiện.** Hùng, Lan và Mai.
- **Các bước.** Hùng ghi người báo thứ hai. Lan đối chiếu vị trí, mốc và nguồn. Mai xác nhận cùng nguyên nhân. Thử lại với giả định nước bắt nguồn từ thiết bị khác.
- **Kết quả mong đợi.** Cùng sự cố thì có hai phản ánh, một việc sửa và hai lịch sử phản hồi. Hai nguyên nhân cần hai cách khắc phục thì hai việc được theo dõi riêng.

### UAT-305-03 · Chưa xác minh được và người nhận tin hết ca (A1, A2)

- **Điều kiện ban đầu.** Hùng chưa xác định được chi tiết rò. Lan chưa liên hệ được Bình để vào phòng. Sắp hết ca và sắp tới mốc đã hẹn cập nhật.
- **Người thực hiện.** Hùng, Lan và Mai.
- **Các bước.** Hùng thử liên hệ, ghi thông tin còn thiếu và đề nghị Lan tiếp nhận. Kiểm tra trước khi Lan nhận, sau đó cho Hùng rời ca, rồi Lan xác nhận nhận.
- **Kết quả mong đợi.** Có lần liên hệ, hẹn cập nhật và bước xác minh tiếp theo. Người chịu trách nhiệm lần lượt là Hùng, Mai trong thời gian chưa có người nhận, rồi Lan. Mốc đã hẹn vẫn truy được. Nếu đã lỡ hẹn, Lan thấy việc cần cập nhật ngay.

### UAT-305-04 · Tạm chặn ngay và xử lý báo nhầm (A2, B1)

- **Điều kiện ban đầu.** Có căn cứ nghi nước rò nghiêm trọng ở 305, Mai chưa có mặt. Hùng được giao quyền trực ca. Có lượt chuẩn bị nhận 305.
- **Người thực hiện.** Hùng, Lan và Mai.
- **Các bước.** Hùng tạm chặn và báo Mai. Thử xác nhận nhận phòng. Chạy hai nhánh khi Lan xác minh, gồm đúng phòng 305 và báo nhầm phòng.
- **Kết quả mong đợi.** Lượt đến bị chặn ngay, hiện người và hạn xác minh. Nếu đúng, Mai duyệt trên cùng hồ sơ. Nếu báo nhầm, Mai ghi căn cứ bỏ chặn 305 và rà đúng phòng bị ảnh hưởng. Lượt đã thực hiện trước đó giữ lịch sử.

### UAT-305-05 · Bình trả phòng trong khi đang bị chặn (B2)

- **Điều kiện ban đầu.** 305 đang tạm ngưng. Bình hẹn trả ngày 20/12. Có việc rò nước còn mở.
- **Người thực hiện.** Bình, Lan và Mai.
- **Các bước.** Bình báo đã dọn. Lan chờ xác minh rồi tiếp quản và xác nhận trả. Sau đó kiểm tra lịch và danh sách việc.
- **Kết quả mong đợi.** Trước khi xác nhận, lượt vẫn giữ suất theo quy tắc hiện có. Sau xác nhận, ngày ở cuối là 20/12 và việc trả hoàn tất. Việc rò nước tiếp tục xử lý. Suất có thể được tính lại cho ngày sau theo cư trú, còn hiệu lực chặn vẫn hiển thị riêng.

### UAT-305-06 · Giao khoảng, ngày biên và lượt sau khoảng dự kiến (B1, B2)

- **Điều kiện ban đầu.** 305 còn đủ sức chứa ở các ngày kiểm tra. Có lịch tạm ngưng 19–21/12 đang trong hạn, chưa mở lại.
- **Người thực hiện.** Mai và Lan.
- **Các bước.** Thử xếp 18–19, 21–22 và 22–23/12. Thử xác nhận giao lượt 22/12 khi đã qua ngày cuối mà Mai chưa mở lại. Thử khôi phục một lượt có ngày 21.
- **Kết quả mong đợi.** Hai khoảng đầu và lượt khôi phục giao khoảng bị chặn. Lượt 22–23 được xếp trước với cảnh báo chờ mở lại. Tới ngày 22 nếu chưa có xác nhận, bàn giao bị chặn, lượt vẫn giữ lịch và Mai có mục phải điều phối.

### UAT-305-07 · Dời hoặc đổi phòng cho lượt đã xếp (B2)

- **Điều kiện ban đầu.** An hẹn nhận 305 ngày 21. Phòng 306 còn chỗ ngày đầu nhưng đầy ngày giữa kỳ. Có phương án đổi ngày phù hợp đã kiểm tra.
- **Người thực hiện.** Mai, An và Lan.
- **Các bước.** Mai thử đổi sang 306 suốt kỳ ở, rà ngày bị trùng, rồi thống nhất ngày khác với An. Chạy lại khi 306 đủ điều kiện suốt kỳ và An đồng ý đổi phòng.
- **Kết quả mong đợi.** Mai biết ngày làm phương án 306 không khả thi trong nhánh đầu. Mỗi nhánh chỉ cập nhật lịch sau xác nhận phương án, giữ mốc cũ, lý do và kết quả liên hệ. Sau khi 305 mở lại, An tiếp tục theo phương án đã xác nhận.

### UAT-305-08 · Lượt chuyển đến và chưa liên lạc được (B2)

- **Điều kiện ban đầu.** Có người dự kiến chuyển từ 201 tới 305. Hai lần gọi chưa gặp người đó, phòng 201 chưa được tiếp quản lại và giờ nhận 305 sắp tới.
- **Người thực hiện.** Mai, Hùng và Lan.
- **Các bước.** Mai mở danh sách bị ảnh hưởng, ghi lần gọi và mốc thử lại, xem tình trạng hai phòng. Lan thử giao 305 khi chặn còn hiệu lực. Thử lại với giả định 201 đã được trả trước đó.
- **Kết quả mong đợi.** Có một lượt đích cần điều phối, giữ cùng đầu mối và mốc liên hệ. Thao tác xác nhận giao 305 bị chặn trong khoảng này. Lượt 201 chưa trả vẫn theo thực tế đang ở. Nếu đã trả, biên bản trả và kết quả đã xác nhận vẫn giữ, Mai phải bố trí phương án khác.

### UAT-305-09 · Quá mốc dự kiến và gia hạn (B1, B3)

- **Điều kiện ban đầu.** Tạm ngưng dự kiến đến hết 21/12. Sáng 22 chưa có kết quả đạt và có lượt hẹn ngày 22.
- **Người thực hiện.** Lan, Mai và Hùng.
- **Các bước.** Kiểm tra lịch đầu ca ngày 22, thử xếp và giao, rồi Mai đổi ngày dự kiến sang 23 và đặt mốc kiểm tra mới. Hùng cập nhật người bị ảnh hưởng.
- **Kết quả mong đợi.** Giữ chặn sau ngày 21 khi chưa xác nhận, chỉ rõ người cần quyết định và lượt cần báo lại. Giữ ngày 21 trong lịch sử, hiện hạn 23 và rà lại cả lượt vừa bị ảnh hưởng thêm.

### UAT-305-10 · Sửa xong nước, còn khóa, rồi mở lại trong ngày (B1, B3)

- **Điều kiện ban đầu.** 305 đang bị chặn vì nước đến hết 21/12, đồng thời có điều kiện khóa chưa xử lý. Việc ấm không cản giao.
- **Người thực hiện.** Tùng, Lan và Mai.
- **Các bước.** Tùng báo sửa nước xong. Lan kiểm tra và Mai xác nhận nước. Thử giao trước khi xác nhận khóa. Sau khi kiểm tra khóa, Mai xác nhận mở lại lúc 11:00 và Lan thử lại.
- **Kết quả mong đợi.** Ghi được kết quả nước riêng, giao phòng vẫn bị chặn trước khi đủ điều kiện. Sau 11:00 có thể giao nếu sức chứa và kiểm tra bàn giao đạt. Tra được giờ mở thực tế. Việc ấm còn mở trên cùng hạn đang có.

### UAT-305-11 · Chặn chồng nhau ở phòng và tầng (B3)

- **Điều kiện ban đầu.** Ca mở rộng phạm vi. 305 có chặn rò nước riêng và nằm trong tầng đang tạm ngưng, 306 có lịch nhận.
- **Người thực hiện.** Mai và Lan.
- **Các bước.** Kết thúc chặn riêng của 305. Thử xếp 305, rồi kiểm tra 306 và thu hẹp chặn của tầng để mở riêng 306.
- **Kết quả mong đợi.** 305 vẫn chặn theo phạm vi tầng. 306 mở sau khi có căn cứ, các phòng còn lại giữ phạm vi chặn. Mỗi lượt cần điều phối chỉ hiện một lần, cùng các lý do đang có hiệu lực.

### UAT-305-12 · Rò trở lại sau khi đã báo xong (A4, B3)

- **Điều kiện ban đầu.** Hùng đã báo kết quả và phản ánh đã kết thúc, Mai đã mở lại 305. Bình gửi thêm ảnh rò nước.
- **Người thực hiện.** Bình, Hùng, Lan và Mai.
- **Các bước.** Chạy hai nhánh. Nhánh một xác minh lỗi cũ chưa hết. Nhánh hai xác minh lần sửa trước đạt, lần này phát sinh một đợt mới. Đánh giá khả năng giao phòng trong cả hai nhánh.
- **Kết quả mong đợi.** Nhánh một mở lại đúng phản ánh và việc cũ, giữ lần đóng trước. Nhánh hai lập phản ánh hoặc việc mới theo lần phát sinh, liên kết lịch sử để đối chiếu. Mỗi nhánh có quyết định chặn và phương án liên hệ theo tình trạng hiện tại.

### UAT-305-13 · Mở lại sớm khi phương án khác đã được chốt (B3)

- **Điều kiện ban đầu.** An đã đồng ý chuyển lịch nhận sang 306, nhưng 305 đủ điều kiện sớm hơn dự kiến.
- **Người thực hiện.** Mai và Lan.
- **Các bước.** Mai kiểm tra, mở lại 305, xem lịch hai phòng và mở từ lịch đến hồ sơ việc sửa và quyết định chặn.
- **Kết quả mong đợi.** 305 xuất hiện là phòng có thể xếp sau giờ mở nếu còn suất. Lượt An ở 306 không phát sinh việc nhận thứ hai. Từ phòng 305 tra được căn cứ mở, lịch bị ảnh hưởng, người đã liên hệ với An và phương án đã xác nhận.

### UAT-305-14 · Người báo không nhận được phản hồi ngay (A1, A4)

- **Điều kiện ban đầu.** Lan đã kiểm tra sửa xong, Mai đã xác nhận. Bình đã trả phòng và không trả lời lần gọi đầu tiên.
- **Người thực hiện.** Hùng và Mai.
- **Các bước.** Hùng ghi lần gọi, thử kênh phù hợp theo lịch hẹn. Chạy một nhánh gửi được kết quả và một nhánh đã đủ số lần liên hệ theo quy định đơn vị nhưng vẫn chưa liên lạc được.
- **Kết quả mong đợi.** Việc sửa đóng theo kết quả kiểm tra. Phản ánh còn **Chờ phản hồi người báo** đến lúc có lần gửi thành công hoặc Mai chốt có căn cứ. Kết quả cuối ghi đúng **Đã thông báo** hoặc **Không liên lạc được**.

### UAT-305-15 · Sự cố buộc Bình chuyển phòng khi đang ở (A2, B2)

- **Điều kiện ban đầu.** Bình đang ở 305. Lan xác minh phòng cần ngưng sử dụng ngay. Lượt 201 đã trả và có người khác được xếp. Ban đầu đang tìm phòng thay thế.
- **Người thực hiện.** Bình, Mai, Hùng và Lan.
- **Các bước.** Mai duyệt chặn và giao Hùng thông báo phương án tạm cho Bình. Kiểm tra hồ sơ trong lúc chưa có chỗ thay. Khi xác nhận được phòng phù hợp, Mai thống nhất với Bình, lập lượt chuyển, rồi Lan xác nhận giao và tiếp quản theo các mốc thực tế.
- **Kết quả mong đợi.** 305 bị chặn xếp mới và Bình hiện trong nhóm người đang ở cần xử lý. Hồ sơ giữ tình trạng ở thực tế trong lúc chờ. Khi chuyển, hai lượt nối với nhau và có mốc giao, trả riêng. Lượt 201 đã hoàn tất vẫn giữ lịch sử, lượt người khác tại 201 vẫn theo lịch đã xếp.

### UAT-305-16 · Chưa dự kiến được ngày mở lại (B1, B2)

- **Điều kiện ban đầu.** Chưa tiếp cận được phần cần sửa, Mai có căn cứ chặn và mới biết mốc kiểm tra tiếp theo. Có một lượt đã xếp cho tuần tới.
- **Người thực hiện.** Mai, Hùng và Lan.
- **Các bước.** Mai xác nhận chặn, ghi người chịu trách nhiệm và mốc xem lại. Thử xếp một lượt mới sau mốc đó, rồi để mốc xem lại trôi qua mà chưa có kết quả. Sau đó cập nhật ngày cuối dự kiến đã xác minh.
- **Kết quả mong đợi.** Chặn còn hiệu lực khi đến mốc xem lại. Lượt mới bị chặn trong khoảng chưa biết ngày mở. Lượt tuần tới vẫn giữ lịch, có đầu mối rà ảnh hưởng. Khi có khoảng dự kiến mới, Mai thấy các lượt giao khoảng và các lượt sau khoảng được cập nhật theo quy tắc **Chờ kiểm tra mở lại**.
