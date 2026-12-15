// RTM ENGLISH ACADEMY - học liệu (curriculum content)
// IPA: American English (General American). Ví dụ trong câu mẫu là mẫu câu ngôn ngữ, KHÔNG phải số liệu kinh doanh thực tế.

const V = (t, ipa, vi, ex, exVi) => ({ t, ipa, vi, ex, exVi });
const S = (en, ipa, vi, note) => ({ en, ipa, vi, note });

export const MODULES = [
  {
    id: 'm1', no: 1, title: 'RTM Fundamentals', vi: 'Nền tảng RTM', level: 'beginner',
    goal: 'Giới thiệu bản thân, công việc RTM và các khái niệm cơ bản: Distributor, Outlet, Coverage, Territory.',
    vocab: [
      V('Route to Market', 'ruːt tə ˈmɑːrkɪt', 'Kênh/chiến lược đưa sản phẩm ra thị trường (RTM)', 'Our Route to Market model defines how products reach every outlet.', 'Mô hình RTM xác định cách sản phẩm đến từng điểm bán.'),
      V('distributor', 'dɪˈstrɪbjətər', 'Nhà phân phối (NPP)', 'Our distributor delivers to the outlets every day.', 'NPP của chúng tôi giao hàng cho các điểm bán mỗi ngày.'),
      V('outlet', 'ˈaʊtlet', 'Điểm bán', 'This outlet sells our products very well.', 'Điểm bán này bán sản phẩm của chúng tôi rất tốt.'),
      V('coverage', 'ˈkʌvərɪdʒ', 'Độ phủ (số điểm bán được phục vụ)', 'We need to improve coverage in rural areas.', 'Chúng ta cần cải thiện độ phủ ở vùng nông thôn.'),
      V('territory', 'ˈterətɔːri', 'Địa bàn', 'My territory includes three districts.', 'Địa bàn của tôi gồm ba quận/huyện.'),
      V('sales representative', 'seɪlz ˌreprɪˈzentətɪv', 'Nhân viên bán hàng (SR)', 'Each sales representative visits outlets on a fixed route.', 'Mỗi SR viếng thăm điểm bán theo tuyến cố định.'),
      V('channel', 'ˈtʃænl', 'Kênh bán hàng', 'General trade is our biggest channel.', 'Kênh truyền thống là kênh lớn nhất của chúng tôi.'),
      V('general trade', 'ˈdʒenrəl treɪd', 'Kênh truyền thống (GT)', 'Most small shops belong to general trade.', 'Phần lớn cửa hàng nhỏ thuộc kênh truyền thống.'),
    ],
    sentences: [
      S('I work in Route to Market.', 'aɪ wɜːrk ɪn ruːt tə ˈmɑːrkɪt', 'Tôi làm trong mảng RTM.', '"work in + lĩnh vực": làm trong lĩnh vực nào đó.'),
      S('I am responsible for managing 500 outlets.', 'aɪ æm rɪˈspɑːnsəbl fər ˈmænɪdʒɪŋ faɪv ˈhʌndrəd ˈaʊtlets', 'Tôi chịu trách nhiệm quản lý 500 điểm bán.', '"be responsible for + V-ing". "500 outlets" có "s" vì danh từ đếm được, số nhiều.'),
      S('Our distributor covers three districts.', 'ˈaʊər dɪˈstrɪbjətər ˈkʌvərz θriː ˈdɪstrɪkts', 'NPP của chúng tôi phụ trách ba quận/huyện.', 'Chủ ngữ số ít (distributor) → động từ thêm "s": covers.'),
      S('Today, we will review our sales performance.', 'təˈdeɪ wi wɪl rɪˈvjuː ˈaʊər seɪlz pərˈfɔːrməns', 'Hôm nay chúng ta sẽ xem lại kết quả bán hàng.', 'Mở đầu cuộc họp: "Today, we will + V".'),
    ],
  },
  {
    id: 'm2', no: 2, title: 'Distributor Management', vi: 'Quản lý Nhà phân phối', level: 'beginner',
    goal: 'Trao đổi với NPP về tồn kho, đơn hàng, sell-in / sell-out.',
    vocab: [
      V('stock', 'stɑːk', 'Hàng tồn, hàng trong kho', 'We have enough stock for two weeks.', 'Chúng tôi có đủ hàng cho hai tuần.'),
      V('inventory', 'ˈɪnvəntɔːri', 'Hàng tồn kho', 'Please check the inventory before ordering.', 'Vui lòng kiểm tra tồn kho trước khi đặt hàng.'),
      V('out of stock', 'aʊt əv stɑːk', 'Hết hàng', 'This product is out of stock at the distributor.', 'Sản phẩm này đang hết hàng tại NPP.'),
      V('sell-in', 'ˈsel ɪn', 'Bán vào (công ty bán cho NPP)', 'Sell-in was strong at the beginning of the month.', 'Sell-in mạnh vào đầu tháng.'),
      V('sell-out', 'ˈsel aʊt', 'Bán ra (NPP bán cho điểm bán)', 'We track sell-out every week.', 'Chúng tôi theo dõi sell-out hằng tuần.'),
      V('purchase order', 'ˈpɜːrtʃəs ˈɔːrdər', 'Đơn đặt hàng (PO)', 'The distributor sent a purchase order this morning.', 'NPP đã gửi đơn đặt hàng sáng nay.'),
      V('warehouse', 'ˈwerhaʊs', 'Kho hàng', 'The warehouse is close to the main road.', 'Kho nằm gần đường chính.'),
      V('days of inventory', 'deɪz əv ˈɪnvəntɔːri', 'Số ngày tồn kho', 'Days of inventory are too high this month.', 'Số ngày tồn kho tháng này quá cao.'),
    ],
    sentences: [
      S('Distributor performance has improved this month.', 'dɪˈstrɪbjətər pərˈfɔːrməns hæz ɪmˈpruːvd ðɪs mʌnθ', 'Kết quả của NPP đã cải thiện trong tháng này.', '"performance" là danh từ số ít → "has improved" (không dùng "have").'),
      S('We need to check the stock level at the warehouse.', 'wi niːd tə tʃek ðə stɑːk ˈlevl æt ðə ˈwerhaʊs', 'Chúng ta cần kiểm tra mức tồn kho tại kho.', '"need to + V nguyên mẫu".'),
      S('Sell-out is lower than sell-in this quarter.', 'ˈsel aʊt ɪz ˈloʊər ðən ˈsel ɪn ðɪs ˈkwɔːrtər', 'Quý này sell-out thấp hơn sell-in.', 'So sánh hơn: "lower than".'),
      S('Can you send me the purchase order today?', 'kən ju send mi ðə ˈpɜːrtʃəs ˈɔːrdər təˈdeɪ', 'Anh/chị gửi tôi đơn đặt hàng hôm nay được không?', 'Yêu cầu lịch sự: "Can you + V...?"'),
    ],
  },
  {
    id: 'm3', no: 3, title: 'Outlet Management', vi: 'Quản lý Điểm bán', level: 'beginner',
    goal: 'Mô tả điểm bán, tần suất viếng thăm, trưng bày và phân khúc điểm bán.',
    vocab: [
      V('numeric distribution', 'nuːˈmerɪk ˌdɪstrɪˈbjuːʃn', 'Phân phối số lượng (tỷ lệ điểm bán có hàng)', 'Numeric distribution shows how many outlets carry our product.', 'Phân phối số lượng cho biết bao nhiêu điểm bán có sản phẩm của ta.'),
      V('active outlet', 'ˈæktɪv ˈaʊtlet', 'Điểm bán hoạt động (có đơn hàng)', 'An active outlet places at least one order in the period.', 'Điểm bán hoạt động có ít nhất một đơn trong kỳ.'),
      V('outlet census', 'ˈaʊtlet ˈsensəs', 'Tổng điều tra điểm bán', 'The outlet census helps us find new shops.', 'Tổng điều tra điểm bán giúp tìm cửa hàng mới.'),
      V('segmentation', 'ˌseɡmenˈteɪʃn', 'Phân khúc', 'Outlet segmentation decides the visit frequency.', 'Phân khúc điểm bán quyết định tần suất viếng thăm.'),
      V('display', 'dɪˈspleɪ', 'Trưng bày', 'The display at this store looks great.', 'Trưng bày ở cửa hàng này trông rất tốt.'),
      V('retailer', 'ˈriːteɪlər', 'Nhà bán lẻ', 'The retailer wants a bigger discount.', 'Nhà bán lẻ muốn chiết khấu cao hơn.'),
      V('wholesaler', 'ˈhoʊlseɪlər', 'Nhà bán sỉ', 'The wholesaler supplies many small shops.', 'Nhà bán sỉ cung cấp hàng cho nhiều cửa hàng nhỏ.'),
      V('visit frequency', 'ˈvɪzɪt ˈfriːkwənsi', 'Tần suất viếng thăm', 'Key outlets need a higher visit frequency.', 'Điểm bán trọng điểm cần tần suất viếng thăm cao hơn.'),
    ],
    sentences: [
      S('We visit this outlet twice a week.', 'wi ˈvɪzɪt ðɪs ˈaʊtlet twaɪs ə wiːk', 'Chúng tôi viếng thăm điểm bán này hai lần một tuần.', '"twice a week" = hai lần mỗi tuần.'),
      S('This store is a key outlet in my territory.', 'ðɪs stɔːr ɪz ə kiː ˈaʊtlet ɪn maɪ ˈterətɔːri', 'Cửa hàng này là điểm bán trọng điểm trong địa bàn của tôi.', '"key" = trọng điểm, quan trọng.'),
      S('Our product is not on the shelf.', 'ˈaʊər ˈprɑːdʌkt ɪz nɑːt ɑːn ðə ʃelf', 'Sản phẩm của chúng tôi không có trên kệ.', '"on the shelf" = trên kệ.'),
      S('We need to open more new outlets.', 'wi niːd tə ˈoʊpən mɔːr nuː ˈaʊtlets', 'Chúng ta cần mở thêm điểm bán mới.', '"more + danh từ số nhiều".'),
    ],
  },
  {
    id: 'm4', no: 4, title: 'Sales Force Effectiveness', vi: 'Hiệu quả Lực lượng bán hàng', level: 'intermediate',
    goal: 'Trao đổi về năng suất SR, tuân thủ viếng thăm, Headcount, tuyến trống và huấn luyện.',
    vocab: [
      V('productivity', 'ˌproʊdʌkˈtɪvəti', 'Năng suất', 'SR productivity depends on route design.', 'Năng suất SR phụ thuộc vào thiết kế tuyến.'),
      V('strike rate', 'straɪk reɪt', 'Tỷ lệ viếng thăm có đơn hàng', 'A low strike rate means many visits without orders.', 'Strike rate thấp nghĩa là nhiều lượt viếng thăm không có đơn.'),
      V('visit compliance', 'ˈvɪzɪt kəmˈplaɪəns', 'Tuân thủ lịch viếng thăm', 'Visit compliance shows if SRs follow the journey plan.', 'Visit compliance cho biết SR có đi đúng lịch tuyến không.'),
      V('headcount', 'ˈhedkaʊnt', 'Định biên / số lượng nhân sự', 'Approved headcount and actual headcount are different.', 'Headcount được duyệt và headcount thực tế khác nhau.'),
      V('coaching', 'ˈkoʊtʃɪŋ', 'Huấn luyện kèm cặp', 'The supervisor does field coaching every week.', 'Giám sát kèm cặp thị trường mỗi tuần.'),
      V('incentive', 'ɪnˈsentɪv', 'Thưởng khuyến khích', 'The new incentive scheme motivates the team.', 'Chương trình thưởng mới tạo động lực cho đội.'),
      V('journey plan', 'ˈdʒɜːrni plæn', 'Lịch tuyến viếng thăm', 'Every SR must follow the journey plan.', 'Mọi SR phải tuân thủ lịch tuyến.'),
      V('vacant route', 'ˈveɪkənt ruːt', 'Tuyến trống (chưa có SR)', 'We have to cover the vacant route this week.', 'Tuần này chúng ta phải phục vụ tuyến trống.'),
    ],
    sentences: [
      S('SR productivity is lower than last month.', 'ˌes ˈɑːr ˌproʊdʌkˈtɪvəti ɪz ˈloʊər ðən læst mʌnθ', 'Năng suất SR thấp hơn tháng trước.', '"lower than last month" – so sánh với tháng trước.'),
      S('Visit compliance needs to improve this week.', 'ˈvɪzɪt kəmˈplaɪəns niːdz tu ɪmˈpruːv ðɪs wiːk', 'Tuân thủ viếng thăm cần cải thiện trong tuần này.', 'Chủ ngữ số ít → "needs".'),
      S('We should coach SRs who have a low strike rate.', 'wi ʃʊd koʊtʃ ˌes ˈɑːrz hu hæv ə loʊ straɪk reɪt', 'Chúng ta nên kèm cặp các SR có strike rate thấp.', 'Mệnh đề quan hệ "who have...".'),
      S('We have two vacant routes in the north area.', 'wi hæv tuː ˈveɪkənt ruːts ɪn ðə nɔːrθ ˈeriə', 'Chúng ta có hai tuyến trống ở khu vực phía bắc.', '"route" đọc /ruːt/ (Mỹ cũng có /raʊt/).'),
    ],
  },
  {
    id: 'm5', no: 5, title: 'RTM Planning & Execution', vi: 'Hoạch định & Triển khai RTM', level: 'intermediate',
    goal: 'Thảo luận thiết kế địa bàn, tối ưu tuyến, phân bổ và triển khai thí điểm.',
    vocab: [
      V('territory design', 'ˈterətɔːri dɪˈzaɪn', 'Thiết kế địa bàn', 'Good territory design balances workload.', 'Thiết kế địa bàn tốt giúp cân bằng khối lượng công việc.'),
      V('route optimization', 'ruːt ˌɑːptɪməˈzeɪʃn', 'Tối ưu hóa tuyến', 'Route optimization reduces travel time.', 'Tối ưu tuyến giúp giảm thời gian di chuyển.'),
      V('workload', 'ˈwɜːrkloʊd', 'Khối lượng công việc', 'The workload is too high for one SR.', 'Khối lượng công việc quá lớn cho một SR.'),
      V('capacity', 'kəˈpæsəti', 'Năng lực, công suất', 'We need to check the capacity of each route.', 'Cần kiểm tra công suất của từng tuyến.'),
      V('allocation', 'ˌæləˈkeɪʃn', 'Sự phân bổ', 'Outlet allocation must be clear for each distributor.', 'Việc phân bổ điểm bán phải rõ ràng cho từng NPP.'),
      V('distance', 'ˈdɪstəns', 'Khoảng cách', 'We compare straight-line distance and road distance.', 'Chúng tôi so sánh khoảng cách đường chim bay và đường bộ.'),
      V('rollout', 'ˈroʊlaʊt', 'Triển khai diện rộng', 'The rollout will start next month.', 'Việc triển khai sẽ bắt đầu tháng sau.'),
      V('pilot', 'ˈpaɪlət', 'Thí điểm', 'We will run a pilot in one area first.', 'Chúng tôi sẽ thí điểm ở một khu vực trước.'),
    ],
    sentences: [
      S('We plan to redesign the territories next quarter.', 'wi plæn tə ˌriːdɪˈzaɪn ðə ˈterətɔːriz nekst ˈkwɔːrtər', 'Chúng tôi dự định thiết kế lại các địa bàn vào quý tới.', '"plan to + V".'),
      S('Each route should have a balanced workload.', 'iːtʃ ruːt ʃʊd hæv ə ˈbælənst ˈwɜːrkloʊd', 'Mỗi tuyến nên có khối lượng công việc cân bằng.', '"Each + danh từ số ít".'),
      S('The distance from the warehouse is too far.', 'ðə ˈdɪstəns frəm ðə ˈwerhaʊs ɪz tuː fɑːr', 'Khoảng cách từ kho quá xa.', '"too + tính từ" = quá...'),
      S("Let's run a pilot before the full rollout.", 'lets rʌn ə ˈpaɪlət bɪˈfɔːr ðə fʊl ˈroʊlaʊt', 'Hãy chạy thí điểm trước khi triển khai toàn bộ.', '"Let\'s + V" để đề xuất.'),
    ],
  },
  {
    id: 'm6', no: 6, title: 'Data Analysis & Reporting', vi: 'Phân tích Dữ liệu & Báo cáo', level: 'intermediate',
    goal: 'Đọc và trình bày số liệu: tăng/giảm, xu hướng, mức đạt so với mục tiêu.',
    vocab: [
      V('dashboard', 'ˈdæʃbɔːrd', 'Bảng điều khiển số liệu', 'The dashboard is updated every morning.', 'Dashboard được cập nhật mỗi sáng.'),
      V('KPI', 'ˌkeɪ piː ˈaɪ', 'Chỉ số hiệu quả chính', 'Coverage is one of our main KPIs.', 'Độ phủ là một trong các KPI chính.'),
      V('trend', 'trend', 'Xu hướng', 'The trend is going up.', 'Xu hướng đang đi lên.'),
      V('increase', 'ˈɪnkriːs', 'Sự tăng (danh từ)', 'There was an increase in orders.', 'Số đơn hàng đã tăng.'),
      V('decline', 'dɪˈklaɪn', 'Sự giảm sút', 'We saw a decline in the south.', 'Chúng tôi thấy sự sụt giảm ở phía nam.'),
      V('year over year', 'jɪr ˈoʊvər jɪr', 'So với cùng kỳ năm trước', 'Sales grew year over year.', 'Doanh số tăng so với cùng kỳ.'),
      V('achievement', 'əˈtʃiːvmənt', 'Mức đạt (so với mục tiêu)', 'Our achievement is close to target.', 'Mức đạt của chúng ta gần với mục tiêu.'),
      V('data accuracy', 'ˈdeɪtə ˈækjərəsi', 'Độ chính xác dữ liệu', 'Data accuracy is important for planning.', 'Độ chính xác dữ liệu quan trọng cho hoạch định.'),
    ],
    sentences: [
      S('Sales increased by ten percent compared to last month.', 'seɪlz ɪnˈkriːst baɪ ten pərˈsent kəmˈperd tə læst mʌnθ', 'Doanh số tăng 10% so với tháng trước (mẫu câu).', '"increase by + %": tăng bao nhiêu. Động từ "increase" nhấn âm 2: /ɪnˈkriːs/.'),
      S('The chart shows a declining trend in the south.', 'ðə tʃɑːrt ʃoʊz ə dɪˈklaɪnɪŋ trend ɪn ðə saʊθ', 'Biểu đồ cho thấy xu hướng giảm ở phía nam.', '"shows" – chủ ngữ số ít.'),
      S('Our achievement is below target.', 'ˈaʊər əˈtʃiːvmənt ɪz bɪˈloʊ ˈtɑːrɡɪt', 'Mức đạt của chúng ta thấp hơn mục tiêu.', '"below / above target".'),
      S('We need to check the data before sending the report.', 'wi niːd tə tʃek ðə ˈdeɪtə bɪˈfɔːr ˈsendɪŋ ðə rɪˈpɔːrt', 'Cần kiểm tra dữ liệu trước khi gửi báo cáo.', '"before + V-ing".'),
    ],
  },
  {
    id: 'm7', no: 7, title: 'Business Meeting & Communication', vi: 'Họp & Giao tiếp công việc', level: 'intermediate',
    goal: 'Cập nhật, hỏi lại, đồng ý / không đồng ý lịch sự, chốt đầu việc.',
    vocab: [
      V('agenda', 'əˈdʒendə', 'Chương trình họp', "Let's go through the agenda.", 'Hãy đi qua chương trình họp.'),
      V('action item', 'ˈækʃn ˈaɪtəm', 'Đầu việc cần làm', 'I will send the action items after the meeting.', 'Tôi sẽ gửi các đầu việc sau cuộc họp.'),
      V('follow up', 'ˈfɑːloʊ ʌp', 'Theo dõi tiếp, liên hệ lại', 'I will follow up with the team.', 'Tôi sẽ theo dõi tiếp với đội.'),
      V('deadline', 'ˈdedlaɪn', 'Hạn chót', 'The deadline is this Friday.', 'Hạn chót là thứ Sáu này.'),
      V('clarify', 'ˈklærəfaɪ', 'Làm rõ', 'Could you clarify this number?', 'Anh/chị làm rõ con số này được không?'),
      V('update', 'ˈʌpdeɪt', 'Bản cập nhật (danh từ)', 'Here is a quick update.', 'Đây là cập nhật nhanh.'),
      V('proposal', 'prəˈpoʊzl', 'Đề xuất', 'My proposal is to add one more route.', 'Đề xuất của tôi là thêm một tuyến.'),
      V('consensus', 'kənˈsensəs', 'Sự đồng thuận', 'We reached a consensus on the plan.', 'Chúng ta đã đồng thuận về kế hoạch.'),
    ],
    sentences: [
      S('Let me give you a quick update on our sales.', 'let mi ɡɪv ju ə kwɪk ˈʌpdeɪt ɑːn ˈaʊər seɪlz', 'Để tôi cập nhật nhanh về doanh số.', '"update on + chủ đề".'),
      S('Could you clarify what you mean?', 'kʊd ju ˈklærəfaɪ wʌt ju miːn', 'Anh/chị có thể làm rõ ý mình không?', 'Hỏi lại lịch sự.'),
      S('I will follow up with the distributor tomorrow.', 'aɪ wɪl ˈfɑːloʊ ʌp wɪð ðə dɪˈstrɪbjətər təˈmɑːroʊ', 'Tôi sẽ làm việc tiếp với NPP vào ngày mai.', '"follow up with + người".'),
      S("Let's agree on the action items before we finish.", 'lets əˈɡriː ɑːn ði ˈækʃn ˈaɪtəmz bɪˈfɔːr wi ˈfɪnɪʃ', 'Hãy thống nhất các đầu việc trước khi kết thúc.', '"agree on + việc".'),
    ],
  },
  {
    id: 'm8', no: 8, title: 'Email & Business Writing', vi: 'Email & Viết công việc', level: 'intermediate',
    goal: 'Viết và đọc email công việc: gửi báo cáo, yêu cầu xác nhận, nhắc việc.',
    vocab: [
      V('attachment', 'əˈtætʃmənt', 'Tệp đính kèm', 'Please open the attachment.', 'Vui lòng mở tệp đính kèm.'),
      V('please find attached', 'pliːz faɪnd əˈtætʃt', 'Vui lòng xem tệp đính kèm', 'Please find attached the weekly report.', 'Vui lòng xem báo cáo tuần đính kèm.'),
      V('regarding', 'rɪˈɡɑːrdɪŋ', 'Về việc', 'I am writing regarding the new route plan.', 'Tôi viết thư về kế hoạch tuyến mới.'),
      V('kindly', 'ˈkaɪndli', 'Vui lòng (trang trọng)', 'Kindly reply by Friday.', 'Vui lòng phản hồi trước thứ Sáu.'),
      V('confirm', 'kənˈfɜːrm', 'Xác nhận', 'Please confirm the meeting time.', 'Vui lòng xác nhận giờ họp.'),
      V('request', 'rɪˈkwest', 'Yêu cầu', 'I have a request about the stock data.', 'Tôi có một yêu cầu về dữ liệu tồn kho.'),
      V('reminder', 'rɪˈmaɪndər', 'Lời nhắc', 'This is a friendly reminder about the deadline.', 'Đây là lời nhắc về hạn chót.'),
      V('summary', 'ˈsʌməri', 'Bản tóm tắt', 'Here is a short summary of the meeting.', 'Đây là tóm tắt ngắn cuộc họp.'),
    ],
    sentences: [
      S('Please find attached the monthly sales report.', 'pliːz faɪnd əˈtætʃt ðə ˈmʌnθli seɪlz rɪˈpɔːrt', 'Vui lòng xem báo cáo doanh số tháng đính kèm.', 'Câu mở đầu email gửi file.'),
      S('I am writing regarding the stock shortage.', 'aɪ æm ˈraɪtɪŋ rɪˈɡɑːrdɪŋ ðə stɑːk ˈʃɔːrtɪdʒ', 'Tôi viết thư về việc thiếu hàng.', '"I am writing regarding / about...".'),
      S('Could you please confirm the delivery date?', 'kʊd ju pliːz kənˈfɜːrm ðə dɪˈlɪvəri deɪt', 'Anh/chị vui lòng xác nhận ngày giao hàng?', 'Yêu cầu lịch sự.'),
      S('Thank you for your quick support.', 'θæŋk ju fər jʊr kwɪk səˈpɔːrt', 'Cảm ơn anh/chị đã hỗ trợ nhanh.', '"Thank you for + danh từ / V-ing".'),
    ],
  },
  {
    id: 'm9', no: 9, title: 'Presentation & Business English', vi: 'Thuyết trình & Tiếng Anh doanh nghiệp', level: 'advanced',
    goal: 'Thuyết trình kết quả RTM: tổng quan, điểm nổi bật, nguyên nhân gốc, khuyến nghị.',
    vocab: [
      V('overview', 'ˈoʊvərvjuː', 'Tổng quan', 'I will start with an overview.', 'Tôi sẽ bắt đầu với phần tổng quan.'),
      V('highlight', 'ˈhaɪlaɪt', 'Điểm nổi bật', 'The main highlight is better coverage.', 'Điểm nổi bật chính là độ phủ tốt hơn.'),
      V('insight', 'ˈɪnsaɪt', 'Phát hiện sâu sắc', 'The data gives us an important insight.', 'Dữ liệu cho ta một phát hiện quan trọng.'),
      V('recommendation', 'ˌrekəmenˈdeɪʃn', 'Khuyến nghị', 'My recommendation is to add more routes.', 'Khuyến nghị của tôi là thêm tuyến.'),
      V('key takeaway', 'kiː ˈteɪkəweɪ', 'Điểm chính cần nhớ', 'The key takeaway is simple.', 'Điểm chính cần nhớ rất đơn giản.'),
      V('next steps', 'nekst steps', 'Các bước tiếp theo', "Let's discuss the next steps.", 'Hãy thảo luận các bước tiếp theo.'),
      V('root cause', 'ruːt kɔːz', 'Nguyên nhân gốc', 'We found the root cause of the problem.', 'Chúng tôi đã tìm ra nguyên nhân gốc.'),
      V('impact', 'ˈɪmpækt', 'Tác động', 'The new plan had a positive impact.', 'Kế hoạch mới có tác động tích cực.'),
    ],
    sentences: [
      S('Let me start with an overview of our RTM performance.', 'let mi stɑːrt wɪð ən ˈoʊvərvjuː əv ˈaʊər ˌɑːr tiː ˈem pərˈfɔːrməns', 'Tôi xin bắt đầu với tổng quan kết quả RTM.', 'Mở đầu bài thuyết trình.'),
      S('The key takeaway is that coverage drives sales.', 'ðə kiː ˈteɪkəweɪ ɪz ðət ˈkʌvərɪdʒ draɪvz seɪlz', 'Điểm chính là độ phủ thúc đẩy doanh số.', '"The key takeaway is that + mệnh đề".'),
      S('The root cause of the decline is low visit compliance.', 'ðə ruːt kɔːz əv ðə dɪˈklaɪn ɪz loʊ ˈvɪzɪt kəmˈplaɪəns', 'Nguyên nhân gốc của sụt giảm là tuân thủ viếng thăm thấp.', '"The root cause of X is Y".'),
      S('My recommendation is to rebalance the routes.', 'maɪ ˌrekəmenˈdeɪʃn ɪz tə riːˈbæləns ðə ruːts', 'Khuyến nghị của tôi là cân bằng lại các tuyến.', '"My recommendation is to + V".'),
    ],
  },
  {
    id: 'm10', no: 10, title: 'Advanced RTM English', vi: 'Tiếng Anh RTM nâng cao', level: 'advanced',
    goal: 'Thảo luận chiến lược: chi phí phục vụ, xung đột kênh, đánh đổi, tính khả thi.',
    vocab: [
      V('cost to serve', 'kɔːst tə sɜːrv', 'Chi phí phục vụ', 'The cost to serve is high in remote areas.', 'Chi phí phục vụ cao ở vùng xa.'),
      V('channel conflict', 'ˈtʃænl ˈkɑːnflɪkt', 'Xung đột kênh', 'Overlapping territories cause channel conflict.', 'Địa bàn chồng lấn gây xung đột kênh.'),
      V('scalability', 'ˌskeɪləˈbɪləti', 'Khả năng mở rộng', 'We need to test the scalability of the model.', 'Cần kiểm tra khả năng mở rộng của mô hình.'),
      V('trade-off', 'ˈtreɪd ɔːf', 'Sự đánh đổi', 'Every option has a trade-off.', 'Mỗi phương án đều có đánh đổi.'),
      V('stakeholder', 'ˈsteɪkhoʊldər', 'Bên liên quan', 'We must inform all stakeholders.', 'Phải thông báo cho mọi bên liên quan.'),
      V('alignment', 'əˈlaɪnmənt', 'Sự thống nhất', 'We need alignment before the rollout.', 'Cần thống nhất trước khi triển khai.'),
      V('feasibility', 'ˌfiːzəˈbɪləti', 'Tính khả thi', 'The feasibility study is not finished.', 'Nghiên cứu khả thi chưa hoàn tất.'),
      V('benchmark', 'ˈbentʃmɑːrk', 'Chuẩn so sánh', 'We use last year as a benchmark.', 'Chúng tôi dùng năm ngoái làm chuẩn so sánh.'),
    ],
    sentences: [
      S('We need to reduce the cost to serve in rural areas.', 'wi niːd tə rɪˈduːs ðə kɔːst tə sɜːrv ɪn ˈrʊrəl ˈeriəz', 'Cần giảm chi phí phục vụ ở vùng nông thôn.', '"reduce + danh từ".'),
      S('There is a trade-off between coverage and cost.', 'ðer ɪz ə ˈtreɪd ɔːf bɪˈtwiːn ˈkʌvərɪdʒ ənd kɔːst', 'Có sự đánh đổi giữa độ phủ và chi phí.', '"a trade-off between A and B".'),
      S('We need alignment with all key stakeholders.', 'wi niːd əˈlaɪnmənt wɪð ɔːl kiː ˈsteɪkhoʊldərz', 'Cần sự thống nhất với tất cả bên liên quan chính.', '"alignment with + người/nhóm".'),
      S('Before scaling up, we must check the feasibility.', 'bɪˈfɔːr ˈskeɪlɪŋ ʌp wi mʌst tʃek ðə ˌfiːzəˈbɪləti', 'Trước khi mở rộng, phải kiểm tra tính khả thi.', '"Before + V-ing".'),
    ],
  },
];

