export type MatchingSideItem = {
  type: 'text' | 'image'
  text?: string
  subtext?: string
  imageUrl?: string
  imageAlt?: string
  audioText?: string
}

export type MatchingPair = {
  id: string
  left: MatchingSideItem
  right: MatchingSideItem
}

export type MatchingQuestion = {
  id: string
  mode: 'text-to-text' | 'text-to-image'
  badge: string
  title: string
  instruction: string
  pairs: MatchingPair[]
}

export const MATCHING_QUESTIONS: MatchingQuestion[] = [
  {
    id: 'q1-text-to-text-basic',
    mode: 'text-to-text',
    badge: 'Text → Text',
    title: 'Nối từ tiếng Anh với nghĩa tiếng Việt',
    instruction: 'Chọn một thẻ bên trái rồi bấm (hoặc kéo thả) vào thẻ nghĩa tương ứng bên phải.',
    pairs: [
      {
        id: 'p1',
        left: { type: 'text', text: 'Book', subtext: '/bʊk/', audioText: 'Book' },
        right: { type: 'text', text: 'Quyển sách' },
      },
      {
        id: 'p2',
        left: { type: 'text', text: 'Pen', subtext: '/pen/', audioText: 'Pen' },
        right: { type: 'text', text: 'Cây bút' },
      },
      {
        id: 'p3',
        left: { type: 'text', text: 'Notebook', subtext: '/ˈnəʊt.bʊk/', audioText: 'Notebook' },
        right: { type: 'text', text: 'Quyển vở ghi chép' },
      },
      {
        id: 'p4',
        left: { type: 'text', text: 'Dictionary', subtext: '/ˈdɪk.ʃən.ər.i/', audioText: 'Dictionary' },
        right: { type: 'text', text: 'Từ điển' },
      },
      {
        id: 'p5',
        left: { type: 'text', text: 'Homework', subtext: '/ˈhəʊm.wɜːk/', audioText: 'Homework' },
        right: { type: 'text', text: 'Bài tập về nhà' },
      },
    ],
  },
  {
    id: 'q2-text-to-image-study',
    mode: 'text-to-image',
    badge: 'Text → Image',
    title: 'Nối từ vựng với hình ảnh tương ứng',
    instruction: 'Chọn từ tiếng Anh ở cột trái và nối với hình ảnh minh họa đúng ở cột phải.',
    pairs: [
      {
        id: 'img1',
        left: { type: 'text', text: 'Book', subtext: '/bʊk/', audioText: 'Book' },
        right: { type: 'image', imageUrl: '/images/matching/book.svg', imageAlt: 'Book' },
      },
      {
        id: 'img2',
        left: { type: 'text', text: 'Pen', subtext: '/pen/', audioText: 'Pen' },
        right: { type: 'image', imageUrl: '/images/matching/pen.svg', imageAlt: 'Pen' },
      },
      {
        id: 'img3',
        left: { type: 'text', text: 'Laptop', subtext: '/ˈlæp.tɒp/', audioText: 'Laptop' },
        right: { type: 'image', imageUrl: '/images/matching/laptop.svg', imageAlt: 'Laptop' },
      },
      {
        id: 'img4',
        left: { type: 'text', text: 'Headphones', subtext: '/ˈhed.fəʊnz/', audioText: 'Headphones' },
        right: {
          type: 'image',
          imageUrl: '/images/matching/headphones.svg',
          imageAlt: 'Headphones',
        },
      },
      {
        id: 'img5',
        left: { type: 'text', text: 'Backpack', subtext: '/ˈbæk.pæk/', audioText: 'Backpack' },
        right: { type: 'image', imageUrl: '/images/matching/backpack.svg', imageAlt: 'Backpack' },
      },
    ],
  },
  {
    id: 'q3-text-to-text-vstep-aptis',
    mode: 'text-to-text',
    badge: 'Text → Text',
    title: 'Nối cụm từ giao tiếp VSTEP & APTIS',
    instruction: 'Ghép các cụm từ tiếng Anh thông dụng trong bài thi VSTEP/APTIS với nghĩa tiếng Việt.',
    pairs: [
      {
        id: 'va1',
        left: { type: 'text', text: 'Free time', audioText: 'Free time' },
        right: { type: 'text', text: 'Thời gian rảnh' },
      },
      {
        id: 'va2',
        left: { type: 'text', text: 'Public transport', audioText: 'Public transport' },
        right: { type: 'text', text: 'Phương tiện công cộng' },
      },
      {
        id: 'va3',
        left: { type: 'text', text: 'Take a break', audioText: 'Take a break' },
        right: { type: 'text', text: 'Nghỉ giải lao' },
      },
      {
        id: 'va4',
        left: { type: 'text', text: 'Make a decision', audioText: 'Make a decision' },
        right: { type: 'text', text: 'Đưa ra quyết định' },
      },
      {
        id: 'va5',
        left: { type: 'text', text: 'Keep in touch', audioText: 'Keep in touch' },
        right: { type: 'text', text: 'Giữ liên lạc' },
      },
    ],
  },
  {
    id: 'q4-text-to-image-daily',
    mode: 'text-to-image',
    badge: 'Text → Image',
    title: 'Nối từ vựng đời sống & du lịch với hình ảnh',
    instruction: 'Chọn cụm từ bên trái và nối với hình ảnh phù hợp ở cột bên phải.',
    pairs: [
      {
        id: 'd1',
        left: { type: 'text', text: 'Alarm clock', subtext: '/əˈlɑːm klɒk/', audioText: 'Alarm clock' },
        right: { type: 'image', imageUrl: '/images/matching/clock.svg', imageAlt: 'Alarm clock' },
      },
      {
        id: 'd2',
        left: { type: 'text', text: 'Coffee cup', subtext: '/ˈkɒf.i kʌp/', audioText: 'Coffee cup' },
        right: { type: 'image', imageUrl: '/images/matching/coffee.svg', imageAlt: 'Coffee cup' },
      },
      {
        id: 'd3',
        left: { type: 'text', text: 'Bicycle', subtext: '/ˈbaɪ.sɪ.kəl/', audioText: 'Bicycle' },
        right: { type: 'image', imageUrl: '/images/matching/bicycle.svg', imageAlt: 'Bicycle' },
      },
      {
        id: 'd4',
        left: { type: 'text', text: 'Passport', subtext: '/ˈpɑːs.pɔːt/', audioText: 'Passport' },
        right: { type: 'image', imageUrl: '/images/matching/passport.svg', imageAlt: 'Passport' },
      },
      {
        id: 'd5',
        left: { type: 'text', text: 'Umbrella', subtext: '/ʌmˈbrel.ə/', audioText: 'Umbrella' },
        right: { type: 'image', imageUrl: '/images/matching/umbrella.svg', imageAlt: 'Umbrella' },
      },
    ],
  },
]
