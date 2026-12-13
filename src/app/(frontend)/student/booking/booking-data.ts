export type BookingService = {
  id: string
  name: string
  subtitle: string
  durationMinutes: number
  recommendedRoomType?: 'class' | 'exam' | 'consult'
}

export type BookingBranch = {
  id: string
  name: string
  address: string
  roomCount: number
}

export type BookingRoom = {
  id: string
  name: string
  meta: string
  capacity: number
  type: 'class' | 'exam' | 'consult'
}

export type BookingRecord = {
  code: string
  serviceName: string
  branchName: string
  dateLabel: string
  roomName: string
  timeSlot: string
  fullName: string
  phone: string
  email: string
  targetBand: string
  createdAt: string
}

export const BOOKING_SERVICES: BookingService[] = [
  {
    id: 'free-trial',
    name: 'Học thử miễn phí',
    subtitle: '90 phút · Trải nghiệm một buổi học IELTS',
    durationMinutes: 90,
    recommendedRoomType: 'class',
  },
  {
    id: 'mock-test',
    name: 'Thi thử IELTS',
    subtitle: '165 phút · 4 kỹ năng, có chấm band',
    durationMinutes: 165,
    recommendedRoomType: 'exam',
  },
  {
    id: 'roadmap-consult',
    name: 'Tư vấn lộ trình',
    subtitle: '30 phút · 1 kèm 1 với chuyên viên',
    durationMinutes: 30,
    recommendedRoomType: 'consult',
  },
]

export const BOOKING_BRANCHES: BookingBranch[] = [
  {
    id: 'q1',
    name: 'Chi nhánh Quận 1',
    address: '[Địa chỉ chi nhánh 1]',
    roomCount: 4,
  },
  {
    id: 'binh-thanh',
    name: 'Chi nhánh Bình Thạnh',
    address: '[Địa chỉ chi nhánh 2]',
    roomCount: 4,
  },
  {
    id: 'thu-duc',
    name: 'Chi nhánh Thủ Đức',
    address: '[Địa chỉ chi nhánh 3]',
    roomCount: 4,
  },
]

export const BOOKING_ROOMS: BookingRoom[] = [
  {
    id: 'cambridge',
    name: 'Phòng Cambridge',
    meta: 'Lớp học · 12 chỗ',
    capacity: 12,
    type: 'class',
  },
  {
    id: 'oxford',
    name: 'Phòng Oxford',
    meta: 'Lớp học · 12 chỗ',
    capacity: 12,
    type: 'class',
  },
  {
    id: 'exam-a',
    name: 'Phòng Thi thử A',
    meta: 'Phòng thi · 20 chỗ',
    capacity: 20,
    type: 'exam',
  },
  {
    id: 'consult-1',
    name: 'Phòng Tư vấn 1',
    meta: 'Tư vấn · 1 kèm 1',
    capacity: 1,
    type: 'consult',
  },
]

export const TIME_SLOTS = ['08:00', '09:30', '13:30', '15:00', '18:00', '19:30'] as const

export const TARGET_BAND_OPTIONS = [
  'Chưa xác định',
  'IELTS 5.0 - 5.5',
  'IELTS 6.0 - 6.5',
  'IELTS 7.0 - 7.5',
  'IELTS 8.0+',
] as const

export type WeekDayItem = {
  isoDate: string
  shortWeekday: string
  fullWeekday: string
  dayMonth: string
  fullDateVi: string
}

const SHORT_WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
const FULL_WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
]

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

export function buildWeekDays(weekOffset = 0, referenceIsoDate?: string): {
  days: WeekDayItem[]
  weekRangeLabel: string
} {
  // Bắt đầu từ Thứ Hai của tuần hiện tại + weekOffset * 7 ngày (tránh lệch múi giờ SSR/Client)
  let year: number
  let monthIndex: number
  let dayNum: number

  if (referenceIsoDate && /^\d{4}-\d{2}-\d{2}$/.test(referenceIsoDate)) {
    const [y, m, d] = referenceIsoDate.split('-').map(Number)
    year = y
    monthIndex = m - 1
    dayNum = d
  } else {
    const now = new Date()
    year = now.getFullYear()
    monthIndex = now.getMonth()
    dayNum = now.getDate()
  }

  const base = new Date(year, monthIndex, dayNum)
  const dayOfWeek = base.getDay() // 0 = CN, 1 = T2 ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(year, monthIndex, dayNum + diffToMonday + weekOffset * 7)

  const days: WeekDayItem[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const wd = d.getDay()
    const dd = pad2(d.getDate())
    const mm = pad2(d.getMonth() + 1)
    const yyyy = d.getFullYear()
    days.push({
      isoDate: `${yyyy}-${mm}-${dd}`,
      shortWeekday: SHORT_WEEKDAYS[wd],
      fullWeekday: FULL_WEEKDAYS[wd],
      dayMonth: `${dd}/${mm}`,
      fullDateVi: `${FULL_WEEKDAYS[wd]}, ${dd}/${mm}/${yyyy}`,
    })
  }

  const first = days[0]
  const last = days[6]
  const lastYear = last.isoDate.slice(0, 4)
  const weekRangeLabel = `Tuần ${first.dayMonth} – ${last.dayMonth}/${lastYear}`

  return { days, weekRangeLabel }
}

function hashSeed(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/**
 * Tạo số chỗ trống ổn định (deterministic) cho từng (chi nhánh, ngày, phòng, khung giờ)
 * Khung 08:00 và 19:30 thường hết chỗ giống lịch thực tế ở trung tâm.
 */
export function getInitialSeatsLeft(
  branchId: string,
  isoDate: string,
  room: BookingRoom,
  timeSlot: string,
  dayIndex: number,
): number {
  // Ngày đầu tiên của chi nhánh Q1 mô phỏng giống layout mẫu
  if (branchId === 'q1' && dayIndex === 0) {
    if (timeSlot === '08:00' || timeSlot === '19:30') return 0
    if (room.id === 'cambridge') {
      const map: Record<string, number> = { '09:30': 5, '13:30': 10, '15:00': 6, '18:00': 11 }
      return map[timeSlot] ?? 5
    }
    if (room.id === 'oxford') {
      const map: Record<string, number> = { '09:30': 5, '13:30': 10, '15:00': 6, '18:00': 11 }
      return map[timeSlot] ?? 5
    }
    if (room.id === 'exam-a') {
      const map: Record<string, number> = { '09:30': 13, '13:30': 6, '15:00': 14, '18:00': 7 }
      return map[timeSlot] ?? 8
    }
    if (room.id === 'consult-1') {
      return 1
    }
  }

  const seed = hashSeed(`${branchId}|${isoDate}|${room.id}|${timeSlot}`)

  if (room.type === 'consult') {
    if (timeSlot === '08:00' && seed % 3 !== 0) return 0
    if (timeSlot === '19:30' && seed % 2 === 0) return 0
    return seed % 5 === 0 ? 0 : 1
  }

  if (timeSlot === '08:00' || timeSlot === '19:30') {
    return seed % 3 === 0 ? (seed % Math.min(5, room.capacity)) + 1 : 0
  }

  if (seed % 7 === 0) return 0
  const maxShow = Math.max(2, room.capacity - 1)
  return (seed % maxShow) + 1
}