// ---------------------------------------------------------------- Listening lessons
const L = (s, en, vi) => ({ s, en, vi });
export const LISTENING = [
  {
    id: 'l-b1', level: 'beginner', title: 'Meeting a new colleague', vi: 'Gặp đồng nghiệp mới', rate: 0.85,
    speakers: { A: 'Anna (ASM)', B: 'Minh (RTM Specialist)' },
    lines: [
      L('A', 'Hi, I am Anna. I am the new Area Sales Manager.', 'Chào, tôi là Anna. Tôi là Quản lý bán hàng khu vực mới.'),
      L('B', 'Nice to meet you, Anna. My name is Minh.', 'Rất vui được gặp chị, Anna. Tôi tên là Minh.'),
      L('A', 'What do you do, Minh?', 'Anh làm công việc gì, Minh?'),
      L('B', 'I work in Route to Market. I support the sales team with data and planning.', 'Tôi làm RTM. Tôi hỗ trợ đội bán hàng về dữ liệu và hoạch định.'),
      L('A', 'Great. How many distributors do we have in this area?', 'Tuyệt. Khu vực này có bao nhiêu NPP?'),
      L('B', 'We have four distributors. I can send you the list today.', 'Chúng ta có bốn NPP. Tôi có thể gửi chị danh sách hôm nay.'),
    ],
    mcq: [
      { q: 'What is Anna\'s job?', opts: ['Area Sales Manager', 'Distributor owner', 'Sales representative'], a: 0 },
      { q: 'What does Minh support the sales team with?', opts: ['Delivery and stock', 'Data and planning', 'Training and incentives'], a: 1 },
      { q: 'How many distributors are in the area (in the dialogue)?', opts: ['Three', 'Four', 'Five'], a: 1 },
    ],
    blanks: [{ line: 3, word: 'planning' }, { line: 5, word: 'list' }],
    dictation: 2,
    summary: 'Anna is the new Area Sales Manager. Minh works in Route to Market and supports the sales team with data and planning. He will send her the list of four distributors.',
  },
  {
    id: 'l-b2', level: 'beginner', title: 'A short call with a distributor', vi: 'Cuộc gọi ngắn với NPP', rate: 0.85,
    speakers: { A: 'Mr. Long (Distributor)', B: 'Lan (RTM Specialist)' },
    lines: [
      L('B', 'Good morning, Mr. Long. This is Lan from the sales team.', 'Chào buổi sáng anh Long. Em là Lan, đội bán hàng.'),
      L('A', 'Good morning, Lan. How can I help you?', 'Chào Lan. Anh giúp gì được em?'),
      L('B', 'I want to check the stock of our new product.', 'Em muốn kiểm tra tồn kho sản phẩm mới.'),
      L('A', 'We have enough stock for one week only.', 'Bên anh chỉ đủ hàng cho một tuần thôi.'),
      L('B', 'Okay. Can you send a new purchase order today?', 'Vâng. Anh gửi đơn đặt hàng mới hôm nay được không ạ?'),
      L('A', 'Sure. I will send it this afternoon.', 'Được. Chiều nay anh gửi.'),
    ],
    mcq: [
      { q: 'Why does Lan call?', opts: ['To check stock', 'To book a meeting', 'To ask about prices'], a: 0 },
      { q: 'How long will the stock last?', opts: ['One day', 'One week', 'One month'], a: 1 },
      { q: 'When will Mr. Long send the order?', opts: ['Tomorrow morning', 'This afternoon', 'Next week'], a: 1 },
    ],
    blanks: [{ line: 2, word: 'stock' }, { line: 4, word: 'order' }],
    dictation: 4,
    summary: 'Lan calls Mr. Long to check the stock of the new product. The stock is enough for one week, so she asks for a new purchase order, and he will send it this afternoon.',
  },
  {
    id: 'l-i1', level: 'intermediate', title: 'Weekly sales review with the ASM', vi: 'Họp review doanh số tuần với ASM', rate: 1,
    speakers: { A: 'David (ASM)', B: 'Hoa (Sales Supervisor)' },
    lines: [
      L('A', "Hoa, let's review last week's results. How did your team do?", 'Hoa, mình xem lại kết quả tuần trước. Đội em thế nào?'),
      L('B', 'Overall, sales were slightly below target, mainly because of two vacant routes.', 'Nhìn chung doanh số hơi dưới mục tiêu, chủ yếu do hai tuyến trống.'),
      L('A', 'I see. What about visit compliance on the other routes?', 'Anh hiểu. Còn tuân thủ viếng thăm ở các tuyến khác thì sao?'),
      L('B', 'It was good, but the strike rate dropped in the market area.', 'Khá tốt, nhưng strike rate giảm ở khu vực chợ.'),
      L('A', 'Why do you think the strike rate dropped?', 'Em nghĩ tại sao strike rate giảm?'),
      L('B', 'Some key outlets were out of stock, so SRs could not take orders.', 'Một số điểm bán trọng điểm hết hàng nên SR không lấy được đơn.'),
      L('A', 'Okay. Please follow up with the distributor and share a plan by Friday.', 'Được. Em làm việc tiếp với NPP và gửi kế hoạch trước thứ Sáu nhé.'),
    ],
    mcq: [
      { q: 'What was the main reason sales were below target?', opts: ['New competitors', 'Two vacant routes', 'Price increase'], a: 1 },
      { q: 'Where did the strike rate drop?', opts: ['In the market area', 'In the city center', 'In rural areas'], a: 0 },
      { q: 'What must Hoa do by Friday?', opts: ['Hire two SRs', 'Share a plan', 'Visit every outlet'], a: 1 },
    ],
    blanks: [{ line: 1, word: 'vacant' }, { line: 3, word: 'strike' }],
    dictation: 5,
    summary: 'Sales were slightly below target because of two vacant routes. Visit compliance was good, but the strike rate dropped because some key outlets were out of stock. Hoa will follow up with the distributor and share a plan by Friday.',
  },
  {
    id: 'l-i2', level: 'intermediate', title: 'Stock issue at the distributor', vi: 'Vấn đề tồn kho tại NPP', rate: 1,
    speakers: { A: 'Ms. Thu (Distributor)', B: 'Nam (RTM Specialist)' },
    lines: [
      L('B', 'Ms. Thu, our data shows that sell-out is higher than sell-in this month.', 'Chị Thu, dữ liệu cho thấy tháng này sell-out cao hơn sell-in.'),
      L('A', 'Yes, demand is strong, but our warehouse is almost empty.', 'Đúng vậy, nhu cầu mạnh nhưng kho bên chị gần hết hàng.'),
      L('B', 'How many days of inventory do you have now?', 'Hiện bên chị còn bao nhiêu ngày tồn kho?'),
      L('A', 'Only about three days for the best-selling items.', 'Chỉ khoảng ba ngày với các mặt hàng bán chạy.'),
      L('B', 'Then we should place an urgent order to avoid out-of-stock at the outlets.', 'Vậy mình nên đặt đơn gấp để tránh hết hàng tại điểm bán.'),
      L('A', 'I agree. Can your team confirm the delivery date?', 'Chị đồng ý. Đội em xác nhận ngày giao được không?'),
      L('B', 'Yes, I will confirm it with the logistics team today.', 'Vâng, hôm nay em sẽ xác nhận với đội logistics.'),
    ],
    mcq: [
      { q: 'What does the data show?', opts: ['Sell-out is higher than sell-in', 'Sell-in is higher than sell-out', 'Both are falling'], a: 0 },
      { q: 'How many days of inventory are left for best-selling items?', opts: ['About three', 'About seven', 'About ten'], a: 0 },
      { q: 'Who will Nam talk to about the delivery date?', opts: ['The ASM', 'The logistics team', 'The outlets'], a: 1 },
    ],
    blanks: [{ line: 1, word: 'warehouse' }, { line: 4, word: 'urgent' }],
    dictation: 4,
    summary: 'Sell-out is higher than sell-in, and the distributor has only about three days of inventory for best-selling items. They agree to place an urgent order, and Nam will confirm the delivery date with the logistics team.',
  },
  {
    id: 'l-a1', level: 'advanced', title: 'Monthly business review', vi: 'Họp đánh giá kinh doanh tháng', rate: 1,
    speakers: { A: 'Sarah (Regional Manager)', B: 'Tuan (RTM Manager)' },
    lines: [
      L('A', "Tuan, could you walk us through this month's RTM performance?", 'Tuấn, anh trình bày giúp kết quả RTM tháng này nhé?'),
      L('B', 'Sure. The key highlight is that numeric distribution improved, especially in general trade.', 'Vâng. Điểm nổi bật chính là phân phối số lượng cải thiện, nhất là kênh truyền thống.'),
      L('B', 'However, productivity per SR declined, because several routes are overloaded.', 'Tuy nhiên năng suất mỗi SR giảm, vì một số tuyến bị quá tải.'),
      L('A', 'What is the root cause of the overload?', 'Nguyên nhân gốc của tình trạng quá tải là gì?'),
      L('B', 'The territories were designed before we opened many new outlets, so the workload is no longer balanced.', 'Địa bàn được thiết kế trước khi mở nhiều điểm bán mới nên khối lượng việc không còn cân bằng.'),
      L('A', 'So what do you recommend?', 'Vậy anh khuyến nghị gì?'),
      L('B', 'I recommend a territory redesign, starting with a pilot in one distributor area, then a full rollout if the results are positive.', 'Tôi khuyến nghị thiết kế lại địa bàn, bắt đầu thí điểm tại một vùng NPP, sau đó triển khai toàn bộ nếu kết quả tích cực.'),
    ],
    mcq: [
      { q: 'What is the key highlight?', opts: ['Lower cost to serve', 'Improved numeric distribution', 'More distributors'], a: 1 },
      { q: 'Why did productivity per SR decline?', opts: ['Some routes are overloaded', 'SRs left the company', 'Prices went up'], a: 0 },
      { q: 'What does Tuan recommend first?', opts: ['Hiring more SRs', 'A pilot in one distributor area', 'Closing some outlets'], a: 1 },
    ],
    blanks: [{ line: 1, word: 'numeric' }, { line: 4, word: 'balanced' }],
    dictation: 3,
    summary: 'Numeric distribution improved, especially in general trade, but productivity per SR declined because routes are overloaded. The root cause is that territories were designed before many new outlets opened. Tuan recommends a territory redesign, starting with a pilot.',
  },
  {
    id: 'l-a2', level: 'advanced', title: 'Strategy: expanding coverage', vi: 'Chiến lược: mở rộng độ phủ', rate: 1.05,
    speakers: { A: 'Mark (Sales Director)', B: 'Linh (RTM Lead)' },
    lines: [
      L('A', 'Linh, we want to expand coverage into rural areas next year. Is it feasible?', 'Linh, năm sau chúng ta muốn mở rộng độ phủ ra nông thôn. Có khả thi không?'),
      L('B', 'It is feasible, but there is a clear trade-off between coverage and cost to serve.', 'Khả thi, nhưng có đánh đổi rõ ràng giữa độ phủ và chi phí phục vụ.'),
      L('A', 'Can you explain the trade-off?', 'Em giải thích sự đánh đổi được không?'),
      L('B', 'Rural outlets are small and far apart, so each visit costs more and brings fewer orders.', 'Điểm bán nông thôn nhỏ và cách xa nhau nên mỗi lượt viếng thăm tốn hơn và ít đơn hơn.'),
      L('A', 'What options do we have?', 'Chúng ta có những phương án nào?'),
      L('B', 'We could use wholesalers as a second tier, or assign lower visit frequency to small outlets.', 'Có thể dùng nhà bán sỉ làm tầng thứ hai, hoặc giảm tần suất viếng thăm điểm bán nhỏ.'),
      L('A', 'Good. Prepare a proposal with both options and the expected impact, and align with the regional teams.', 'Tốt. Chuẩn bị đề xuất với cả hai phương án và tác động dự kiến, và thống nhất với các đội vùng.'),
    ],
    mcq: [
      { q: 'What is the trade-off?', opts: ['Coverage vs. cost to serve', 'Price vs. quality', 'Speed vs. accuracy'], a: 0 },
      { q: 'Why does each rural visit cost more?', opts: ['Outlets are small and far apart', 'Fuel is expensive', 'SRs need training'], a: 0 },
      { q: 'What should Linh prepare?', opts: ['A hiring plan', 'A proposal with both options', 'A new price list'], a: 1 },
    ],
    blanks: [{ line: 1, word: 'trade-off' }, { line: 5, word: 'wholesalers' }],
    dictation: 3,
    summary: 'The company wants to expand coverage into rural areas. It is feasible, but there is a trade-off between coverage and cost to serve because rural outlets are small and far apart. Options are to use wholesalers as a second tier or reduce visit frequency for small outlets.',
  },
];

