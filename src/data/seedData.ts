import type { GradeLevel, LessonSection, QuizQuestion, TopicKey } from '../types';

export interface SeedLessonInput {
  id: string;
  title: string;
  grade: GradeLevel;
  topic: TopicKey;
  authorName: string;
  readingMinutes: number;
  summary: string;
  sections: LessonSection[];
  keyNotes: string[];
}

export interface SeedQuizInput {
  id: string;
  title: string;
  grade: GradeLevel;
  topic: TopicKey;
  lessonId: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export const SAMPLE_LESSONS: SeedLessonInput[] = [
  {
    id: 'seed_lesson_6_thanh_giong',
    title: 'Thánh Gióng — Khí phách anh hùng đánh giặc giữ nước',
    grade: 6,
    topic: 'doc-hieu',
    authorName: 'Truyền thuyết dân gian Việt Nam',
    readingMinutes: 8,
    summary:
      'Tìm hiểu truyền thuyết tiêu biểu thời Hùng Vương thứ sáu về người anh hùng làng Phù Đổng, biểu tượng cho tinh thần yêu nước và sức mạnh đoàn kết toàn dân.',
    sections: [
      {
        heading: '1. Hoàn cảnh ra đời kỳ lạ của Gióng',
        body: 'Tục truyền đời Hùng Vương thứ sáu, ở làng Gióng có hai vợ chồng ông lão chăm chỉ làm ăn, nổi tiếng phúc đức nhưng mãi vẫn chưa có con. Một hôm, bà ra đồng trông thấy một vết chân rất to, liền ướm thử. Về nhà bà thụ thai và sinh ra một cậu bé mặt mũi khôi ngô, nhưng lên ba tuổi vẫn chẳng biết nói cười, cứ đặt đâu nằm đấy.',
        isVerse: false,
      },
      {
        heading: '2. Tiếng nói đầu tiên và sự lớn nhanh như thổi',
        body: 'Bấy giờ có giặc Ân sang xâm phạm bờ cõi, thế giặc rất mạnh. Sứ giả rao tìm người tài cứu nước. Nghe tiếng rao, cậu bé bỗng cất tiếng nói đầu tiên xin mẹ mời sứ giả vào và dặn đúc ngựa sắt, roi sắt, áo giáp sắt để đi đánh giặc. Từ đó, cậu lớn nhanh như thổi; cả làng góp gạo thổi cơm nuôi cậu, vải vóc mặc vừa may xong đã chật.',
        isVerse: false,
      },
      {
        heading: '3. Ra trận đánh tan giặc Ân và bay về trời',
        body: 'Giặc đến chân núi Trâu, tráng sĩ vươn vai biến thành dũng sĩ oai phong lẫm liệt, mặc giáp sắt, cưỡi ngựa sắt phun lửa xông thẳng vào trận. Roi sắt gãy, chàng nhổ những cụm tre bên đường quật giặc tan tác. Đánh tan quân xâm lược, chàng cưỡi ngựa lên đỉnh núi Sóc rồi cả người lẫn ngựa từ từ bay thẳng về trời.',
        isVerse: false,
      },
    ],
    keyNotes: [
      'Thể loại Truyền thuyết: kể về sự kiện, nhân vật lịch sử thời quá khứ với yếu tố kỳ ảo nhằm tôn vinh công đức giữ nước.',
      'Chi tiết bà con làng xóm góp gạo nuôi Gióng thể hiện sức mạnh đánh giặc là sức mạnh của toàn thể nhân dân.',
      'Roi sắt gãy, Gióng nhổ tre ngà đánh giặc tượng trưng cho sự linh hoạt và tình yêu thiên nhiên quê hương sát cánh cùng con người.',
      'Dấu tích còn lại: đền thờ Phù Đổng Thiên Vương, bụi tre đằng ngà màu vàng óng và những ao hồ liên tiếp.',
    ],
  },
  {
    id: 'seed_lesson_7_ca_dao_que_huong',
    title: 'Chùm ca dao về tình yêu quê hương và nghĩa tình gia đình',
    grade: 7,
    topic: 'doc-hieu',
    authorName: 'Ca dao dân ca Việt Nam',
    readingMinutes: 7,
    summary:
      'Cảm nhận vẻ đẹp tâm hồn người Việt qua thể thơ lục bát mượt mà, các hình ảnh ẩn dụ, so sánh giàu sức gợi về công cha nghĩa mẹ và cảnh sắc đất nước.',
    sections: [
      {
        heading: '1. Công cha nghĩa mẹ qua lời ru lục bát',
        body: 'Công cha như núi Thái Sơn,\nNghĩa mẹ như nước trong nguồn chảy ra.\nMột lòng thờ mẹ kính cha,\nCho tròn chữ hiếu mới là đạo con.',
        isVerse: true,
      },
      {
        heading: '2. Vẻ đẹp thanh bình của làng quê Việt Nam',
        body: 'Đứng bên ni đồng, ngó bên tê đồng, mênh mông bát ngát,\nĐứng bên tê đồng, ngó bên ni đồng, bát ngát mênh mông.\nThân em như chẽn lúa đòng đòng,\nPhất phơ dưới ngọn nắng hồng ban mai.',
        isVerse: true,
      },
      {
        heading: '3. Phân tích biện pháp tu từ đặc sắc',
        body: 'Bài ca dao thứ nhất sử dụng phép so sánh ngang bằng ("như núi Thái Sơn", "như nước trong nguồn") để cụ thể hóa công lao to lớn, vĩnh cửu và dịu hiền của cha mẹ. Ở bài thứ hai, phép điệp ngữ kết hợp đối xứng "bên ni đồng – bên tê đồng" mở ra không gian cánh đồng lúa mênh mông trù phú, tôn vinh sức sống thanh tân của cô gái lao động.',
        isVerse: false,
      },
    ],
    keyNotes: [
      'Thể thơ lục bát truyền thống: dòng 6 tiếng xen kẽ dòng 8 tiếng, vần lưng và nhịp chẵn êm ái dễ đi vào lòng người.',
      'So sánh "núi Thái Sơn" (vững chãi, cao cả) và "nước trong nguồn" (bền bỉ, vô tận) là hình tượng kinh điển về đạo hiếu.',
      'Đảo ngữ và điệp cấu trúc "mênh mông bát ngát / bát ngát mênh mông" tạo cảm giác không gian mở rộng đến vô cùng.',
    ],
  },
  {
    id: 'seed_lesson_8_tuc_canh_pac_bo',
    title: 'Tức cảnh Pác Bó — Tinh thần lạc quan của người chiến sĩ',
    grade: 8,
    topic: 'doc-hieu',
    authorName: 'Hồ Chí Minh',
    readingMinutes: 6,
    summary:
      'Khám phá bài thơ thất ngôn tứ tuyệt viết năm 1941 tại hang Pác Bó (Cao Bằng), toát lên phong thái ung dung và niềm tin tất thắng vào sự nghiệp cách mạng.',
    sections: [
      {
        heading: '1. Nguyên văn tác phẩm',
        body: 'Sáng ra bờ suối, tối vào hang,\nCháo bẹ, rau măng vẫn sẵn sàng.\nBàn đá chông chênh dịch sử Đảng,\nCuộc đời cách mạng thật là sang.',
        isVerse: true,
      },
      {
        heading: '2. Nếp sinh hoạt giản dị giữa núi rừng',
        body: 'Hai câu thơ đầu phác họa nhịp sống đều đặn, hòa hợp với thiên nhiên của Bác: "Sáng ra bờ suối, tối vào hang". Phép tiểu đối rõ nét cùng giọng điệu hóm hỉnh trong cụm từ "vẫn sẵn sàng" biến sự thiếu thốn vật chất ("cháo bẹ, rau măng") thành cảm giác đủ đầy, chủ động.',
        isVerse: false,
      },
      {
        heading: '3. Tầm vóc lớn lao và chữ "sang" kết bài',
        body: 'Đối lập với chiếc "bàn đá chông chênh" nơi hang núi là công việc trọng đại: "dịch sử Đảng" để chuẩn bị đường lối cho cách mạng Việt Nam. Chữ "sang" ở cuối bài thơ là nhãn tự kết tinh tinh thần lạc quan cách mạng: cái sang của lý tưởng sống cao đẹp, vượt lên mọi gian khổ thường tình.',
        isVerse: false,
      },
    ],
    keyNotes: [
      'Thể thơ Thất ngôn tứ tuyệt Đường luật: 4 câu, mỗi câu 7 chữ, hàm súc và cô đọng.',
      'Giọng thơ vừa mang nét cổ điển (thú lâm tuyền) vừa mang tinh thần hiện đại của người chiến sĩ cộng sản.',
      'Nhãn tự "sang": sự giàu có về tinh thần, niềm vui làm chủ hoàn cảnh và cống hiến cho dân tộc.',
    ],
  },
  {
    id: 'seed_lesson_9_canh_ngay_xuan',
    title: 'Cảnh ngày xuân (Trích Truyện Kiều) — Bức tranh thiên nhiên tuyệt mỹ',
    grade: 9,
    topic: 'doc-hieu',
    authorName: 'Nguyễn Du',
    readingMinutes: 10,
    summary:
      'Phân tích nghệ thuật tả cảnh thiên nhiên và lễ hội mùa xuân tinh tế của đại thi hào Nguyễn Du qua ngôn ngữ thơ lục bát bác học.',
    sections: [
      {
        heading: '1. Khung cảnh thiên nhiên mùa xuân trong trẻo',
        body: 'Ngày xuân con én đưa thoi,\nThiều quang chín chục đã ngoài sáu mươi.\nCỏ non xanh tận chân trời,\nCành lê trắng điểm một vài bông hoa.',
        isVerse: true,
      },
      {
        heading: '2. Không khí lễ hội tấp nập tiết Thanh minh',
        body: 'Thanh minh trong tiết tháng ba,\nLễ là tảo mộ, hội là đạp thanh.\nGần xa nô nức yến anh,\nChị em sắm sửa bộ hành chơi xuân.\nDập dìu tài tử giai nhân,\nNgựa xe như nước áo quần như nêm.',
        isVerse: true,
      },
      {
        heading: '3. Chiều tàn bâng khuâng khi du xuân trở về',
        body: 'Tà tà bóng ngả về tây,\nChị em thơ thẩn dan tay ra về.\nBước dần theo ngọn tiểu khê,\nLần xem phong cảnh có bề thanh thanh.\nNao nao dòng nước uốn quanh,\nNhịp cầu nho nhỏ cuối ghềnh bắc ngang.',
        isVerse: true,
      },
    ],
    keyNotes: [
      'Bút pháp điểm xuyết: trên nền thảm "cỏ non xanh tận chân trời", tác giả điểm "một vài bông hoa" lê trắng tạo chiều sâu và sức sống thanh khiết.',
      'Hệ thống từ láy giàu sức gợi hình, gợi cảm ở 6 câu cuối: "tà tà", "thơ thẩn", "thanh thanh", "nao nao", "nho nhỏ".',
      'Nghệ thuật tả cảnh ngụ tình: dòng nước "nao nao" báo trước dự cảm xao xuyến, bâng khuâng trước biến cố sắp tới của Thúy Kiều.',
    ],
  },
];

export const SAMPLE_QUIZZES: SeedQuizInput[] = [
  {
    id: 'seed_quiz_6_thanh_giong',
    title: 'Kiểm tra Đọc hiểu: Truyền thuyết Thánh Gióng',
    grade: 6,
    topic: 'doc-hieu',
    lessonId: 'seed_lesson_6_thanh_giong',
    durationMinutes: 10,
    questions: [
      {
        id: 'q6_1',
        prompt: 'Chi tiết nào cho thấy sự ra đời kỳ lạ của nhân vật Thánh Gióng?',
        quote: '',
        options: [
          'Cậu bé sinh ra từ bọc trăm trứng cùng nhiều anh em',
          'Mẹ ướm chân vào vết chân to trên đồng rồi thụ thai, lên ba vẫn chưa biết nói cười',
          'Cậu bé tự bước ra từ gốc cây đa cổ thụ đầu làng',
          'Sứ giả nhà vua tìm thấy cậu bé ở trên đỉnh núi Sóc',
        ],
        correctIndex: 1,
        explanation:
          'Trong truyền thuyết Thánh Gióng, người mẹ ra đồng ướm thử vào vết chân lớn rồi thụ thai 12 tháng, sinh ra Gióng lên ba tuổi vẫn chưa biết nói biết cười — tô đậm tính chất phi thường của người anh hùng.',
      },
      {
        id: 'q6_2',
        prompt: 'Tiếng nói đầu tiên của cậu bé Gióng cất lên nhằm mục đích gì?',
        quote: '',
        options: [
          'Xin mẹ mua đồ chơi mới và áo đẹp',
          'Xin cha mẹ cho đi học ở kinh thành',
          'Xin mẹ gọi sứ giả vào và đề nghị đúc ngựa sắt, roi sắt, áo giáp sắt đi đánh giặc',
          'Kể lại giấc mơ kỳ lạ với dân làng Phù Đổng',
        ],
        correctIndex: 2,
        explanation:
          'Khi đất nước lâm nguy trước giặc Ân, tiếng nói đầu tiên của Gióng là tiếng nói yêu nước: xin ra trận bảo vệ quê hương.',
      },
      {
        id: 'q6_3',
        prompt: 'Chi tiết "cả làng góp gạo nuôi Gióng" mang ý nghĩa sâu sắc nào?',
        quote: '',
        options: [
          'Gia đình Gióng rất giàu có nhưng muốn thử lòng hàng xóm',
          'Khẳng định sức mạnh đánh giặc là sức mạnh đoàn kết của toàn thể nhân dân',
          'Thể hiện thói quen ăn uống đặc biệt của vùng đồng bằng Bắc Bộ',
          'Cho thấy triều đình không kịp gửi lương thảo về làng',
        ],
        correctIndex: 1,
        explanation:
          'Nhân dân cùng nhau góp gạo thổi cơm nuôi lớn người anh hùng, qua đó gửi gắm chân lý: sức mạnh bảo vệ Tổ quốc bắt nguồn từ tình đoàn kết toàn dân.',
      },
      {
        id: 'q6_4',
        prompt: 'Khi roi sắt bị gãy giữa trận đánh, Thánh Gióng đã dùng vũ khí nào thay thế?',
        quote: '',
        options: [
          'Cung tên bằng đồng do thần Kim Quy ban tặng',
          'Thanh gươm báu tìm thấy dưới lòng hồ',
          'Những cụm tre bên đường nhổ lên quật vào quân giặc',
          'Những tảng đá lớn trên đỉnh núi Trâu',
        ],
        correctIndex: 2,
        explanation:
          'Roi sắt gãy, Gióng nhổ những cụm tre bên đường quật giặc tan tác. Tre Việt Nam trở thành vũ khí thiêng liêng gắn bó với truyền thống chống ngoại xâm.',
      },
      {
        id: 'q6_5',
        prompt: 'Sau khi đánh tan giặc Ân, Thánh Gióng đã làm gì?',
        quote: '',
        options: [
          'Trở về kinh đô nhận chức tước và bổng lộc của nhà vua',
          'Cởi bỏ áo giáp sắt trên đỉnh núi Sóc và cả người lẫn ngựa bay về trời',
          'Ở lại làng Phù Đổng tiếp tục làm ruộng cùng cha mẹ',
          'Đi chu du khắp bốn phương dạy võ nghệ cho dân',
        ],
        correctIndex: 1,
        explanation:
          'Gióng không màng danh lợi, sau khi hoàn thành sứ mệnh cứu nước đã cởi giáp sắt lại và bay về trời, trở thành biểu tượng bất tử trong tâm thức dân tộc.',
      },
    ],
  },
  {
    id: 'seed_quiz_7_ca_dao_que_huong',
    title: 'Luyện tập: Thể thơ Lục bát & Tu từ trong Ca dao',
    grade: 7,
    topic: 'doc-hieu',
    lessonId: 'seed_lesson_7_ca_dao_que_huong',
    durationMinutes: 10,
    questions: [
      {
        id: 'q7_1',
        prompt: 'Hai dòng thơ đầu trong bài ca dao về đạo hiếu sử dụng biện pháp tu từ nào là chủ đạo?',
        quote: 'Công cha như núi Thái Sơn,\nNghĩa mẹ như nước trong nguồn chảy ra.',
        options: [
          'Nhân hóa và nói quá',
          'So sánh',
          'Điệp ngữ nối tiếp',
          'Chơi chữ đồng âm',
        ],
        correctIndex: 1,
        explanation:
          'Từ so sánh "như" đặt công cha ngang với "núi Thái Sơn" và nghĩa mẹ ngang với "nước trong nguồn chảy ra", giúp hình dung công ơn sinh thành vừa cao rộng vừa bền bỉ.',
      },
      {
        id: 'q7_2',
        prompt: 'Hình ảnh "chẽn lúa đòng đòng" gợi lên vẻ đẹp gì của cô gái trong bài ca dao?',
        quote: 'Thân em như chẽn lúa đòng đòng,\nPhất phơ dưới ngọn nắng hồng ban mai.',
        options: [
          'Sự yếu ớt, mong manh trước giông bão',
          'Nét tươi trẻ, tràn đầy sức sống thanh xuân gắn với đồng quê',
          'Nỗi buồn xa quê hương khi đi làm ăn xa',
          'Sự giàu sang phú quý chốn thị thành',
        ],
        correctIndex: 1,
        explanation:
          'Lúa đương thì đòng đòng phất phơ trong nắng sớm ban mai là hình ảnh so sánh giàu sức sống, ca ngợi vẻ đẹp mộc mạc, tươi tắn của người lao động.',
      },
      {
        id: 'q7_3',
        prompt: 'Quy luật hiệp vần cơ bản của thể thơ lục bát trong các bài ca dao trên là gì?',
        quote: '',
        options: [
          'Tiếng thứ 6 của dòng lục vần với tiếng thứ 6 của dòng bát',
          'Chỉ gieo vần ở cuối hai dòng chẵn giống nhau',
          'Mỗi dòng đều có 7 tiếng và gieo vần trắc ở cuối câu',
          'Không cần quy luật vần điệu cố định',
        ],
        correctIndex: 0,
        explanation:
          'Trong thể thơ lục bát, tiếng cuối (tiếng thứ 6) của dòng 6 hiệp vần với tiếng thứ 6 của dòng 8 (ví dụ: Sơn – nguồn; ngát – bát).',
      },
      {
        id: 'q7_4',
        prompt: 'Cách lặp lại và đảo vị trí cụm từ "bên ni đồng / bên tê đồng" có tác dụng gì?',
        quote: 'Đứng bên ni đồng, ngó bên tê đồng, mênh mông bát ngát,\nĐứng bên tê đồng, ngó bên ni đồng, bát ngát mênh mông.',
        options: [
          'Làm câu thơ ngắn gọn hơn để dễ nhớ',
          'Tạo âm hưởng đối xứng, mở ra không gian cánh đồng rộng lớn vô tận',
          'Thể hiện tâm trạng vội vã của người nông dân',
          'Nhấn mạnh sự ngăn cách giữa hai bờ sông',
        ],
        correctIndex: 1,
        explanation:
          'Phép điệp cấu trúc và đảo trật tự từ ("mênh mông bát ngát" / "bát ngát mênh mông") nhấn mạnh tầm mắt phóng khoáng trước cánh đồng lúa bát ngát.',
      },
    ],
  },
  {
    id: 'seed_quiz_8_tuc_canh_pac_bo',
    title: 'Trắc nghiệm: Tức cảnh Pác Bó & Thực hành Tiếng Việt',
    grade: 8,
    topic: 'doc-hieu',
    lessonId: 'seed_lesson_8_tuc_canh_pac_bo',
    durationMinutes: 12,
    questions: [
      {
        id: 'q8_1',
        prompt: 'Bài thơ "Tức cảnh Pác Bó" của Chủ tịch Hồ Chí Minh được viết theo thể thơ nào?',
        quote: '',
        options: [
          'Thơ lục bát',
          'Thơ tự do',
          'Thất ngôn tứ tuyệt Đường luật',
          'Song thất lục bát',
        ],
        correctIndex: 2,
        explanation:
          'Bài thơ gồm 4 câu, mỗi câu 7 chữ, gieo vần ở cuối các câu 1, 2, 4 ("hang – sàng – sang") chuẩn mực của thể thất ngôn tứ tuyệt.',
      },
      {
        id: 'q8_2',
        prompt: 'Hai câu thơ đầu thể hiện nhịp sống của Bác ở hang Pác Bó như thế nào?',
        quote: 'Sáng ra bờ suối, tối vào hang,\nCháo bẹ, rau măng vẫn sẵn sàng.',
        options: [
          'Bất an, lo âu trước sự thiếu thốn lương thực',
          'Nhịp nhàng, ung dung, lạc quan dù đời sống vật chất kham khổ',
          'Đầy đủ tiện nghi như ở thành phố lớn',
          'Buồn tẻ và tách biệt hoàn toàn với công việc cách mạng',
        ],
        correctIndex: 1,
        explanation:
          'Cụm từ "vẫn sẵn sàng" kết hợp phép đối "Sáng ra bờ suối / tối vào hang" cho thấy thái độ ung dung, biến gian khổ thành niềm vui nhẹ nhàng.',
      },
      {
        id: 'q8_3',
        prompt: 'Chữ "sang" ở câu cuối ("Cuộc đời cách mạng thật là sang") có ý nghĩa cốt lõi là gì?',
        quote: '',
        options: [
          'Sự sung túc về tiền bạc và trang phục',
          'Vị thế cao sang của bậc ẩn sĩ lánh đời',
          'Sự giàu có về lý tưởng, tinh thần lạc quan và niềm vui cống hiến cho Tổ quốc',
          'Mong ước sớm kết thúc cuộc sống nơi hang núi',
        ],
        correctIndex: 2,
        explanation:
          '"Sang" là nhãn tự của bài thơ: cuộc đời chiến sĩ tuy ăn cháo bẹ, rau măng nhưng giàu có về lý tưởng và làm chủ vận mệnh lịch sử.',
      },
      {
        id: 'q8_4',
        prompt: 'Từ "chông chênh" trong câu "Bàn đá chông chênh dịch sử Đảng" thuộc loại từ gì?',
        quote: '',
        options: [
          'Từ ghép đẳng lập',
          'Từ láy gợi hình, miêu tả trạng thái không bằng phẳng',
          'Từ Hán Việt chỉ địa danh',
          'Số từ chỉ lượng',
        ],
        correctIndex: 1,
        explanation:
          '"Chông chênh" là từ láy âm đầu ch- gợi tả dáng vẻ không vững chắc, ghềnh đá gồ ghề của nơi Bác ngồi làm việc.',
      },
    ],
  },
  {
    id: 'seed_quiz_9_canh_ngay_xuan',
    title: 'Ôn tập Lớp 9: Nghệ thuật tả cảnh trong Cảnh ngày xuân',
    grade: 9,
    topic: 'doc-hieu',
    lessonId: 'seed_lesson_9_canh_ngay_xuan',
    durationMinutes: 12,
    questions: [
      {
        id: 'q9_1',
        prompt: 'Hai câu thơ đầu báo hiệu thời điểm nào của mùa xuân?',
        quote: 'Ngày xuân con én đưa thoi,\nThiều quang chín chục đã ngoài sáu mươi.',
        options: [
          'Đầu tháng Giêng khi mùa xuân mới bắt đầu',
          'Đã bước sang tháng Ba (cuối mùa xuân), qua hơn sáu mươi ngày trong chín mươi ngày xuân',
          'Những ngày cuối đông lạnh giá chuẩn bị sang xuân',
          'Giữa mùa hè nắng gắt',
        ],
        correctIndex: 1,
        explanation:
          'Mùa xuân có 90 ngày ("thiều quang chín chục"), đã qua hơn 60 ngày ("đã ngoài sáu mươi"), tức đang ở đầu tháng Ba âm lịch.',
      },
      {
        id: 'q9_2',
        prompt: 'Bút pháp chấm phá đặc sắc ở hai câu tả bức tranh xuân là sự kết hợp màu sắc nào?',
        quote: 'Cỏ non xanh tận chân trời,\nCành lê trắng điểm một vài bông hoa.',
        options: [
          'Màu vàng rực rỡ của hoa cúc trên nền trời xám',
          'Sắc trắng tinh khiết của vài bông hoa lê điểm trên nền xanh non mơn mởn của thảm cỏ',
          'Màu đỏ chói chang của hoa phượng và nền nước xanh thẫm',
          'Gam màu trầm tối gợi nỗi buồn chia ly',
        ],
        correctIndex: 1,
        explanation:
          'Màu xanh non làm gam nền trải rộng ("tận chân trời"), điểm xuyết sắc trắng tinh khôi của vài bông hoa lê tạo nên bức họa mùa xuân thanh thoát, có hồn.',
      },
      {
        id: 'q9_3',
        prompt: 'Hình ảnh "Ngựa xe như nước áo quần như nêm" miêu tả điều gì?',
        quote: '',
        options: [
          'Sự vắng vẻ, đìu hiu của phiên chợ chiều',
          'Không khí đông vui, náo nức, tấp nập của dòng người đi hội Thanh minh',
          'Cảnh chạy loạn hỗn loạn của dân chúng',
          'Đoàn sứ giả triều đình đi tuần tra biên giới',
        ],
        correctIndex: 1,
        explanation:
          'Hai phép so sánh liên tiếp "như nước", "như nêm" gợi dòng người trẩy hội du xuân đông đúc, nối tiếp không dứt.',
      },
      {
        id: 'q9_4',
        prompt: 'Từ láy "nao nao" ở hai câu cuối thể hiện bút pháp nghệ thuật gì của Nguyễn Du?',
        quote: 'Nao nao dòng nước uốn quanh,\nNhịp cầu nho nhỏ cuối ghềnh bắc ngang.',
        options: [
          'Tả thực âm thanh thác đổ dữ dội',
          'Tả cảnh ngụ tình — gửi gắm tâm trạng bâng khuâng, xao xuyến trước bước ngoặt cuộc đời',
          'Phóng đại sức mạnh của dòng sông mùa lũ',
          'Kể chuyện theo trình tự thời gian thuần túy',
        ],
        correctIndex: 1,
        explanation:
          'Cảnh vật không còn rộn rã mà lắng xuống nhẹ nhàng; chữ "nao nao" vừa tả dòng nước vừa gợi nỗi xao xuyến, dự cảm mơ hồ trong lòng Kiều.',
      },
    ],
  },
];
