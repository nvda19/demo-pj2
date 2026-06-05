require("dotenv").config();

const User = require("./models/User");
const Article = require("./models/Article");
const connectDB = require("./config/db");

const categoryImages = {
  "Thời sự":
    "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800",
  "Thế giới":
    "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800",
  "Kinh tế":
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800",
  "Công nghệ":
    "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=800",
  "Thể thao":
    "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800",
  "Giải trí":
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800",
  "Sức khỏe":
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800",
  "Giáo dục":
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800",
};

const buildContent = (title, summary, category) => `
  <p>${summary}</p>
  <p>Bài viết thuộc chuyên mục <strong>${category}</strong>, cung cấp góc nhìn tổng quan, dễ hiểu và phù hợp với độc giả phổ thông.</p>
  <h2>Bối cảnh chính</h2>
  <p>${title} đang nhận được sự quan tâm lớn vì có ảnh hưởng trực tiếp đến đời sống, kinh tế, xã hội và xu hướng phát triển trong thời gian tới.</p>
  <h2>Những điểm đáng chú ý</h2>
  <p>Các chuyên gia cho rằng vấn đề này cần được theo dõi sát sao, đồng thời cần có thêm dữ liệu và đánh giá từ nhiều phía để đưa ra nhận định chính xác hơn.</p>
  <blockquote>Thông tin trong bài viết được trình bày theo hướng mô phỏng dữ liệu phục vụ project website tin tức.</blockquote>
`;