// ---------------------------------------------------------------- Roleplay (30 tình huống)
const R = (id, group, title, vi, level, context, aiRole, userRole, goal, questions, phrases) =>
  ({ id, group, title, vi, level, context, aiRole, userRole, goal, questions, phrases });

export const ROLEPLAY_GROUPS = {
  asm: 'Meeting with ASM',
  npp: 'Working with Distributor',
  sfm: 'Sales Force Management',
  plan: 'RTM Planning',
};

export const ROLEPLAYS = [
  // --- Meeting with ASM
  R('r01', 'asm', 'Reporting monthly sales', 'Báo cáo doanh số tháng', 'beginner',
    'Cuối tháng, bạn báo cáo nhanh kết quả bán hàng cho ASM.', 'Area Sales Manager (ASM), friendly but busy', 'RTM Specialist',
    'Báo cáo doanh số tháng: đạt/không đạt, điểm tốt, điểm chưa tốt.',
    ['Hi! Can you give me a quick update on this month\'s sales?', 'Which area performed best?', 'Which area was weak, and why?', 'What will you focus on next month?'],
    ['Overall, sales were...', 'The best area was...', 'Next month, we will focus on...']),
  R('r02', 'asm', 'Explaining sales performance', 'Giải thích kết quả bán hàng', 'intermediate',
    'Doanh số khu vực giảm so với tháng trước. ASM muốn hiểu nguyên nhân.', 'ASM who asks direct follow-up questions', 'RTM Specialist',
    'Giải thích nguyên nhân giảm bằng dữ liệu và đề xuất hành động.',
    ['Sales declined this month. What happened?', 'What data supports that explanation?', 'Is this a short-term or long-term problem?', 'What actions do you recommend?'],
    ['The main reason is...', 'Our data shows that...', 'I recommend that we...']),
  R('r03', 'asm', 'Discussing outlet coverage', 'Thảo luận độ phủ điểm bán', 'intermediate',
    'ASM muốn biết độ phủ điểm bán hiện tại và khoảng trống cần lấp.', 'ASM focused on coverage', 'RTM Specialist',
    'Trình bày độ phủ, khu vực còn trống và kế hoạch mở điểm bán.',
    ['How is our outlet coverage now?', 'Where are the biggest coverage gaps?', 'How many new outlets can we open, realistically?', 'What support do you need?'],
    ['Our coverage is...', 'The biggest gap is in...', 'We need support with...']),
  R('r04', 'asm', 'Reviewing SR productivity', 'Xem xét năng suất SR', 'intermediate',
    'Năng suất SR khác nhau nhiều giữa các tuyến. ASM muốn hiểu vì sao.', 'ASM reviewing the sales team', 'RTM Specialist',
    'Giải thích khác biệt năng suất và đề xuất cải thiện.',
    ['Why is productivity so different between SRs?', 'Is the problem the routes or the people?', 'How do you measure productivity?', 'What would you change first?'],
    ['Productivity depends on...', 'The difference comes from...', 'First, I would...']),
  R('r05', 'asm', 'Proposing an improvement plan', 'Đề xuất kế hoạch cải thiện', 'advanced',
    'Bạn trình bày kế hoạch cải thiện kết quả quý tới cho ASM.', 'ASM who challenges the plan', 'RTM Specialist',
    'Trình bày kế hoạch, lợi ích, rủi ro và nguồn lực cần thiết.',
    ['What is your improvement plan?', 'What results do you expect, and how will you measure them?', 'What are the risks?', 'Why should we choose this plan?'],
    ['My plan has three parts...', 'We will measure it by...', 'The main risk is...']),
  R('r06', 'asm', 'Explaining a missed target', 'Giải thích việc không đạt mục tiêu', 'intermediate',
    'Khu vực không đạt mục tiêu quý. ASM cần lý do và cam kết.', 'ASM, serious tone', 'RTM Specialist',
    'Nhận trách nhiệm, giải thích rõ, đưa ra cam kết cụ thể.',
    ['We missed the target this quarter. Can you explain why?', 'Could we have seen this earlier?', 'What will be different next quarter?', 'What do you need from me?'],
    ['We missed the target because...', 'In the future, we will...', 'I need your support with...']),
  R('r07', 'asm', 'Requesting resources', 'Đề xuất nguồn lực', 'advanced',
    'Bạn cần thêm nguồn lực (SR, ngân sách trưng bày) và phải thuyết phục ASM.', 'ASM with a tight budget', 'RTM Specialist',
    'Đề xuất nguồn lực có lý do, lợi ích và phương án thay thế.',
    ['You asked for more resources. What exactly do you need?', 'Why is it necessary now?', 'What if we cannot approve the full request?', 'How will we know it worked?'],
    ['We need... because...', 'If the budget is limited, we could...', 'Success means...']),
  R('r08', 'asm', 'Market visit debrief', 'Tổng kết sau đi thị trường', 'beginner',
    'Sau buổi đi thị trường cùng SR, ASM hỏi bạn thấy gì.', 'ASM after a field visit', 'RTM Specialist',
    'Kể lại điều quan sát được và đề xuất việc cần làm.',
    ['How was the market visit today?', 'What did you see at the outlets?', 'Was our product on the shelf?', 'What should we do next?'],
    ['Today we visited...', 'I saw that...', 'We should...']),
  // --- Working with Distributor
  R('r09', 'npp', 'Discussing sales targets', 'Thảo luận chỉ tiêu bán hàng', 'intermediate',
    'Bạn trao đổi chỉ tiêu tháng tới với chủ NPP.', 'Distributor owner who thinks the target is too high', 'RTM Specialist',
    'Giải thích chỉ tiêu, lắng nghe lo ngại và thống nhất kế hoạch.',
    ['Your new target is too high for us. Why did you increase it?', 'How can we reach it with the same team?', 'What support will the company give?', 'Can we review the target after one month?'],
    ['The target is based on...', 'We can reach it by...', 'The company will support...']),
  R('r10', 'npp', 'Reviewing stock availability', 'Kiểm tra tình trạng tồn kho', 'beginner',
    'Một số sản phẩm hết hàng tại NPP. Bạn gọi để kiểm tra.', 'Distributor warehouse manager', 'RTM Specialist',
    'Kiểm tra tồn kho và thống nhất đơn đặt hàng.',
    ['Hello, how can I help you?', 'Which products are you asking about?', 'We can order more. How much do you suggest?', 'When do you need it?'],
    ['I want to check the stock of...', 'I suggest we order...', 'We need it by...']),
  R('r11', 'npp', 'Improving distribution', 'Cải thiện phân phối', 'intermediate',
    'Phân phối số lượng của một sản phẩm thấp. Bạn bàn với NPP cách cải thiện.', 'Distributor sales manager', 'RTM Specialist',
    'Thống nhất hành động tăng số điểm bán có hàng.',
    ['Why is this product\'s distribution low, in your view?', 'Which outlets should we target first?', 'How will the SRs sell it?', 'How will we track progress?'],
    ['We should target...', 'SRs can offer...', 'We will track it weekly by...']),
  R('r12', 'npp', 'Negotiating a business plan', 'Đàm phán kế hoạch kinh doanh', 'advanced',
    'Bạn đàm phán kế hoạch kinh doanh năm với NPP: đầu tư, nhân sự, độ phủ.', 'Experienced distributor owner, tough negotiator', 'RTM Specialist',
    'Đạt thỏa thuận cân bằng lợi ích hai bên.',
    ['Before I agree, what is in this plan for my business?', 'I need more margin if I hire more SRs. What can you offer?', 'What happens if we do not reach the target?', 'Can you put the key points in an email?'],
    ['This plan helps your business by...', 'We can offer... if you...', 'Let me summarize what we agreed...']),
  R('r13', 'npp', 'Solving a delivery issue', 'Giải quyết vấn đề giao hàng', 'intermediate',
    'Nhiều điểm bán phàn nàn giao hàng trễ. Bạn trao đổi với NPP.', 'Distributor operations manager', 'RTM Specialist',
    'Xác định nguyên nhân và thống nhất giải pháp.',
    ['I heard outlets are complaining. What is the problem?', 'Our trucks are full every day. What do you suggest?', 'Can we change the delivery schedule?', 'When can we see improvement?'],
    ['Outlets told us that...', 'One solution could be...', 'Let\'s check again next week.']),
  R('r14', 'npp', 'Launching a new product', 'Tung sản phẩm mới qua NPP', 'intermediate',
    'Công ty tung sản phẩm mới. Bạn hướng dẫn NPP kế hoạch đưa hàng ra thị trường.', 'Distributor owner, curious but cautious', 'RTM Specialist',
    'Giải thích kế hoạch tung hàng, mục tiêu điểm bán, hỗ trợ.',
    ['Tell me about the new product.', 'Which outlets should get it first?', 'How much stock should I buy?', 'What support do my SRs get?'],
    ['The new product is...', 'We should start with...', 'Your SRs will get...']),
  R('r15', 'npp', 'Discussing overdue payments', 'Trao đổi công nợ quá hạn', 'advanced',
    'NPP có công nợ quá hạn ảnh hưởng đến việc giao hàng. Bạn cần trao đổi khéo léo.', 'Distributor owner under cash pressure', 'RTM Specialist',
    'Trao đổi thẳng thắn, lịch sự và thống nhất lộ trình thanh toán.',
    ['I know why you are calling. Business is slow this month.', 'Can you hold the orders a bit longer?', 'What options do I have?', 'Can you help me talk to the finance team?'],
    ['I understand your situation...', 'One option is...', 'I will talk to the finance team and...']),
  R('r16', 'npp', 'Distributor manpower', 'Nhân sự bán hàng của NPP', 'intermediate',
    'NPP thiếu SR trên một số tuyến. Bạn bàn kế hoạch tuyển và phủ tuyến tạm thời.', 'Distributor HR and sales manager', 'RTM Specialist',
    'Thống nhất kế hoạch tuyển dụng và phương án tạm thời cho tuyến chưa có SR.',
    ['We still have routes without SRs. What should we do?', 'How fast do we need to hire?', 'Who can cover those routes for now?', 'How do we train the new SRs?'],
    ['We need to hire... by...', 'For now, ... can cover...', 'Training will include...']),
  // --- Sales Force Management
  R('r17', 'sfm', 'Discussing SR performance', 'Trao đổi về kết quả của SR', 'beginner',
    'Bạn nói chuyện với một SR có kết quả thấp tháng này.', 'Sales representative (SR), a bit nervous', 'RTM Specialist / Supervisor',
    'Hỏi han, tìm nguyên nhân và thống nhất cải thiện.',
    ['Hi, you wanted to talk to me?', 'Yes, my sales were low. I am sorry.', 'Some shops did not want to order.', 'What should I do differently?'],
    ['Let\'s look at your results together.', 'Why do you think...?', 'Next week, try to...']),
  R('r18', 'sfm', 'Reviewing visit compliance', 'Xem xét tuân thủ viếng thăm', 'intermediate',
    'Dữ liệu cho thấy một số SR không đi đúng lịch tuyến.', 'Sales Supervisor (SS) defending the team', 'RTM Specialist',
    'Chỉ ra vấn đề bằng dữ liệu và thống nhất cách theo dõi.',
    ['You said my team has low visit compliance. Is the data correct?', 'Some outlets were closed. Does that count?', 'How should we report closed outlets?', 'What is a realistic goal for next month?'],
    ['The data shows...', 'Closed outlets should be...', 'Let\'s agree on...']),
  R('r19', 'sfm', 'Evaluating territory coverage', 'Đánh giá độ phủ địa bàn', 'intermediate',
    'Bạn cùng SS đánh giá địa bàn nào đang bị bỏ sót.', 'Sales Supervisor (SS)', 'RTM Specialist',
    'Xác định vùng bỏ sót và đề xuất điều chỉnh tuyến.',
    ['Which parts of my territory are not covered well?', 'How did you find that?', 'Do we need more SRs or better routes?', 'What is the first step?'],
    ['Based on the map...', 'We found that...', 'The first step is...']),
  R('r20', 'sfm', 'Allocating manpower', 'Phân bổ nhân lực', 'advanced',
    'Có nhân sự mới, bạn đề xuất phân bổ vào tuyến nào cho ASM.', 'ASM deciding headcount', 'RTM Specialist',
    'Đề xuất phân bổ có tiêu chí rõ ràng.',
    ['We have new SRs. Where should they go?', 'What criteria did you use?', 'What about the vacant routes?', 'How quickly can they be productive?'],
    ['I suggest we assign...', 'The criteria are...', 'They can be productive after...']),
  R('r21', 'sfm', 'Improving productivity', 'Cải thiện năng suất', 'intermediate',
    'Bạn thảo luận với SS cách tăng năng suất đội.', 'Sales Supervisor (SS)', 'RTM Specialist',
    'Thống nhất 2–3 hành động cụ thể.',
    ['My team works hard, but productivity is still low. Why?', 'Should we visit more outlets per day?', 'How can coaching help?', 'How will we measure improvement?'],
    ['Working hard is good, but...', 'Instead of more visits, we could...', 'We can measure it by...']),
  R('r22', 'sfm', 'Coaching a new SR', 'Kèm cặp SR mới', 'beginner',
    'Một SR mới vào làm hỏi bạn cách bán hàng tại điểm bán.', 'New SR, eager to learn', 'RTM Specialist / Coach',
    'Hướng dẫn các bước viếng thăm điểm bán đơn giản.',
    ['Hi! This is my first week. What should I do at each outlet?', 'How do I check the stock?', 'What if the owner says no?', 'Any tips for me?'],
    ['First, greet the owner...', 'Then, check...', 'If they say no, ...']),
  R('r23', 'sfm', 'Handling a vacant route', 'Xử lý tuyến trống', 'intermediate',
    'Một SR nghỉ việc, tuyến chưa có người. Bạn bàn phương án với SS.', 'Sales Supervisor (SS)', 'RTM Specialist',
    'Phân biệt tuyến trống đã xác nhận và tuyến chờ thay thế, đề xuất phương án phục vụ tạm.',
    ['One SR left last week. Is that route now officially vacant?', 'Who will visit those outlets now?', 'How long until we hire someone?', 'How do we report this route?'],
    ['The route is awaiting replacement...', 'For now, ... will cover...', 'We will report it as...']),
  // --- RTM Planning
  R('r24', 'plan', 'Territory design', 'Thiết kế địa bàn', 'advanced',
    'Bạn trình bày phương án thiết kế lại địa bàn cho quản lý vùng.', 'Regional Sales Manager', 'RTM Specialist',
    'Trình bày nguyên tắc thiết kế, dữ liệu sử dụng và tác động.',
    ['Why do we need to redesign the territories?', 'What principles did you use?', 'How will this affect the SRs?', 'How will we roll it out?'],
    ['The current design is...', 'We used three principles...', 'We will roll it out in phases...']),
  R('r25', 'plan', 'Route optimization', 'Tối ưu tuyến', 'intermediate',
    'Bạn giải thích kết quả tối ưu tuyến cho SS.', 'Sales Supervisor (SS), skeptical about change', 'RTM Specialist',
    'Giải thích lợi ích tối ưu tuyến và trả lời lo ngại.',
    ['Why do we need to change the routes?', 'Is the distance straight-line or road distance?', 'Will my SRs lose good outlets?', 'Can we test it first?'],
    ['The new routes reduce...', 'We used road distance / straight-line distance...', 'Yes, we can pilot it...']),
  R('r26', 'plan', 'Office mapping', 'Bản đồ văn phòng / điểm xuất phát', 'intermediate',
    'Bạn trao đổi về vị trí văn phòng/kho và ảnh hưởng tới tuyến.', 'Operations manager', 'RTM Specialist',
    'Giải thích ảnh hưởng của vị trí văn phòng/kho tới thời gian di chuyển.',
    ['Why does the office location matter for routes?', 'Which areas are too far from the warehouse?', 'Should we open a new depot?', 'What data do you still need?'],
    ['The location affects...', 'Areas that are too far...', 'We still need data on...']),
  R('r27', 'plan', 'Distributor allocation', 'Phân bổ NPP', 'advanced',
    'Bạn đề xuất phân bổ lại điểm bán giữa hai NPP để tránh chồng lấn.', 'Sales Director', 'RTM Specialist',
    'Trình bày lý do, lợi ích, rủi ro xung đột kênh.',
    ['Why should we move outlets between distributors?', 'Will this create channel conflict?', 'How will the distributors react?', 'What is your timeline?'],
    ['Today the territories overlap...', 'To avoid conflict, we will...', 'The timeline is...']),
  R('r28', 'plan', 'Outlet segmentation', 'Phân khúc điểm bán', 'intermediate',
    'Bạn giải thích cách phân khúc điểm bán cho đội bán hàng.', 'Sales Supervisor (SS)', 'RTM Specialist',
    'Giải thích tiêu chí phân khúc và ảnh hưởng tới tần suất viếng thăm.',
    ['How do you segment the outlets?', 'Why do some outlets get fewer visits?', 'What if an outlet grows?', 'How often will you update the segments?'],
    ['We segment outlets by...', 'Smaller outlets get...', 'We will review it every...']),
  R('r29', 'plan', 'Distribution network planning', 'Hoạch định mạng lưới phân phối', 'advanced',
    'Bạn thảo luận chiến lược mạng lưới phân phối năm tới với giám đốc.', 'Sales Director, strategic thinker', 'RTM Lead',
    'Trình bày phương án, đánh đổi và khuyến nghị.',
    ['What should our distribution network look like next year?', 'What are the trade-offs between your options?', 'What is the cost to serve impact?', 'What is your final recommendation?'],
    ['I see two options...', 'The trade-off is...', 'My recommendation is...']),
  R('r30', 'plan', 'Pilot rollout review', 'Đánh giá thí điểm', 'advanced',
    'Sau thí điểm RTM mới tại một khu vực, bạn báo cáo kết quả để quyết định triển khai.', 'Regional Manager deciding on rollout', 'RTM Specialist',
    'Báo cáo kết quả thí điểm, bài học và khuyến nghị.',
    ['How did the pilot go?', 'What worked and what did not?', 'Are the results reliable?', 'Should we roll it out everywhere?'],
    ['The pilot showed that...', 'One lesson learned is...', 'I recommend we...']),
];

