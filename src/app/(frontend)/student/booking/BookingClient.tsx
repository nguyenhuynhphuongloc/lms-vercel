'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  Trash2,
  X,
} from 'lucide-react'
import {
  BOOKING_BRANCHES,
  BOOKING_ROOMS,
  BOOKING_SERVICES,
  TARGET_BAND_OPTIONS,
  TIME_SLOTS,
  buildWeekDays,
  getInitialSeatsLeft,
  type BookingRecord,
} from './booking-data'

const STORAGE_KEY = 'student_center_bookings_v1'

export default function BookingClient({
  initialReferenceDate,
}: {
  initialReferenceDate: string
}) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(BOOKING_SERVICES[0].id)
  const [selectedBranchId, setSelectedBranchId] = useState<string>(BOOKING_BRANCHES[0].id)
  const [weekOffset, setWeekOffset] = useState<number>(0)
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0)
  const [selectedSlot, setSelectedSlot] = useState<{ roomId: string; timeSlot: string } | null>(
    null,
  )

  // Form đặt chỗ
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [targetBand, setTargetBand] = useState<string>(TARGET_BAND_OPTIONS[0])
  const [formError, setFormError] = useState<string | null>(null)

  // Lưu số chỗ đã đặt trong phiên + lịch sử đặt lịch của học viên
  const [bookedCounts, setBookedCounts] = useState<Record<string, number>>({})
  const [myBookings, setMyBookings] = useState<BookingRecord[]>([])
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null)

  const { days: weekDays, weekRangeLabel } = useMemo(
    () => buildWeekDays(weekOffset, initialReferenceDate),
    [weekOffset, initialReferenceDate],
  )

  const selectedService =
    BOOKING_SERVICES.find((s) => s.id === selectedServiceId) || BOOKING_SERVICES[0]
  const selectedBranch =
    BOOKING_BRANCHES.find((b) => b.id === selectedBranchId) || BOOKING_BRANCHES[0]
  const selectedDay = weekDays[selectedDayIdx] || weekDays[0]
  const selectedRoom = selectedSlot
    ? BOOKING_ROOMS.find((r) => r.id === selectedSlot.roomId) || null
    : null

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setMyBookings(parsed)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const getSlotKey = (branchId: string, isoDate: string, roomId: string, timeSlot: string) =>
    `${branchId}|${isoDate}|${roomId}|${timeSlot}`

  const getSeatsLeft = (roomId: string, timeSlot: string) => {
    const room = BOOKING_ROOMS.find((r) => r.id === roomId)
    if (!room) return 0
    const initial = getInitialSeatsLeft(
      selectedBranch.id,
      selectedDay.isoDate,
      room,
      timeSlot,
      selectedDayIdx,
    )
    const taken =
      bookedCounts[getSlotKey(selectedBranch.id, selectedDay.isoDate, roomId, timeSlot)] || 0
    return Math.max(0, initial - taken)
  }

  const handleSelectBranch = (branchId: string) => {
    setSelectedBranchId(branchId)
    setSelectedSlot(null)
    setFormError(null)
  }

  const handleSelectDay = (idx: number) => {
    setSelectedDayIdx(idx)
    setSelectedSlot(null)
    setFormError(null)
  }

  const handleChangeWeek = (delta: number) => {
    setWeekOffset((prev) => Math.max(0, Math.min(4, prev + delta)))
    setSelectedDayIdx(0)
    setSelectedSlot(null)
    setFormError(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedSlot || !selectedRoom) {
      setFormError('Vui lòng chọn một phòng và khung giờ ở bước 4.')
      return
    }
    if (!fullName.trim()) {
      setFormError('Vui lòng nhập họ và tên của bạn.')
      return
    }
    const cleanPhone = phone.replace(/\s+/g, '')
    if (!/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      setFormError('Vui lòng nhập số điện thoại hợp lệ (VD: 0912 345 678).')
      return
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Email chưa đúng định dạng.')
      return
    }

    const seatsNow = getSeatsLeft(selectedSlot.roomId, selectedSlot.timeSlot)
    if (seatsNow <= 0) {
      setFormError('Khung giờ này vừa hết chỗ. Vui lòng chọn khung giờ khác.')
      return
    }

    setFormError(null)

    const code = `IELTS-${Math.floor(1000 + Math.random() * 9000)}`
    const record: BookingRecord = {
      code,
      serviceName: selectedService.name,
      branchName: selectedBranch.name,
      dateLabel: selectedDay.fullDateVi,
      roomName: selectedRoom.name,
      timeSlot: selectedSlot.timeSlot,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      targetBand,
      createdAt: new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    const slotKey = getSlotKey(
      selectedBranch.id,
      selectedDay.isoDate,
      selectedSlot.roomId,
      selectedSlot.timeSlot,
    )
    setBookedCounts((prev) => ({
      ...prev,
      [slotKey]: (prev[slotKey] || 0) + 1,
    }))

    setMyBookings((prev) => {
      const next = [record, ...prev].slice(0, 10)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })

    setConfirmedBooking(record)
    setSelectedSlot(null)
  }

  const handleDeleteBooking = (code: string) => {
    setMyBookings((prev) => {
      const next = prev.filter((b) => b.code !== code)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-slate-900 font-sans">
      {/* ================= TOP HEADER ================= */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <img
              src="/images/logo.png"
              alt="IELTS The Tutors"
              className="h-9 sm:h-10 w-auto object-contain shrink-0"
            />
          </Link>

          {/* Navigation Links + Hotline */}
          <div className="flex items-center gap-5 lg:gap-7">
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <Link href="/student/speaking" className="hover:text-[#DC2626] transition">
                Khóa học
              </Link>
              <Link href="/student/booking" className="text-[#DC2626] font-semibold">
                Lịch khai giảng
              </Link>
              <Link href="/student/pronunciation" className="hover:text-[#DC2626] transition">
                Giáo viên
              </Link>
              <Link href="/student/chat" className="hover:text-[#DC2626] transition">
                Liên hệ
              </Link>
            </nav>

            <a
              href="tel:1900000000"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF4E7] hover:bg-[#FCEBD2] border border-[#F3DEC0] text-[#9A5B13] text-xs sm:text-sm font-semibold transition shrink-0"
            >
              <Phone className="w-3.5 h-3.5 hidden sm:inline" />
              <span>Hotline: [Số điện thoại]</span>
            </a>
          </div>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <div className="mb-7">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Đặt lịch tại trung tâm
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Chọn dịch vụ, chi nhánh, ngày và phòng còn trống. Trung tâm sẽ gọi xác nhận trong vòng 2
            giờ làm việc.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ================= LEFT COLUMN: 4 STEPS ================= */}
          <div className="lg:col-span-8 space-y-5">
            {/* STEP 1: Chọn dịch vụ */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4">1. Chọn dịch vụ</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {BOOKING_SERVICES.map((service) => {
                  const active = service.id === selectedServiceId
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setSelectedServiceId(service.id)}
                      className={`text-left rounded-xl p-4 border transition-all ${
                        active
                          ? 'border-[#DC2626] bg-[#FEF2F2] ring-1 ring-[#DC2626]/20 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <div
                        className={`font-bold text-sm ${
                          active ? 'text-[#DC2626]' : 'text-slate-900'
                        }`}
                      >
                        {service.name}
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                        {service.subtitle}
                      </p>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* STEP 2: Chọn chi nhánh */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4">2. Chọn chi nhánh</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {BOOKING_BRANCHES.map((branch) => {
                  const active = branch.id === selectedBranchId
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => handleSelectBranch(branch.id)}
                      className={`text-left rounded-xl p-4 border transition-all ${
                        active
                          ? 'border-[#DC2626] bg-[#FEF2F2] ring-1 ring-[#DC2626]/20 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            active ? 'text-[#DC2626]' : 'text-slate-400'
                          }`}
                        />
                        <div className="min-w-0">
                          <div
                            className={`font-bold text-sm ${
                              active ? 'text-[#DC2626]' : 'text-slate-900'
                            }`}
                          >
                            {branch.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 truncate">
                            {branch.address}
                          </div>
                          <div className="text-xs font-medium text-slate-600 mt-1.5">
                            {branch.roomCount} phòng
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* STEP 3: Chọn ngày */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-base font-bold text-slate-900">3. Chọn ngày</h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleChangeWeek(-1)}
                    disabled={weekOffset === 0}
                    className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    aria-label="Tuần trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-medium text-slate-500 min-w-[140px] text-center">
                    {weekRangeLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleChangeWeek(1)}
                    disabled={weekOffset >= 4}
                    className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    aria-label="Tuần sau"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, idx) => {
                  const active = idx === selectedDayIdx
                  return (
                    <button
                      key={day.isoDate}
                      type="button"
                      onClick={() => handleSelectDay(idx)}
                      className={`rounded-xl py-2.5 px-1.5 border text-center transition-all ${
                        active
                          ? 'bg-[#DC2626] border-[#DC2626] text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#DC2626]/50 hover:bg-red-50/40'
                      }`}
                    >
                      <div
                        className={`text-[11px] font-medium ${
                          active ? 'text-red-200' : 'text-slate-500'
                        }`}
                      >
                        {day.shortWeekday}
                      </div>
                      <div className="text-xs sm:text-sm font-bold mt-0.5">{day.dayMonth}</div>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* STEP 4: Chọn phòng và giờ */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-base font-bold text-slate-900">4. Chọn phòng và giờ</h2>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded border border-red-200 bg-white inline-block" />
                    Còn chỗ
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-[#DC2626] inline-block" />
                    Đang chọn
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-slate-200 inline-block" />
                    Hết chỗ
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto pb-2 -mx-1 px-1">
                <div className="min-w-[680px]">
                  {/* Table header */}
                  <div className="grid grid-cols-[180px_repeat(6,minmax(78px,1fr))] gap-2.5 items-center pb-2.5 border-b border-slate-100 text-xs font-semibold text-slate-500">
                    <div className="truncate">Phòng · {selectedBranch.name}</div>
                    {TIME_SLOTS.map((slot) => (
                      <div key={slot} className="text-center text-slate-700 font-bold">
                        {slot}
                      </div>
                    ))}
                  </div>

                  {/* Room rows */}
                  <div className="divide-y divide-slate-100">
                    {BOOKING_ROOMS.map((room) => {
                      const isRecommended = selectedService.recommendedRoomType === room.type
                      return (
                        <div
                          key={room.id}
                          className="grid grid-cols-[180px_repeat(6,minmax(78px,1fr))] gap-2.5 items-center py-3"
                        >
                          <div className="pr-2">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-slate-900 leading-tight">
                                {room.name}
                              </span>
                              {isRecommended && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-[#DC2626] shrink-0"
                                  title="Phù hợp dịch vụ đang chọn"
                                />
                              )}
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">{room.meta}</div>
                          </div>

                          {TIME_SLOTS.map((timeSlot) => {
                            const seats = getSeatsLeft(room.id, timeSlot)
                            const isSelected =
                              selectedSlot?.roomId === room.id &&
                              selectedSlot?.timeSlot === timeSlot
                            const isFull = seats <= 0

                            return (
                              <button
                                key={timeSlot}
                                type="button"
                                disabled={isFull}
                                onClick={() => {
                                  setSelectedSlot({ roomId: room.id, timeSlot })
                                  setFormError(null)
                                }}
                                className={`h-11 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center px-1.5 ${
                                  isFull
                                    ? 'bg-slate-200/75 border-slate-200 text-slate-400 cursor-not-allowed'
                                    : isSelected
                                      ? 'bg-[#DC2626] border-[#DC2626] text-white shadow-sm'
                                      : 'bg-white border-red-200/90 text-[#DC2626] hover:bg-[#FEF2F2] hover:border-[#DC2626]/60'
                                }`}
                              >
                                {isFull
                                  ? 'Hết chỗ'
                                  : room.type === 'consult'
                                    ? isSelected
                                      ? 'Đã chọn'
                                      : 'Trống'
                                    : `Còn ${seats} chỗ`}
                              </button>
                            )
                          })}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Lịch đã đặt của học viên (hiển thị sau khi đặt ít nhất 1 lịch) */}
            {myBookings.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <CalendarCheck2 className="w-5 h-5 text-[#DC2626]" />
                    <h2 className="text-base font-bold text-slate-900">
                      Lịch hẹn đã đặt của bạn ({myBookings.length})
                    </h2>
                  </div>
                </div>
                <div className="space-y-3">
                  {myBookings.map((item) => (
                    <div
                      key={item.code}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FEF2F2] text-[#DC2626] border border-red-200">
                            {item.code}
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            {item.serviceName}
                          </span>
                          <span className="text-xs text-slate-500">· {item.branchName}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {item.timeSlot} · {item.dateLabel}
                          </span>
                          <span>{item.roomName}</span>
                          <span>
                            {item.fullName} ({item.phone})
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(item.code)}
                        className="self-start sm:self-center inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hủy lịch
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ================= RIGHT COLUMN: SUMMARY & FORM ================= */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6"
            >
              <h2 className="text-base font-bold text-slate-900 mb-4">Thông tin đặt chỗ</h2>

              {/* Summary Rows */}
              <div className="space-y-2.5 pb-4 border-b border-slate-100 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Dịch vụ</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {selectedService.name}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Chi nhánh</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {selectedBranch.name}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Ngày</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {selectedDay.fullDateVi}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Phòng</span>
                  <span
                    className={`font-semibold text-right ${
                      selectedRoom ? 'text-[#DC2626]' : 'text-slate-800'
                    }`}
                  >
                    {selectedRoom ? selectedRoom.name : 'Chưa chọn'}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Giờ</span>
                  <span
                    className={`font-semibold text-right ${
                      selectedSlot ? 'text-[#DC2626]' : 'text-slate-800'
                    }`}
                  >
                    {selectedSlot ? selectedSlot.timeSlot : 'Chưa chọn'}
                  </span>
                </div>
              </div>

              {/* Input Fields */}
              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value)
                      if (formError) setFormError(null)
                    }}
                    placeholder="Nguyễn Văn A"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626] focus:ring-2 focus:ring-red-100 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value)
                      if (formError) setFormError(null)
                    }}
                    placeholder="09xx xxx xxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626] focus:ring-2 focus:ring-red-100 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (formError) setFormError(null)
                    }}
                    placeholder="ban@email.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626] focus:ring-2 focus:ring-red-100 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Band mục tiêu
                  </label>
                  <select
                    value={targetBand}
                    onChange={(e) => setTargetBand(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#DC2626] focus:ring-2 focus:ring-red-100 transition cursor-pointer"
                  >
                    {TARGET_BAND_OPTIONS.map((band) => (
                      <option key={band} value={band}>
                        {band}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Notice / Error Box */}
                {(!selectedSlot || formError) && (
                  <div
                    className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                      formError && selectedSlot
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : 'bg-[#FDF4E7] border-[#F3DEC0] text-[#9A5B13]'
                    }`}
                  >
                    {formError || 'Vui lòng chọn một phòng và khung giờ ở bước 4.'}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition cursor-pointer"
                >
                  Xác nhận đặt chỗ
                </button>

                <p className="text-center text-xs text-slate-400">
                  Miễn phí hủy hoặc đổi lịch trước 24 giờ.
                </p>
              </div>
            </form>
          </aside>
        </div>
      </main>

      {/* ================= CONFIRMATION MODAL ================= */}
      {confirmedBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden">
            <div className="relative px-6 pt-7 pb-5 text-center bg-gradient-to-b from-red-50/80 to-white">
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center transition"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#DC2626] text-white flex items-center justify-center shadow-lg shadow-red-900/20 mb-3.5">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] border border-red-200 mb-2">
                Mã đặt chỗ: {confirmedBooking.code}
              </span>
              <h3 className="text-xl font-bold text-slate-900">Đặt lịch thành công!</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Trung tâm đã ghi nhận lịch hẹn và sẽ gọi xác nhận qua số{' '}
                <span className="font-semibold text-slate-700">{confirmedBooking.phone}</span> trong
                vòng 2 giờ làm việc.
              </p>
            </div>

            <div className="px-6 pb-6">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2 text-xs mb-5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Dịch vụ</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.serviceName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Chi nhánh</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.branchName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Thời gian</span>
                  <span className="font-semibold text-[#DC2626]">
                    {confirmedBooking.timeSlot} · {confirmedBooking.dateLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Phòng</span>
                  <span className="font-semibold text-slate-900">{confirmedBooking.roomName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Học viên</span>
                  <span className="font-semibold text-slate-900">{confirmedBooking.fullName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Band mục tiêu</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.targetBand}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="w-full py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-sm transition"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
