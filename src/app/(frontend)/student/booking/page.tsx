import type { Metadata } from 'next'
import BookingClient from './BookingClient'

export const metadata: Metadata = {
  title: 'Đặt lịch tại trung tâm | IELTS',
  description: 'Chọn dịch vụ, chi nhánh, ngày và phòng còn trống tại trung tâm IELTS.',
}

function getVietnamTodayIso(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const y = parts.find((p) => p.type === 'year')?.value || '2026'
  const m = parts.find((p) => p.type === 'month')?.value || '12'
  const d = parts.find((p) => p.type === 'day')?.value || '07'
  return `${y}-${m}-${d}`
}

export default function StudentBookingPage() {
  const todayIso = getVietnamTodayIso()
  return <BookingClient initialReferenceDate={todayIso} />
}