// ---------------------------------------------------------------- Conversation topics (AI Conversation)
export const CONVERSATION_MODES = {
  beginner: { label: 'Beginner Conversation', vi: 'AI nói chậm, câu ngắn, từ vựng đơn giản', rate: 0.8 },
  normal: { label: 'Normal Conversation', vi: 'Tốc độ bình thường, chủ đề công việc', rate: 1 },
  professional: { label: 'Professional Conversation', vi: 'AI đóng vai quản lý/đối tác, câu hỏi khó hơn', rate: 1 },
};

export const CONVERSATION_TOPICS = [
  { id: 'job', mode: 'beginner', title: 'About your job', vi: 'Công việc của bạn',
    questions: ['Hello! What is your job?', 'That\'s great! What do you do in RTM?', 'Where do you work?', 'Who do you work with every day?', 'What do you like about your job?'] },
  { id: 'day', mode: 'beginner', title: 'Your working day', vi: 'Một ngày làm việc',
    questions: ['What time do you start work?', 'What do you do first in the morning?', 'Do you visit the market?', 'What reports do you make?', 'What do you do after work?'] },
  { id: 'work', mode: 'normal', title: 'Work', vi: 'Công việc',
    questions: ['Can you tell me about your role in the company?', 'What is the most challenging part of your job?', 'How do you work with the sales team?', 'What tools do you use every day?', 'What would you like to improve this year?'] },
  { id: 'sales', mode: 'normal', title: 'Sales', vi: 'Bán hàng',
    questions: ['How were sales in your area this month?', 'Which products are selling well?', 'What problems do the sales reps face?', 'How do you track sales performance?', 'What can increase sales next month?'] },
  { id: 'distribution', mode: 'normal', title: 'Distribution', vi: 'Phân phối',
    questions: ['How many distributors do you work with?', 'How do products get from the distributor to the outlets?', 'What happens when an outlet is out of stock?', 'How do you check distributor performance?', 'What would make distribution better?'] },
  { id: 'meetings', mode: 'normal', title: 'Meetings', vi: 'Họp',
    questions: ['How often do you have meetings with your manager?', 'What do you usually report in meetings?', 'Is it easy for you to speak in English meetings?', 'How do you prepare for a meeting?', 'What do you do after a meeting?'] },
  { id: 'manager', mode: 'professional', title: 'Manager 1-on-1', vi: 'Họp 1-1 với quản lý (AI đóng vai quản lý)',
    questions: ['Let\'s start. What were your main achievements this month?', 'What did not go as planned, and why?', 'How would you prioritize your work next month?', 'Where do you need my support?', 'What is one thing you would change in our RTM model?'] },
  { id: 'partner', mode: 'professional', title: 'Business partner discussion', vi: 'Thảo luận với đối tác (AI đóng vai NPP)',
    questions: ['I am not happy with the new target. Can you explain it?', 'How will your company support my team?', 'My margin is decreasing. What can you offer?', 'What happens if we do not reach the target?', 'Can we agree on the next steps?'] },
];

