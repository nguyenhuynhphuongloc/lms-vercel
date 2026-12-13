export type HeroSlide = {
  id: string
  number: string
  badge: string
  title: string
  subtitle: string
  image: string
  href: string
  ctaLabel: string
}

export type CourseProgram = {
  id: string
  track: 'vstep' | 'aptis'
  levelBadge: string
  title: string
  targetScore: string
  duration: string
  sessions: string
  highlight: string
  features: string[]
  popular?: boolean
}

export type AchieverItem = {
  id: string
  exam: 'VSTEP' | 'APTIS'
  score: string
  fromScore: string
  quote: string
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'promo',
    number: '01',
    badge: 'Học mọi lúc mọi nơi',
    title: 'App tự học linh hoạt trên mọi thiết bị',
    subtitle:
      'Chủ động ôn luyện VSTEP & APTIS trên điện thoại, máy tính bảng và laptop chỉ từ 20 phút mỗi ngày.',
    image: '/images/landing/card-promo.jpg',
    href: '#loi-the',
    ctaLabel: 'Khám phá tính năng',
  },
  {
    id: 'students',
    number: '02',
    badge: 'Mentor kèm 1-1',
    title: 'Mentor trực tiếp kèm 1-1 & sửa bài',
    subtitle:
      'Không còn tự học mơ hồ: Mentor theo sát tiến độ hàng tuần, chấm sửa chi tiết từng bài Speaking & Writing.',
    image: '/images/landing/card-students.jpg',
    href: '#dang-ky',
    ctaLabel: 'Nhận tư vấn 1-1',
  },
  {
    id: 'achievers',
    number: '03',
    badge: 'Cam kết trọn đời',
    title: 'Cam kết đầu ra trọn đời · 98% đạt aim',
    subtitle:
      'Lộ trình cá nhân hóa theo năng lực đầu vào, đồng hành và gia hạn học miễn phí đến khi bạn cầm chắc bằng.',
    image: '/images/landing/card-achievers.jpg',
    href: '#bang-vang',
    ctaLabel: 'Xem bảng vàng',
  },
  {
    id: 'mock-test',
    number: '04',
    badge: 'Kho 1.000+ đề thật',
    title: 'Kho 1.000+ đề APTIS & VSTEP chuẩn format',
    subtitle:
      'Luyện đề không giới hạn trên giao diện mô phỏng phòng thi máy của Bộ GD&ĐT và British Council.',
    image: '/images/landing/card-ai-lms.jpg',
    href: '#khoa-hoc',
    ctaLabel: 'Xem lộ trình học',
  },
]