const articleSeeds = [
  // Thời sự
  [
    "Thời sự",
    "Chính phủ thúc đẩy chuyển đổi số trong dịch vụ công",
    "Nhiều thủ tục hành chính sẽ được số hóa nhằm rút ngắn thời gian xử lý cho người dân và doanh nghiệp.",
  ],
  [
    "Thời sự",
    "Các địa phương tăng tốc giải ngân vốn đầu tư công",
    "Nhiều dự án hạ tầng trọng điểm được yêu cầu đẩy nhanh tiến độ trong nửa cuối năm.",
  ],
  [
    "Thời sự",
    "Quốc hội thảo luận chính sách phát triển đô thị xanh",
    "Các đại biểu nhấn mạnh yêu cầu cân bằng giữa tăng trưởng kinh tế và bảo vệ môi trường.",
  ],
  [
    "Thời sự",
    "Hà Nội mở rộng các tuyến giao thông kết nối vùng",
    "Nhiều tuyến đường mới được kỳ vọng giảm áp lực ùn tắc tại khu vực nội đô.",
  ],
  [
    "Thời sự",
    "TP.HCM tăng cường quản lý an toàn thực phẩm",
    "Các đoàn kiểm tra liên ngành sẽ tập trung vào chợ đầu mối, bếp ăn tập thể và cơ sở chế biến.",
  ],
  [
    "Thời sự",
    "Miền Trung chủ động ứng phó mùa mưa bão",
    "Các tỉnh ven biển rà soát phương án sơ tán dân và bảo đảm an toàn hồ đập.",
  ],
  [
    "Thời sự",
    "Đề xuất cải cách tiền lương tiếp tục được quan tâm",
    "Người lao động kỳ vọng chính sách mới giúp cải thiện thu nhập và chất lượng sống.",
  ],
  [
    "Thời sự",
    "Nhiều thành phố triển khai camera giao thông thông minh",
    "Hệ thống giám sát mới hỗ trợ xử lý vi phạm và phân tích lưu lượng phương tiện.",
  ],
  [
    "Thời sự",
    "Công tác phòng cháy chữa cháy được siết chặt",
    "Các cơ sở kinh doanh dịch vụ được yêu cầu kiểm tra lại toàn bộ hệ thống an toàn.",
  ],
  [
    "Thời sự",
    "Đẩy mạnh truyền thông chính sách đến người dân",
    "Các cơ quan chức năng tăng cường giải thích chính sách qua nền tảng số và mạng xã hội.",
  ],

  // Thế giới
  [
    "Thế giới",
    "Các nước G7 bàn về an ninh năng lượng toàn cầu",
    "Biến động giá dầu và khí đốt khiến nhiều nền kinh tế phải điều chỉnh chiến lược năng lượng.",
  ],
  [
    "Thế giới",
    "Liên Hợp Quốc kêu gọi tăng viện trợ nhân đạo",
    "Nhiều khu vực xung đột đang đối mặt với tình trạng thiếu lương thực, nước sạch và thuốc men.",
  ],
  [
    "Thế giới",
    "Châu Âu đẩy mạnh phát triển năng lượng tái tạo",
    "Các quốc gia thành viên đặt mục tiêu giảm phụ thuộc vào nhiên liệu hóa thạch trong thập kỷ tới.",
  ],
  [
    "Thế giới",
    "Đông Nam Á thu hút thêm nhiều chuỗi cung ứng mới",
    "Vị trí chiến lược và lực lượng lao động trẻ giúp khu vực trở thành điểm đến của nhà đầu tư.",
  ],
  [
    "Thế giới",
    "Mỹ công bố chính sách mới về trí tuệ nhân tạo",
    "Các quy định tập trung vào an toàn dữ liệu, minh bạch thuật toán và trách nhiệm doanh nghiệp.",
  ],
  [
    "Thế giới",
    "Nhật Bản đối mặt thách thức già hóa dân số",
    "Chính phủ nước này tìm cách thu hút lao động trẻ và tăng ứng dụng robot trong sản xuất.",
  ],
  [
    "Thế giới",
    "Hàn Quốc đầu tư mạnh vào công nghiệp bán dẫn",
    "Các tập đoàn lớn mở rộng nhà máy nhằm cạnh tranh trong chuỗi cung ứng chip toàn cầu.",
  ],
  [
    "Thế giới",
    "Biến đổi khí hậu gây thời tiết cực đoan tại nhiều nước",
    "Nắng nóng, lũ lụt và cháy rừng xuất hiện với tần suất ngày càng cao.",
  ],
  [
    "Thế giới",
    "Các nền kinh tế mới nổi tăng cường hợp tác thương mại",
    "Nhiều hiệp định song phương được ký kết nhằm mở rộng thị trường xuất khẩu.",
  ],
  [
    "Thế giới",
    "Du lịch quốc tế phục hồi mạnh sau đại dịch",
    "Lượng khách di chuyển xuyên biên giới tăng trở lại, thúc đẩy ngành hàng không và dịch vụ.",
  ],

  // Kinh tế
  [
    "Kinh tế",
    "VN-Index duy trì đà tăng trong phiên giao dịch mới",
    "Nhóm cổ phiếu ngân hàng, chứng khoán và bất động sản tiếp tục thu hút dòng tiền.",
  ],
  [
    "Kinh tế",
    "Doanh nghiệp nhỏ chuyển hướng bán hàng đa kênh",
    "Thương mại điện tử và mạng xã hội trở thành kênh doanh thu quan trọng với nhiều hộ kinh doanh.",
  ],
  [
    "Kinh tế",
    "Xuất khẩu nông sản ghi nhận tín hiệu tích cực",
    "Các mặt hàng trái cây, cà phê và gạo tiếp tục mở rộng thị trường tại châu Á và châu Âu.",
  ],
  [
    "Kinh tế",
    "Ngân hàng tăng ưu đãi vay mua nhà",
    "Lãi suất cạnh tranh được kỳ vọng kích thích nhu cầu bất động sản ở phân khúc thực.",
  ],
  [
    "Kinh tế",
    "FDI vào Việt Nam tiếp tục tăng ổn định",
    "Các dự án công nghệ cao và sản xuất linh kiện chiếm tỷ trọng lớn trong dòng vốn mới.",
  ],
  [
    "Kinh tế",
    "Giá vàng biến động mạnh theo thị trường quốc tế",
    "Nhà đầu tư được khuyến nghị thận trọng trước các quyết định mua bán ngắn hạn.",
  ],
  [
    "Kinh tế",
    "Doanh nghiệp logistics đầu tư vào kho thông minh",
    "Tự động hóa giúp giảm chi phí vận hành và tăng tốc độ xử lý đơn hàng.",
  ],
  [
    "Kinh tế",
    "Ngành bán lẻ phục hồi nhờ sức mua cuối năm",
    "Các hệ thống siêu thị và cửa hàng tiện lợi đẩy mạnh khuyến mãi để kích cầu.",
  ],
  [
    "Kinh tế",
    "Start-up Việt gọi vốn trong lĩnh vực fintech",
    "Các giải pháp thanh toán số, quản lý tài chính cá nhân và cho vay ngang hàng thu hút nhà đầu tư.",
  ],
  [
    "Kinh tế",
    "Tỷ giá ổn định hỗ trợ hoạt động xuất nhập khẩu",
    "Doanh nghiệp có thêm cơ sở lập kế hoạch tài chính và ký kết hợp đồng quốc tế.",
  ],

  // Công nghệ
  [
    "Công nghệ",
    "AI tạo sinh thay đổi cách doanh nghiệp vận hành",
    "Nhiều công ty ứng dụng AI vào chăm sóc khách hàng, phân tích dữ liệu và tự động hóa quy trình.",
  ],
  [
    "Công nghệ",
    "Smartphone gập ngày càng phổ biến tại thị trường Việt Nam",
    "Thiết kế linh hoạt và màn hình lớn giúp dòng máy này thu hút người dùng trẻ.",
  ],
  [
    "Công nghệ",
    "An ninh mạng trở thành ưu tiên của doanh nghiệp",
    "Các cuộc tấn công lừa đảo và mã độc khiến nhu cầu bảo vệ hệ thống tăng mạnh.",
  ],
  [
    "Công nghệ",
    "Điện toán đám mây hỗ trợ chuyển đổi số",
    "Doanh nghiệp vừa và nhỏ có thể triển khai hạ tầng linh hoạt với chi phí thấp hơn.",
  ],
  [
    "Công nghệ",
    "Robot dịch vụ xuất hiện nhiều hơn trong đời sống",
    "Nhà hàng, bệnh viện và khách sạn bắt đầu thử nghiệm robot hỗ trợ con người.",
  ],
  [
    "Công nghệ",
    "Công nghệ 5G mở ra cơ hội cho đô thị thông minh",
    "Kết nối tốc độ cao giúp phát triển giao thông thông minh, y tế từ xa và nhà máy tự động.",
  ],
  [
    "Công nghệ",
    "Phần mềm nguồn mở được doanh nghiệp Việt quan tâm",
    "Chi phí thấp và khả năng tùy biến cao giúp mã nguồn mở trở thành lựa chọn hấp dẫn.",
  ],
  [
    "Công nghệ",
    "Thiết bị đeo thông minh nâng cấp tính năng sức khỏe",
    "Các mẫu đồng hồ mới có thể theo dõi giấc ngủ, nhịp tim và mức độ vận động chi tiết hơn.",
  ],
  [
    "Công nghệ",
    "Trung tâm dữ liệu xanh là xu hướng mới",
    "Các nhà cung cấp dịch vụ cloud đầu tư hệ thống tiết kiệm điện và thân thiện môi trường.",
  ],
  [
    "Công nghệ",
    "Lập trình viên trẻ tăng nhu cầu học AI và dữ liệu",
    "Python, machine learning và phân tích dữ liệu trở thành kỹ năng được săn đón.",
  ],

  // Thể thao
  [
    "Thể thao",
    "Đội tuyển Việt Nam chuẩn bị cho vòng loại khu vực",
    "Ban huấn luyện triệu tập nhiều cầu thủ trẻ nhằm làm mới lối chơi.",
  ],
  [
    "Thể thao",
    "V-League chứng kiến cuộc đua vô địch gay cấn",
    "Khoảng cách điểm số giữa các đội dẫn đầu ngày càng thu hẹp sau nhiều vòng đấu.",
  ],
  [
    "Thể thao",
    "Tay vợt trẻ Việt Nam gây ấn tượng ở giải quốc tế",
    "Thành tích mới cho thấy tiềm năng phát triển của quần vợt Việt Nam.",
  ],
  [
    "Thể thao",
    "Marathon thành phố thu hút hàng nghìn vận động viên",
    "Giải chạy góp phần lan tỏa lối sống năng động và quảng bá du lịch địa phương.",
  ],
  [
    "Thể thao",
    "Bóng rổ học đường phát triển mạnh tại các đô thị lớn",
    "Nhiều trường học đầu tư sân bãi và câu lạc bộ để thu hút học sinh.",
  ],
  [
    "Thể thao",
    "Câu lạc bộ châu Âu công bố bản hợp đồng bom tấn",
    "Thị trường chuyển nhượng hè tiếp tục nóng với nhiều thương vụ giá trị cao.",
  ],
  [
    "Thể thao",
    "Đội tuyển nữ Việt Nam tập huấn trước giải châu Á",
    "Các cầu thủ được rèn thể lực và chiến thuật trong đợt chuẩn bị kéo dài nhiều tuần.",
  ],
  [
    "Thể thao",
    "Esports Việt Nam đặt mục tiêu giành huy chương",
    "Các đội tuyển bộ môn điện tử được đầu tư bài bản hơn về huấn luyện và chiến thuật.",
  ],
  [
    "Thể thao",
    "Bơi lội trẻ lập kỷ lục mới tại giải quốc gia",
    "Thành tích này mở ra hy vọng cho thể thao Việt Nam ở các đấu trường khu vực.",
  ],
  [
    "Thể thao",
    "Người dân tăng thói quen luyện tập sau giờ làm",
    "Các phòng gym, sân bóng và lớp yoga ghi nhận lượng khách tăng đều.",
  ],

  // Giải trí
  [
    "Giải trí",
    "Phim Việt mới tạo sức hút tại phòng vé",
    "Tác phẩm gây chú ý nhờ nội dung gần gũi, diễn xuất tự nhiên và chiến dịch truyền thông hiệu quả.",
  ],
  [
    "Giải trí",
    "Ca sĩ trẻ ra mắt album đầu tay",
    "Sản phẩm âm nhạc kết hợp nhiều thể loại hiện đại, hướng tới khán giả Gen Z.",
  ],
  [
    "Giải trí",
    "Gameshow truyền hình thay đổi format để giữ khán giả",
    "Nhà sản xuất tăng yếu tố tương tác và nội dung thực tế để cạnh tranh trên nền tảng số.",
  ],
  [
    "Giải trí",
    "Lễ hội âm nhạc mùa hè quy tụ nhiều nghệ sĩ nổi tiếng",
    "Sự kiện ngoài trời dự kiến thu hút hàng chục nghìn khán giả trẻ.",
  ],
  [
    "Giải trí",
    "Nền tảng streaming đầu tư mạnh vào nội dung Việt",
    "Phim dài tập, show thực tế và tài liệu đang là nhóm nội dung được ưu tiên.",
  ],
  [
    "Giải trí",
    "Thời trang bền vững trở thành xu hướng mới",
    "Nhiều nhà thiết kế sử dụng vật liệu tái chế và quy trình sản xuất thân thiện môi trường.",
  ],
  [
    "Giải trí",
    "Sách kỹ năng sống được độc giả trẻ quan tâm",
    "Các đầu sách về quản lý thời gian, tài chính cá nhân và tư duy tích cực bán chạy.",
  ],
  [
    "Giải trí",
    "Nghệ sĩ độc lập tận dụng mạng xã hội để phát hành nhạc",
    "TikTok, YouTube và Spotify giúp ca sĩ mới tiếp cận khán giả mà không cần hãng đĩa lớn.",
  ],
  [
    "Giải trí",
    "Triển lãm nghệ thuật số thu hút người xem",
    "Công nghệ trình chiếu, thực tế ảo và âm thanh đa chiều tạo trải nghiệm mới.",
  ],
  [
    "Giải trí",
    "Du lịch phim trường trở thành điểm check-in mới",
    "Nhiều địa điểm quay phim nổi tiếng được khai thác thành sản phẩm du lịch.",
  ],

  // Sức khỏe
  [
    "Sức khỏe",
    "Bác sĩ khuyến cáo ngủ đủ giấc để bảo vệ tim mạch",
    "Thiếu ngủ kéo dài có thể làm tăng nguy cơ cao huyết áp, stress và rối loạn chuyển hóa.",
  ],
  [
    "Sức khỏe",
    "Dinh dưỡng cân bằng giúp tăng sức đề kháng",
    "Chế độ ăn nhiều rau xanh, trái cây và protein chất lượng hỗ trợ hệ miễn dịch.",
  ],
  [
    "Sức khỏe",
    "Người trẻ quan tâm hơn đến sức khỏe tinh thần",
    "Tư vấn tâm lý, thiền và thể thao được xem là giải pháp giảm căng thẳng hiệu quả.",
  ],
  [
    "Sức khỏe",
    "Ứng dụng y tế số hỗ trợ đặt lịch khám nhanh",
    "Người bệnh có thể tra cứu bác sĩ, đặt lịch và nhận tư vấn từ xa qua điện thoại.",
  ],
  [
    "Sức khỏe",
    "Cảnh báo nguy cơ bệnh hô hấp khi ô nhiễm không khí tăng",
    "Chuyên gia khuyến nghị đeo khẩu trang và hạn chế hoạt động ngoài trời vào giờ cao điểm.",
  ],
  [
    "Sức khỏe",
    "Tập luyện nhẹ mỗi ngày giúp cải thiện thể lực",
    "Đi bộ, đạp xe và yoga là những lựa chọn phù hợp với người làm việc văn phòng.",
  ],
  [
    "Sức khỏe",
    "Kiểm tra sức khỏe định kỳ giúp phát hiện bệnh sớm",
    "Nhiều bệnh lý nguy hiểm có thể được điều trị hiệu quả nếu phát hiện ở giai đoạn đầu.",
  ],
  [
    "Sức khỏe",
    "Trẻ em cần giảm thời gian sử dụng thiết bị điện tử",
    "Việc dùng màn hình quá lâu có thể ảnh hưởng đến thị lực, giấc ngủ và khả năng tập trung.",
  ],
  [
    "Sức khỏe",
    "Nước sạch và vệ sinh cá nhân giúp phòng bệnh mùa hè",
    "Rửa tay đúng cách và bảo quản thực phẩm an toàn là biện pháp phòng bệnh cơ bản.",
  ],
  [
    "Sức khỏe",
    "Sức khỏe người cao tuổi cần được chăm sóc toàn diện",
    "Dinh dưỡng, vận động và kiểm tra y tế thường xuyên giúp nâng cao chất lượng sống.",
  ],

  // Giáo dục
  [
    "Giáo dục",
    "Các trường đại học mở thêm ngành về trí tuệ nhân tạo",
    "Nhu cầu nhân lực công nghệ cao khiến nhiều cơ sở đào tạo cập nhật chương trình học.",
  ],
  [
    "Giáo dục",
    "Học sinh tăng hứng thú với các môn STEM",
    "Thực hành thí nghiệm, robot và lập trình giúp bài học trở nên trực quan hơn.",
  ],
  [
    "Giáo dục",
    "Đổi mới kiểm tra đánh giá theo hướng năng lực",
    "Giáo viên chú trọng khả năng vận dụng kiến thức thay vì học thuộc máy móc.",
  ],
  [
    "Giáo dục",
    "Nhiều trường triển khai lớp học thông minh",
    "Bảng tương tác, học liệu số và hệ thống quản lý học tập được đưa vào giảng dạy.",
  ],
  [
    "Giáo dục",
    "Sinh viên chủ động tham gia nghiên cứu khoa học",
    "Các đề tài ứng dụng thực tế giúp người học rèn kỹ năng phân tích và làm việc nhóm.",
  ],
  [
    "Giáo dục",
    "Kỹ năng ngoại ngữ là lợi thế trong thị trường lao động",
    "Tiếng Anh và ngoại ngữ thứ hai giúp sinh viên mở rộng cơ hội nghề nghiệp.",
  ],
  [
    "Giáo dục",
    "Giáo dục tài chính cá nhân được đề xuất đưa vào trường học",
    "Học sinh cần được trang bị kiến thức về tiết kiệm, chi tiêu và đầu tư cơ bản.",
  ],
  [
    "Giáo dục",
    "Học trực tuyến tiếp tục phát triển sau đại dịch",
    "Mô hình kết hợp online và offline giúp người học linh hoạt hơn về thời gian.",
  ],
  [
    "Giáo dục",
    "Các cuộc thi học thuật tạo sân chơi cho học sinh",
    "Olympic, nghiên cứu khoa học và sáng tạo kỹ thuật giúp phát hiện tài năng trẻ.",
  ],
  [
    "Giáo dục",
    "Đại học tăng liên kết với doanh nghiệp",
    "Sinh viên có thêm cơ hội thực tập, làm dự án thật và tiếp cận yêu cầu tuyển dụng.",
  ],
];