// ---------------------------------------------------------------- Daily practice topics
export const DAILY_TOPICS = [
  { title: 'Explain your sales performance', vi: 'Giải thích kết quả bán hàng',
    questions: ['Can you explain your sales performance this month?', 'What were the main reasons for the decline or the growth?', 'What actions would you recommend to improve performance?'] },
  { title: 'Introduce yourself and your job', vi: 'Giới thiệu bản thân và công việc',
    questions: ['Please introduce yourself.', 'What are your main responsibilities?', 'What is your goal this year?'] },
  { title: 'Describe your territory', vi: 'Mô tả địa bàn',
    questions: ['Can you describe your territory?', 'How many distributors and outlets do you manage?', 'What is special about your area?'] },
  { title: 'Talk about a distributor issue', vi: 'Nói về một vấn đề với NPP',
    questions: ['Tell me about a recent problem with a distributor.', 'How did you solve it?', 'What did you learn from it?'] },
  { title: 'Explain visit compliance', vi: 'Giải thích tuân thủ viếng thăm',
    questions: ['What is visit compliance, in your own words?', 'Why is it important?', 'How can we improve it?'] },
  { title: 'Present a KPI', vi: 'Trình bày một KPI',
    questions: ['Choose one KPI you track. What is it?', 'How has it changed recently?', 'What does that change mean for the business?'] },
  { title: 'Propose an improvement', vi: 'Đề xuất cải thiện',
    questions: ['What is one thing you would improve in your RTM process?', 'Why is it important?', 'What resources would you need?'] },
  { title: 'Run a short meeting', vi: 'Điều phối cuộc họp ngắn',
    questions: ['How would you open a weekly sales meeting?', 'How do you ask someone to clarify a point?', 'How would you close the meeting with action items?'] },
  { title: 'Discuss a new outlet plan', vi: 'Thảo luận kế hoạch mở điểm bán mới',
    questions: ['Where would you open new outlets and why?', 'How will you find them?', 'How will you make sure they keep ordering?'] },
  { title: 'Explain a route change', vi: 'Giải thích việc thay đổi tuyến',
    questions: ['Why would you change an SR\'s route?', 'How would you explain the change to the SR?', 'How would you measure if the change worked?'] },
];