export const COURSE_PROGRAMS: CourseProgram[] = [
  // VSTEP
  {
    id: 'vstep-b1',
    track: 'vstep',
    levelBadge: 'Chuẩn đầu ra Đại học',
    title: 'App Tự Học VSTEP B1',
    targetScore: 'B1 (4.0 – 5.5/10)',
    duration: 'Lộ trình 6–8 tuần',
    sessions: 'Học linh hoạt 24/7 trên App',
    highlight:
      'Xây lại nền tảng 4 kỹ năng cho người mất gốc với bài giảng ngắn gọn trên App và Mentor kèm sát 1-1.',
    features: [
      'Lộ trình cá nhân hóa theo trình độ đầu vào & ngày thi',
      'Mở khóa kho 1.000+ đề VSTEP & APTIS có giải thích chi tiết',
      'Mentor trực tiếp chấm chữa Speaking & Writing 1-1 hàng tuần',
      'Cam kết đầu ra B1 trọn đời bằng hợp đồng rõ ràng',
    ],
  },
  {
    id: 'vstep-b2',
    track: 'vstep',
    levelBadge: 'Phổ biến nhất',
    title: 'App Tự Học VSTEP B2',
    targetScore: 'B2 (6.0 – 8.0/10)',
    duration: 'Lộ trình 8–10 tuần',
    sessions: 'Học mọi lúc · Mentor 1-1',
    highlight:
      'Tối ưu cho sinh viên, học viên Cao học và người đi làm bận rộn cần bằng B2 chắc chắn ngay lần thi đầu.',
    features: [
      'Học mọi lúc mọi nơi trên điện thoại & máy tính',
      'Chuyên sâu khung bài nói Part 2–3 & Writing Essay ăn điểm',
      'Mentor kèm trực tiếp 1-1, nhắc tiến độ & sửa lỗi chi tiết',
      'Cam kết đầu ra B2 trọn đời, gia hạn App miễn phí tới khi đậu',
    ],
    popular: true,
  },
  {
    id: 'vstep-c1',
    track: 'vstep',
    levelBadge: 'Chuyên sâu nâng cao',
    title: 'App Tự Học VSTEP C1',
    targetScore: 'C1 (8.5 – 10/10)',
    duration: 'Lộ trình 10–12 tuần',
    sessions: 'Chuyên sâu 1-1 · Full kho đề',
    highlight:
      'Nâng cấp lập luận học thuật, từ vựng C1 tự nhiên và luyện đề cường độ cao cùng Mentor chuyên môn.',
    features: [
      'Lộ trình cá nhân hóa tối ưu từng kỹ năng còn yếu',
      'Chấm sửa Essay & Speaking chuyên sâu từng tiêu chí C1',
      'Luyện không giới hạn bộ đề thi thử chuẩn máy tính Bộ GD&ĐT',
      'Cam kết đầu ra trọn đời, đồng hành sát sao tới ngày đi thi',
    ],
  },
  // APTIS ESOL
  {
    id: 'aptis-b1',
    track: 'aptis',
    levelBadge: 'Chuẩn đầu ra Đại học',
    title: 'App Tự Học APTIS B1',
    targetScore: 'APTIS B1 (110 – 149)',
    duration: 'Lộ trình 4–6 tuần',
    sessions: 'Học linh hoạt 24/7 trên App',
    highlight:
      'Nắm trọn 5 phần thi của Hội đồng Anh (Grammar & Vocabulary + 4 kỹ năng) chỉ với 20–30 phút học mỗi ngày.',
    features: [
      'Học mọi lúc mọi nơi với bài học chia nhỏ dễ tiếp thu',
      'Trọn bộ kho 1.000+ đề APTIS & VSTEP cập nhật liên tục',
      'Mentor kèm 1-1 sửa trực tiếp Speaking Part 1–4 & Writing',
      'Cam kết đầu ra B1 trọn đời, không phát sinh chi phí',
    ],
  },
  {
    id: 'aptis-b2',
    track: 'aptis',
    levelBadge: 'Phổ biến nhất',
    title: 'App Tự Học APTIS B2',
    targetScore: 'APTIS B2 (150 – 179)',
    duration: 'Lộ trình 6–8 tuần',
    sessions: 'Học mọi lúc · Mentor 1-1',
    highlight:
      'Giải pháp tự học thông minh giúp sinh viên & người đi làm bứt phá bằng B2 British Council nhanh chóng.',
    features: [
      'Lộ trình cá nhân hóa bám sát mục tiêu điểm từng kỹ năng',
      'Luyện đề không giới hạn trong kho 1.000+ đề sát đề thi thật',
      'Mentor trực tiếp kèm 1-1 sửa Email, Club Chat & phản xạ nói',
      'Cam kết đầu ra B2 trọn đời đến khi nhận chứng chỉ',
    ],
    popular: true,
  },
  {
    id: 'aptis-c',
    track: 'aptis',
    levelBadge: 'Bứt phá Band C',
    title: 'App Tự Học APTIS Band C',
    targetScore: 'APTIS Band C (180 – 200)',
    duration: 'Lộ trình 8–10 tuần',
    sessions: 'Chuyên sâu 1-1 · Full kho đề',
    highlight:
      'Chinh phục Band C ở cả 4 kỹ năng theo tiêu chuẩn British Council với lộ trình chuyên sâu và Mentor riêng.',
    features: [
      'Lộ trình cá nhân hóa chuyên biệt cho mục tiêu Band C',
      'Sửa phát âm, cấu trúc học thuật & Formal Email 1-1 với Mentor',
      'Truy cập trọn bộ kho 1.000+ đề APTIS & VSTEP mới nhất',
      'Cam kết đầu ra trọn đời, đồng hành xuyên suốt tới ngày thi',
    ],
  },
]

export const STUDENT_ACHIEVERS: AchieverItem[] = [
  {
    id: '1',
    exam: 'APTIS',
    score: 'APTIS B2 (168/200)',
    fromScore: 'Đầu vào A2',
    quote:
      'Lịch học ở trường dày nên mình chọn tự học qua App lúc rảnh. Kho 1.000+ đề làm mỏi tay, cứ làm xong bài nói hay bài viết là có Mentor kèm 1-1 sửa siêu kỹ!',
  },
  {
    id: '2',
    exam: 'VSTEP',
    score: 'VSTEP B2 (7.5/10)',
    fromScore: 'Đầu vào A2',
    quote:
      'Đi làm cả ngày không đi học trung tâm được, may có App học mọi lúc mọi nơi và lộ trình cá nhân hóa sẵn từng ngày. Mình đạt 7.5 VSTEP ngay lần thi đầu.',
  },
  {
    id: '3',
    exam: 'APTIS',
    score: 'APTIS B1 (142/200)',
    fromScore: 'Mất gốc cơ bản',
    quote:
      'Điểm mình yên tâm nhất là cam kết đầu ra trọn đời và Mentor nhắc học rất có tâm. Làm quen giao diện đề trên App xong vào phòng thi thật cực kỳ tự tin.',
  },
  {
    id: '4',
    exam: 'VSTEP',
    score: 'VSTEP C1 (8.5/10)',
    fromScore: 'Đầu vào B1',
    quote:
      'Kho đề trên App sát đề thi thật đến 90%, có lời giải chi tiết rõ ràng. Nhờ Mentor kèm 1-1 sửa từng luận điểm Writing nên mình chạm được mốc C1.',
  },
]

export const STATS = [
  { value: '1.000+', label: 'Kho đề APTIS & VSTEP' },
  { value: '4.200+', label: 'Học viên đạt chứng chỉ' },
  { value: '1 kèm 1', label: 'Mentor trực tiếp đồng hành' },
  { value: 'Trọn đời', label: 'Cam kết đầu ra rõ ràng' },
]