const seed = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Article.deleteMany({});

    const admin = await User.create({
      name: "Admin Newsroom",
      email: "admin@newsapp.vn",
      password: "123456",
      role: "admin",
      bio: "Quản trị viên hệ thống Tin Tức.",
    });

    const ctvTech = await User.create({
      name: "Nguyễn Văn An",
      email: "an@newsapp.vn",
      password: "123456",
      role: "ctv",
      bio: "Cộng tác viên mảng công nghệ và giáo dục.",
    });

    const ctvEco = await User.create({
      name: "Trần Thị Bình",
      email: "binh@newsapp.vn",
      password: "123456",
      role: "ctv",
      bio: "Cộng tác viên mảng kinh tế và thời sự.",
    });

    const ctvLife = await User.create({
      name: "Lê Minh Khôi",
      email: "khoi@newsapp.vn",
      password: "123456",
      role: "ctv",
      bio: "Cộng tác viên mảng đời sống, sức khỏe và giải trí.",
    });

    await User.create({
      name: "Người dùng mẫu",
      email: "user@newsapp.vn",
      password: "123456",
      role: "user",
      bio: "Tài khoản người dùng thử nghiệm.",
    });

    const authors = [admin._id, ctvTech._id, ctvEco._id, ctvLife._id];

    const articles = articleSeeds.map(([category, title, summary], index) => {
      const author = authors[index % authors.length];

      return {
        title,
        summary,
        content: buildContent(title, summary, category),
        category,
        thumbnail: categoryImages[category],
        tags: [category, "Tin tức", "Cập nhật"],
        author,
        status: "published",
        featured: index % 9 === 0,
        views: 300 + index * 137,
        likes: [],
        dislikes: [],
        comments: [],
      };
    });

    for (const articleData of articles) {
      const article = new Article(articleData);
      await article.save();
    }

    console.log("✅ Seed dữ liệu thành công!");
    console.log(`📰 Đã tạo ${articles.length} bài viết`);
    console.log("👤 Admin: admin@newsapp.vn / 123456");
    console.log("✍️ CTV công nghệ: an@newsapp.vn / 123456");
    console.log("✍️ CTV kinh tế: binh@newsapp.vn / 123456");
    console.log("✍️ CTV đời sống: khoi@newsapp.vn / 123456");
    console.log("👥 User mẫu: user@newsapp.vn / 123456");

    process.exit(0);
  } catch (err) {
    console.error("❌ Lỗi seed:", err);
    process.exit(1);
  }
};

seed();