// ---------------------------------------------------------------- Placement / exit test
export const TEST_BANK = [
  { q: 'Choose the correct sentence.', opts: ['I have 500 outlet in my territory.', 'I have 500 outlets in my territory.', 'I has 500 outlets in my territory.'], a: 1 },
  { q: 'Choose the correct sentence.', opts: ['Distributor performance have improved.', 'Distributor performance has improved.', 'Distributor performance improving.'], a: 1 },
  { q: '"I am responsible ___ managing the routes."', opts: ['to', 'for', 'of'], a: 1 },
  { q: '"Sell-out" means…', opts: ['Bán từ công ty vào NPP', 'Bán từ NPP ra điểm bán', 'Hàng bị trả lại'], a: 1 },
  { q: '"Could you ___ the delivery date?"', opts: ['confirm', 'confirming', 'confirms'], a: 0 },
  { q: '"Coverage" is closest to…', opts: ['Độ phủ', 'Chi phí', 'Tồn kho'], a: 0 },
  { q: '"Sales increased ___ ten percent."', opts: ['with', 'by', 'at'], a: 1 },
  { q: 'Choose the most professional sentence.', opts: ['Your target is wrong.', 'I think the target may be too high. Could we review it?', 'No, I don\'t agree target.'], a: 1 },
  { q: '"We need to check the data before ___ the report."', opts: ['send', 'sending', 'sent'], a: 1 },
  { q: '"The root cause" means…', opts: ['Nguyên nhân gốc', 'Kết quả cuối', 'Kế hoạch dự phòng'], a: 0 },
  { q: 'Choose the correct question.', opts: ['How many distributors we have?', 'How many distributors do we have?', 'How much distributors do we have?'], a: 1 },
  { q: '"There is a trade-off ___ coverage and cost."', opts: ['between', 'among', 'from'], a: 0 },
  { q: '"Let\'s agree ___ the action items."', opts: ['in', 'on', 'at'], a: 1 },
  { q: '"A vacant route" is…', opts: ['Tuyến đông điểm bán', 'Tuyến chưa có SR phụ trách', 'Tuyến mới mở'], a: 1 },
  { q: 'Choose the correct sentence.', opts: ['SR productivity is lower than last month.', 'SR productivity is more low than last month.', 'SR productivity lower than last month.'], a: 0 },
  { q: '"Please find ___ the monthly report."', opts: ['attach', 'attached', 'attaching'], a: 1 },
];

// ---------------------------------------------------------------- 90-day path
export const PHASES = [
  { from: 1, to: 30, level: 'beginner', name: 'BEGINNER', focus: ['Phát âm', 'Từ vựng cơ bản', 'Nghe câu ngắn', 'Nói câu đơn giản', 'Giới thiệu bản thân và công việc'], modules: ['m1', 'm2', 'm3'] },
  { from: 31, to: 60, level: 'intermediate', name: 'INTERMEDIATE', focus: ['Hội thoại công việc', 'Họp với đồng nghiệp', 'Trao đổi với NPP', 'Báo cáo Sales', 'Trình bày kết quả'], modules: ['m4', 'm5', 'm6', 'm7', 'm8'] },
  { from: 61, to: 90, level: 'advanced', name: 'ADVANCED', focus: ['Business Meeting', 'RTM Presentation', 'Strategic Discussion', 'Problem Solving', 'Professional Communication'], modules: ['m9', 'm10', 'm7'] },
];

export function dayPlan(day) {
  const ph = PHASES.find(p => day >= p.from && day <= p.to) || PHASES[0];
  const idx = day - ph.from;
  const span = ph.to - ph.from + 1;
  const moduleId = ph.modules[Math.min(ph.modules.length - 1, Math.floor(idx / Math.ceil(span / ph.modules.length)))];
  const lessons = LISTENING.filter(l => l.level === ph.level);
  const roles = ROLEPLAYS.filter(r => r.level === ph.level || (ph.level === 'beginner' && r.level === 'intermediate' && idx > 20));
  const topics = CONVERSATION_TOPICS.filter(t => t.mode === (ph.level === 'beginner' ? 'beginner' : ph.level === 'intermediate' ? 'normal' : 'professional'));
  return {
    day, phase: ph, moduleId,
    focus: ph.focus[idx % ph.focus.length],
    listeningId: lessons[idx % lessons.length].id,
    roleplayId: roles[idx % roles.length].id,
    topicId: topics[idx % topics.length].id,
    daily: DAILY_TOPICS[(day - 1) % DAILY_TOPICS.length],
    test: day === 1 ? 'placement' : day === 90 ? 'exit' : null,
  };
}

// ---------------------------------------------------------------- helpers
export const ALL_VOCAB = MODULES.flatMap(m => m.vocab.map(v => ({ ...v, moduleId: m.id })));
export const ALL_SENTENCES = MODULES.flatMap(m => m.sentences.map(s => ({ ...s, moduleId: m.id })));

// word -> IPA (single words from vocabulary), used for pronunciation feedback
export const WORD_IPA = (() => {
  const map = {};
  for (const v of ALL_VOCAB) {
    const words = v.t.toLowerCase().split(/\s+/);
    const ipas = v.ipa.split(/\s+/);
    if (words.length === ipas.length) words.forEach((w, i) => { if (!map[w]) map[w] = ipas[i]; });
  }
  for (const s of ALL_SENTENCES) {
    const words = s.en.toLowerCase().replace(/[^a-z0-9'\s-]/g, '').split(/\s+/);
    const ipas = s.ipa.split(/\s+/);
    if (words.length === ipas.length) words.forEach((w, i) => { if (!map[w]) map[w] = ipas[i]; });
  }
  return map;
})();

export const CORE_DEMO = {
  en: 'I am responsible for managing 500 outlets.',
  ipa: 'aɪ æm rɪˈspɑːnsəbl fər ˈmænɪdʒɪŋ faɪv ˈhʌndrəd ˈaʊtlets',
  vi: 'Tôi chịu trách nhiệm quản lý 500 điểm bán.',
  note: '"be responsible for + V-ing". "500 outlets" cần "s" vì là danh từ đếm được số nhiều.',
};
