'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Headphones,
  Lock,
  Mail,
  Menu,
  Phone,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { COURSE_PROGRAMS } from './landing-data'

// Cập nhật thông tin liên hệ thật của trung tâm tại đây
const CONTACT_LINKS = {
  hotlineDisplay: '0907345178',
  hotlineHref: 'tel:0907345178',
  zaloHref: 'https://zalo.me/1204609243683416560',
  messengerHref: 'https://ieltsthetutors.edu.vn/chuyen-tiep-messages-ielts-the-tutors',
  email: 'meandyourstutor@gmail.com',
}

const PARTNER_ROW_1 = [
  { name: 'ĐH Khoa học Tự nhiên ĐHQG-HCM', logo: '/images/landing/partners/hcmus.png' },
  { name: 'ĐH Kinh tế - Tài chính TP.HCM (UEF)', logo: '/images/landing/partners/uef.png' },
  { name: 'ĐH Ngoại ngữ - Tin học TP.HCM (HUFLIT)', logo: '/images/landing/partners/huflit.png' },
  { name: 'ĐH Kinh tế Quốc dân (NEU)', logo: '/images/landing/partners/neu.png' },
  { name: 'ĐH Quốc tế ĐHQG-HCM (IU)', logo: '/images/landing/partners/hcmiu.png' },
  { name: 'ĐH Ngoại thương (FTU)', logo: '/images/landing/partners/ftu.png' },
  { name: 'ĐH Sư phạm Kỹ thuật TP.HCM (HCMUTE)', logo: '/images/landing/partners/hcmute.png' },
  { name: 'ĐH Sư phạm TP.HCM (HCMUE)', logo: '/images/landing/partners/hcmue.png' },
  { name: 'ĐH Quốc gia TP.HCM (VNU-HCM)', logo: '/images/landing/partners/vnuhcm.png' },
]

const PARTNER_ROW_2 = [
  { name: 'THPT Chuyên Hà Nội - Amsterdam', logo: '/images/landing/partners/hanoi-ams.png' },
  { name: 'IDP Education', logo: '/images/landing/partners/idp.png' },
  { name: 'British Council', logo: '/images/landing/partners/british-council.png' },
  { name: 'TEDx', logo: '/images/landing/partners/tedx.png' },
  { name: 'ĐH KHXH&NV ĐHQG-HCM (USSH)', logo: '/images/landing/partners/ussh.png' },
  { name: 'ĐH Kinh tế - Luật ĐHQG-HCM (UEL)', logo: '/images/landing/partners/uel.png' },
  { name: 'ĐH Kinh tế ĐHQGHN (UEB)', logo: '/images/landing/partners/ueb.png' },
  { name: 'ĐH Thương mại (TMU)', logo: '/images/landing/partners/tmu.png' },
  { name: 'ĐH Tài chính - Ngân hàng Hà Nội (FBU)', logo: '/images/landing/partners/fbu.png' },
]

const PAIN_POINTS = [
  {
    id: 'quality' as const,
    tabLabel: 'Lo lắng về chất lượng của các khóa học cấp tốc?',
    tabColor: 'bg-[#F5A623] hover:bg-[#E49615]',
    activeRing: 'ring-[#F5A623]/35',
    description:
      'Bạn e ngại học cấp tốc sẽ bị nhồi nhét kiến thức, học vẹt mẹo mà không vững nền tảng? Lộ trình tự học APTIS / VSTEP qua App được cá nhân hóa đúng trình độ đầu vào, kết hợp Mentor trực tiếp kèm 1–1 chấm sửa chi tiết từng bài Nói & Viết để bạn tiến bộ thực chất.',
  },
  {
    id: 'urgent' as const,
    tabLabel: 'Cần chứng chỉ APTIS / VSTEP gấp?',
    tabColor: 'bg-[#3DA5C4] hover:bg-[#2F93B1]',
    activeRing: 'ring-[#3DA5C4]/35',
    description:
      'Bạn cần bằng APTIS / VSTEP để kịp xét tốt nghiệp đại học, thi cao học, công chức hoặc phục vụ công việc? Một lộ trình phù hợp với trình độ hiện tại cùng kho 1.000+ đề sát đề thật sẽ giúp bạn tập trung vào đúng kiến thức và kỹ năng cần cải thiện trong quỹ thời gian còn lại.',
  },
  {
    id: 'plateau' as const,
    tabLabel: 'Học lâu nhưng chưa tăng band điểm?',
    tabColor: 'bg-[#FA4B4B] hover:bg-[#E53939]',
    activeRing: 'ring-[#FA4B4B]/35',
    description:
      'Bạn đã tự học hoặc tham gia các khóa luyện thi nhưng kết quả vẫn chưa như mong muốn? Việc xác định đúng nguyên nhân mất điểm ở từng kỹ năng và được Mentor 1–1 hướng dẫn sửa lỗi chi tiết sẽ giúp bạn tránh lặp lại sai lầm trong quá trình ôn luyện.',
  },
]

function PainPointIllustration({ type }: { type: 'quality' | 'urgent' | 'plateau' }) {
  if (type === 'urgent') {
    return (
      <svg
        viewBox="0 0 260 200"
        className="w-full max-w-[240px] h-auto select-none"
        aria-hidden="true"
      >
        {/* Đường mặt đất */}
        <line x1="20" y1="176" x2="240" y2="176" stroke="#E5E7EB" strokeWidth="2" />
        {/* Lá trang trí mờ bên phải */}
        <path d="M196 176 C200 148 214 134 226 128 C222 148 214 164 206 176 Z" fill="#F1F5F9" />
        <path d="M204 176 C214 156 226 150 236 146 C230 162 222 170 212 176 Z" fill="#E2E8F0" />
        {/* Chuông đồng hồ báo thức */}
        <circle cx="88" cy="42" r="14" fill="#E2E8F0" />
        <circle cx="152" cy="42" r="14" fill="#E2E8F0" />
        <rect x="114" y="24" width="12" height="10" rx="4" fill="#CBD5E1" />
        {/* Chân đồng hồ */}
        <line x1="86" y1="158" x2="72" y2="175" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
        <line x1="154" y1="158" x2="168" y2="175" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
        {/* Thân đồng hồ tròn lớn màu đỏ crimson */}
        <circle cx="120" cy="104" r="64" fill="#E2E8F0" />
        <circle cx="120" cy="104" r="56" fill="#FFFFFF" />
        <circle cx="120" cy="104" r="49" fill="#E11D48" />
        {/* Vạch giờ */}
        <rect x="118.5" y="61" width="3" height="8" rx="1.5" fill="#FFFFFF" opacity="0.9" />
        <rect x="118.5" y="139" width="3" height="8" rx="1.5" fill="#FFFFFF" opacity="0.9" />
        <rect x="77" y="102.5" width="8" height="3" rx="1.5" fill="#FFFFFF" opacity="0.9" />
        <rect x="155" y="102.5" width="8" height="3" rx="1.5" fill="#FFFFFF" opacity="0.9" />
        {/* Kim đồng hồ */}
        <line x1="120" y1="104" x2="94" y2="108" stroke="#2E2E48" strokeWidth="5" strokeLinecap="round" />
        <line x1="120" y1="104" x2="144" y2="128" stroke="#2E2E48" strokeWidth="4" strokeLinecap="round" />
        <circle cx="120" cy="104" r="5" fill="#FFFFFF" stroke="#2E2E48" strokeWidth="2.5" />
        {/* Nhân vật ngồi bên phải chỉnh kim đồng hồ */}
        <circle cx="192" cy="104" r="10" fill="#F8C8B4" />
        <path d="M182 103 C182 94 198 92 202 102 C204 107 201 112 197 110 C193 102 186 102 182 103 Z" fill="#2E2E48" />
        {/* Áo vest */}
        <path d="M182 118 L202 118 L206 150 L178 150 Z" fill="#2E2E48" />
        {/* Tay vươn tới kim đồng hồ */}
        <path d="M184 126 L160 128 L146 126" stroke="#2E2E48" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="145" cy="126" r="3.5" fill="#F8C8B4" />
        {/* Chân ngồi */}
        <path d="M184 150 L166 156 L160 174" stroke="#2E2E48" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M196 150 L182 162 L180 174" stroke="#3F3F5E" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* Giày */}
        <ellipse cx="157" cy="175" rx="6" ry="3" fill="#1E1E2E" />
        <ellipse cx="177" cy="175" rx="6" ry="3" fill="#1E1E2E" />
      </svg>
    )
  }

  if (type === 'quality') {
    return (
      <svg
        viewBox="0 0 260 200"
        className="w-full max-w-[240px] h-auto select-none"
        aria-hidden="true"
      >
        <line x1="20" y1="176" x2="240" y2="176" stroke="#E5E7EB" strokeWidth="2" />
        {/* Bảng checklist nền sáng */}
        <rect x="78" y="48" width="104" height="114" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="94" y="68" width="18" height="18" rx="5" fill="#FDE68A" />
        <rect x="120" y="72" width="46" height="5" rx="2.5" fill="#CBD5E1" />
        <rect x="120" y="81" width="32" height="4" rx="2" fill="#E2E8F0" />
        <rect x="94" y="98" width="18" height="18" rx="5" fill="#FDA4AF" />
        <rect x="120" y="102" width="46" height="5" rx="2.5" fill="#CBD5E1" />
        <rect x="120" y="111" width="36" height="4" rx="2" fill="#E2E8F0" />
        <rect x="94" y="128" width="18" height="18" rx="5" fill="#BAE6FD" />
        <rect x="120" y="132" width="44" height="5" rx="2.5" fill="#CBD5E1" />
        {/* Kính lúp màu hồng đỏ */}
        <circle cx="174" cy="48" r="14" fill="#FFF1F2" stroke="#F43F5E" strokeWidth="4" />
        <line x1="184" y1="58" x2="196" y2="70" stroke="#F43F5E" strokeWidth="4.5" strokeLinecap="round" />
        {/* Nhân vật đứng kiểm tra chất lượng */}
        <circle cx="130" cy="76" r="10" fill="#F8C8B4" />
        <path d="M120 75 C120 65 140 65 140 76 Z" fill="#2E2E48" />
        <path d="M120 90 L140 90 L144 128 L116 128 Z" fill="#2E2E48" />
        <path d="M122 96 L104 82" stroke="#2E2E48" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M138 96 L156 106" stroke="#2E2E48" strokeWidth="5.5" strokeLinecap="round" />
        <rect x="86" y="64" width="28" height="24" rx="6" fill="#FB7185" opacity="0.9" />
        <rect x="148" y="96" width="28" height="24" rx="6" fill="#FB7185" opacity="0.9" />
        <line x1="124" y1="128" x2="122" y2="174" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
        <line x1="136" y1="128" x2="138" y2="174" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 260 200"
      className="w-full max-w-[240px] h-auto select-none"
      aria-hidden="true"
    >
      <line x1="20" y1="176" x2="240" y2="176" stroke="#E5E7EB" strokeWidth="2" />
      {/* 3 cột tăng band B1 -> B2 -> C1 */}
      <rect x="52" y="132" width="38" height="44" rx="8" fill="#FEE2E2" />
      <text x="71" y="159" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626">
        B1
      </text>
      <rect x="108" y="102" width="38" height="74" rx="8" fill="#FECACA" />
      <text x="127" y="144" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B91C1C">
        B2
      </text>
      <rect x="164" y="66" width="42" height="110" rx="8" fill="#E11D48" />
      <text x="185" y="126" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
        C1
      </text>
      {/* Mũi tên tăng trưởng */}
      <path
        d="M54 114 Q112 88 182 42"
        stroke="#2E2E48"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="5 5"
        fill="none"
      />
      <path d="M172 40 L186 39 L182 53" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* Ngôi sao mục tiêu */}
      <circle cx="185" cy="40" r="10" fill="#FDE68A" opacity="0.6" />
    </svg>
  )
}

export default function LandingClient() {
  const [selectedTrack, setSelectedTrack] = useState<'vstep' | 'aptis'>('vstep')
  const [activePainPoint, setActivePainPoint] = useState(1)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showStickyBar, setShowStickyBar] = useState(true)
  const [videoModalOpen, setVideoModalOpen] = useState(false)

  // Quick consultation form
  const [leadName, setLeadName] = useState('')
  const [leadPhone, setLeadPhone] = useState('')
  const [leadGoal, setLeadGoal] = useState('')
  const [leadStudyMode, setLeadStudyMode] = useState('')
  const [leadNote, setLeadNote] = useState('')
  const [leadConsent, setLeadConsent] = useState(true)
  const [leadSubmitting, setLeadSubmitting] = useState(false)
  const [leadSubmitted, setLeadSubmitted] = useState(false)
  const [leadError, setLeadError] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const visibleCourses = COURSE_PROGRAMS.filter((c) => c.track === selectedTrack)

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (leadSubmitting) return

    if (!leadName.trim()) {
      setLeadError('Vui lòng nhập họ và tên của bạn.')
      return
    }
    const cleanPhone = leadPhone.replace(/[\s.-]/g, '')
    if (!/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      setLeadError('Vui lòng nhập số điện thoại hợp lệ (VD: 0912 345 678).')
      return
    }
    if (!leadConsent) {
      setLeadError('Vui lòng tích đồng ý để trung tâm liên hệ tư vấn cho bạn.')
      return
    }

    setLeadError(null)
    setLeadSubmitted(false)
    setLeadSubmitting(true)

    try {
      const res = await fetch('/consultation-api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: leadName.trim(),
          phone: cleanPhone,
          goal: leadGoal,
          studyMode: leadStudyMode,
          note: leadNote.trim(),
          consent: leadConsent,
          source: 'Landing Page',
        }),
      })

      const data = (await res.json().catch(() => null)) as { error?: string } | null
      if (!res.ok) {
        setLeadError(data?.error || 'Hệ thống gặp vấn đề. Vui lòng thử lại sau.')
        return
      }

      setLeadSubmitted(true)
      setLeadName('')
      setLeadPhone('')
      setLeadGoal('')
      setLeadStudyMode('')
      setLeadNote('')
    } catch {
      setLeadError('Hệ thống gặp vấn đề. Vui lòng thử lại sau.')
    } finally {
      setLeadSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAFAFB] text-gray-900 font-sans selection:bg-red-100 selection:text-red-900">
      {/* ================= STICKY NAVIGATION (TRẮNG ĐỎ ĐỒNG BỘ LOGO) ================= */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled || mobileMenuOpen
            ? 'bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-sm'
            : 'bg-white/90 backdrop-blur-sm border-b border-red-100/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-3">
          {/* Logo trực tiếp trên nền trắng sạch */}
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/images/logo.png"
              alt="IELTS The Tutors"
              className="h-9 sm:h-11 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-gray-700">
            <a href="#gioi-thieu" className="hover:text-red-600 transition">
              Giới thiệu
            </a>
            <a href="#khoa-hoc" className="hover:text-red-600 transition">
              Khóa VSTEP &amp; APTIS
            </a>
            <a href="#loi-the" className="hover:text-red-600 transition">
              Lợi thế đào tạo
            </a>
            <a href="#trai-nghiem-app" className="hover:text-red-600 transition">
              App học tập
            </a>
          </nav>

          {/* Right Action */}
          <div className="hidden sm:flex items-center">
            <a
              href="#dang-ky"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm shadow-red-600/20 transition"
            >
              <span>Đăng ký tư vấn</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center"
            aria-label="Mở menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 px-5 py-4 space-y-2.5 text-sm font-medium text-gray-700 shadow-lg">
            <a
              href="#gioi-thieu"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-red-600"
            >
              Giới thiệu
            </a>
            <a
              href="#khoa-hoc"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-red-600"
            >
              Khóa VSTEP &amp; APTIS
            </a>
            <a
              href="#loi-the"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-red-600"
            >
              Lợi thế đào tạo
            </a>
            <a
              href="#trai-nghiem-app"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-red-600"
            >
              App học tập
            </a>
            <div className="pt-2">
              <a
                href="#dang-ky"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-red-600 text-white font-bold shadow-sm block"
              >
                Đăng ký tư vấn
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ================= HERO SECTION (BENTO COLLAGE & FLOATING STATS) ================= */}
      <section
        id="gioi-thieu"
        className="relative overflow-hidden bg-gradient-to-b from-[#FDF5F5] via-[#FDF6F6] to-[#FEF8F8] text-gray-900 pt-24 sm:pt-28 lg:pt-32 pb-20 sm:pb-24 lg:pb-28"
      >
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Cột trái: Tiêu đề, mô tả & 2 nút hành động */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              <h1 className="text-[30px] sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.18] text-[#1E1E24]">
                Khóa tự học VSTEP &amp; APTIS
              </h1>

              <p className="text-xl sm:text-2xl lg:text-[28px] font-bold text-[#1E1E24] leading-[1.3]">
                Học đúng trọng tâm, chinh phục chứng chỉ mục tiêu
              </p>

              <p className="text-xs sm:text-[14.5px] text-gray-600 leading-[1.7] max-w-lg">
                Khóa tự học VSTEP &amp; APTIS qua App với lộ trình cá nhân hóa từ mất gốc đến B1,
                B2, C1, kho 1.000+ đề sát đề thật và Mentor trực tiếp kèm 1–1. Tập trung cải thiện
                kỹ năng còn yếu, tối ưu thời gian luyện thi và cam kết đầu ra trọn đời.
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-3.5 pt-2">
                <a
                  href="#khoa-hoc"
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-[#D9192B] hover:bg-[#B91224] text-white text-xs sm:text-sm font-bold shadow-md shadow-red-600/20 transition"
                >
                  <span>Xem lộ trình học</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#dang-ky"
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-white hover:bg-red-50 text-[#D9192B] border border-[#D9192B]/60 hover:border-[#D9192B] text-xs sm:text-sm font-bold transition"
                >
                  <span>Test trình độ miễn phí</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Cột phải: Collage 3 ảnh + thẻ đỏ 08+ năm kinh nghiệm + nền chấm đỏ */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto w-full max-w-[490px] lg:ml-auto">
                {/* Lưới chấm đỏ trang trí góc dưới trái giống ảnh mẫu */}
                <div
                  className="pointer-events-none absolute left-2 sm:left-4 bottom-0 w-52 h-56 opacity-80"
                  style={{
                    backgroundImage: 'radial-gradient(#DC2626 1.35px, transparent 1.35px)',
                    backgroundSize: '14px 14px',
                  }}
                />

                <div className="relative z-10 grid grid-cols-12 gap-3.5 sm:gap-4 items-start">
                  {/* Ảnh trên trái: Banner Đánh giá năng lực VSTEP & APTIS */}
                  <div className="col-span-7">
                    <div className="rounded-3xl overflow-hidden shadow-lg shadow-gray-900/10 aspect-[1024/869] bg-white">
                      <img
                        src="/images/landing/hero-vstep-banner.jpg"
                        alt="Đánh giá năng lực VSTEP & APTIS - Tư vấn lộ trình phù hợp"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Ảnh trên phải: Mentor trực tiếp hướng dẫn học viên */}
                  <div className="col-span-5 pt-4 sm:pt-6">
                    <div className="rounded-2xl overflow-hidden shadow-md shadow-gray-900/10 aspect-[1/0.92] bg-white">
                      <img
                        src="/images/landing/hero-mentor.png"
                        alt="Mentor trực tiếp kèm 1-1 tại IELTS The Tutors"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  {/* Thẻ đỏ dưới trái: 08+ năm kinh nghiệm giảng dạy */}
                  <div className="col-span-5 flex justify-end pt-1">
                    <div className="w-full max-w-[144px] min-h-[144px] sm:min-h-[168px] rounded-2xl bg-[#DC2626] text-white px-4 py-5 flex flex-col items-center justify-center text-center shadow-lg shadow-red-600/25">
                      <div className="text-3xl sm:text-[34px] font-extrabold leading-none tracking-tight">
                        08+
                      </div>
                      <div className="text-[11px] sm:text-xs font-medium text-white/95 mt-2.5 leading-snug">
                        năm kinh nghiệm
                        <br />
                        giảng dạy
                      </div>
                    </div>
                  </div>

                  {/* Ảnh dưới phải: Học viên làm bài tập trung */}
                  <div className="col-span-7 -mt-3 sm:-mt-5">
                    <div className="rounded-3xl overflow-hidden shadow-lg shadow-gray-900/10 aspect-[1.06/1] bg-white border-4 border-[#FDF6F6]">
                      <img
                        src="/images/landing/hero-student.webp"
                        alt="Học viên luyện thi VSTEP & APTIS tại IELTS The Tutors"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FLOATING STATS RIBBON ================= */}
      <section className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14 mb-6 sm:mb-10">
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-900/8 border border-gray-100 px-6 sm:px-10 py-6 sm:py-7 grid grid-cols-2 sm:grid-cols-4 gap-y-5 gap-x-4 text-center">
          {[
            { value: '8Y+', label: 'Thành lập' },
            { value: '24+', label: 'Giảng viên' },
            { value: '5+', label: 'Chi nhánh' },
            { value: '5.000+', label: 'Học viên' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#D92D20] tracking-tight leading-none">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm font-medium text-gray-600 mt-2">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= COURSE ROADMAPS: VSTEP & APTIS ================= */}
      <section id="khoa-hoc" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold mb-3">
            <GraduationCap className="w-3.5 h-3.5 text-red-600" />
            Lộ trình tinh gọn theo mục tiêu
          </span>
          <h2 className="text-xl sm:text-3xl font-extrabold text-gray-950 tracking-tight">
            Chọn chứng chỉ bạn muốn chinh phục
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            Giáo trình biên soạn sát đề thi thật 2026, chia cấp độ rõ ràng giúp học đúng trọng tâm
            và đạt chuẩn đầu ra nhanh chóng.
          </p>

          {/* Track Toggle */}
          <div className="mt-5 sm:mt-6 w-full max-w-md mx-auto grid grid-cols-2 p-1 sm:p-1.5 rounded-2xl bg-white border border-gray-200 shadow-sm">
            <button
              type="button"
              onClick={() => setSelectedTrack('vstep')}
              className={`px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                selectedTrack === 'vstep'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-red-600'
              }`}
            >
              VSTEP (B1 – C1)
            </button>
            <button
              type="button"
              onClick={() => setSelectedTrack('aptis')}
              className={`px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                selectedTrack === 'aptis'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-red-600'
              }`}
            >
              APTIS ESOL (B1 – C)
            </button>
          </div>
        </div>

        {/* Course Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleCourses.map((course) => (
            <div
              key={course.id}
              className={`relative bg-white rounded-2xl p-6 flex flex-col transition-all ${
                course.popular
                  ? 'border-2 border-red-600 shadow-xl shadow-red-900/10'
                  : 'border border-gray-200/80 shadow-sm hover:border-red-300 hover:shadow-md'
              }`}
            >
              {course.popular && (
                <span className="absolute -top-3 right-5 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-sm">
                  ĐƯỢC CHỌN NHIỀU NHẤT
                </span>
              )}

              <div className="mb-4">
                <h3 className="text-xl font-extrabold text-gray-950">{course.title}</h3>
                <div className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-red-600">
                  <Target className="w-4 h-4" />
                  <span>Đầu ra: {course.targetScore}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-500 pb-4 mb-4 border-b border-gray-100">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-red-600" />
                  {course.duration}
                </span>
                <span>· {course.sessions}</span>
              </div>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-5">
                {course.highlight}
              </p>

              <ul className="space-y-2.5 text-sm text-gray-700 flex-1 mb-6">
                {course.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span className="text-xs sm:text-sm leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/student/booking"
                className={`w-full py-3 rounded-xl font-bold text-sm text-center inline-flex items-center justify-center gap-1.5 transition ${
                  course.popular
                    ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm'
                    : 'bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 hover:border-red-600'
                }`}
              >
                <span>Đăng ký học thử miễn phí</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ================= BẠN ĐANG CẦN BẰNG APTIS / VSTEP TRONG THỜI GIAN NGẮN? ================= */}
      <section
        id="loi-the"
        className="relative bg-white border-y border-gray-200/70 py-14 sm:py-20 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tiêu đề chính căn giữa */}
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#111827] tracking-tight leading-snug">
              Bạn đang cần bằng <span className="text-[#E11D2E]">APTIS / VSTEP</span> trong thời
              gian ngắn?
            </h2>
          </div>

          {/* 3 nút tab màu nổi bật giống mẫu */}
          <div className="mt-7 sm:mt-8 max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 items-stretch">
            {PAIN_POINTS.map((item, idx) => {
              const isActive = idx === activePainPoint
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePainPoint(idx)}
                  className={`px-4 py-3 sm:py-3.5 rounded-xl text-white font-bold text-xs sm:text-[13.5px] leading-snug text-center flex items-center justify-center transition-all duration-300 cursor-pointer ${item.tabColor} ${
                    isActive
                      ? `-translate-y-1 shadow-lg ring-4 ${item.activeRing}`
                      : 'opacity-90 hover:opacity-100 hover:-translate-y-0.5 shadow-sm'
                  }`}
                >
                  {item.tabLabel}
                </button>
              )
            })}
          </div>
        </div>

        {/* Carousel 3 thẻ (thẻ chính giữa nổi bật, 2 thẻ cạnh bên mờ nhẹ giống ảnh mẫu) */}
        {(() => {
          const prevIdx = (activePainPoint + PAIN_POINTS.length - 1) % PAIN_POINTS.length
          const nextIdx = (activePainPoint + 1) % PAIN_POINTS.length
          const prevItem = PAIN_POINTS[prevIdx]
          const currentItem = PAIN_POINTS[activePainPoint]
          const nextItem = PAIN_POINTS[nextIdx]

          return (
            <div className="relative mt-9 sm:mt-11">
              {/* Làm mờ nhẹ 2 mép ngoài trên màn hình lớn */}
              <div className="hidden xl:block pointer-events-none absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-white to-transparent z-10" />
              <div className="hidden xl:block pointer-events-none absolute inset-y-0 right-0 w-36 bg-gradient-to-l from-white to-transparent z-10" />

              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-stretch justify-center gap-6 lg:gap-8">
                {/* Thẻ xem trước bên trái (chỉ hiện trên màn rộng xl) */}
                <button
                  type="button"
                  onClick={() => setActivePainPoint(prevIdx)}
                  aria-label={prevItem.tabLabel}
                  className="hidden xl:grid grid-cols-12 gap-5 items-center w-[420px] shrink-0 -ml-[260px] rounded-2xl bg-white border border-gray-200/80 p-7 text-left opacity-35 hover:opacity-55 scale-[0.96] transition-all duration-300 cursor-pointer"
                >
                  <p className="col-span-6 text-xs text-gray-500 leading-relaxed line-clamp-5">
                    {prevItem.description}
                  </p>
                  <div className="col-span-6 flex justify-center">
                    <PainPointIllustration type={prevItem.id} />
                  </div>
                </button>

                {/* Thẻ chính giữa đang chọn */}
                <div className="w-full max-w-[780px] shrink-0 rounded-2xl bg-white border border-gray-200/85 shadow-[0_14px_44px_-14px_rgba(15,23,42,0.12)] px-6 sm:px-10 py-8 sm:py-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center transition-all duration-300">
                  <div className="md:col-span-7 space-y-3">
                    <p className="text-sm sm:text-[15.5px] text-gray-700 leading-[1.8]">
                      {currentItem.description}
                    </p>
                  </div>
                  <div className="md:col-span-5 flex items-center justify-center">
                    <PainPointIllustration type={currentItem.id} />
                  </div>
                </div>

                {/* Thẻ xem trước bên phải (chỉ hiện trên màn rộng xl) */}
                <button
                  type="button"
                  onClick={() => setActivePainPoint(nextIdx)}
                  aria-label={nextItem.tabLabel}
                  className="hidden xl:grid grid-cols-12 gap-5 items-center w-[420px] shrink-0 -mr-[260px] rounded-2xl bg-white border border-gray-200/80 p-7 text-left opacity-35 hover:opacity-55 scale-[0.96] transition-all duration-300 cursor-pointer"
                >
                  <p className="col-span-7 text-xs text-gray-500 leading-relaxed line-clamp-5">
                    {nextItem.description}
                  </p>
                  <div className="col-span-5 flex justify-center">
                    <PainPointIllustration type={nextItem.id} />
                  </div>
                </button>
              </div>

              {/* 3 chấm chỉ báo phân trang bên dưới */}
              <div className="flex items-center justify-center gap-2 mt-7">
                {PAIN_POINTS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePainPoint(idx)}
                    aria-label={`Chọn mục ${idx + 1}: ${item.tabLabel}`}
                    className={`rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activePainPoint
                        ? 'w-2.5 h-2.5 bg-[#E11D2E]'
                        : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          )
        })()}
      </section>

      {/* ================= TRẢI NGHIỆM APP HỌC TẬP (ĐIỆN THOẠI & LAPTOP) ================= */}
      <section id="trai-nghiem-app" className="bg-white border-b border-gray-200/80 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Cột trái: Nội dung mô tả */}
            <div className="lg:col-span-5 space-y-5">
              <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] text-red-600">
                TRẢI NGHIỆM APP HỌC TẬP THÔNG MINH
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-black text-gray-950 tracking-tight leading-[1.18]">
                Học Mọi Lúc Mọi Nơi - Tiện Lợi Trên Điện Thoại &amp; Laptop
              </h2>

              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Đồng bộ tự động tiến độ học tập giữa điện thoại và máy tính. Làm đề VSTEP &amp;
                APTIS mọi lúc rảnh rỗi và nhận phản hồi trực tiếp từ Mentor.
              </p>

              <div className="space-y-3.5 pt-1">
                {[
                  {
                    icon: Headphones,
                    title: 'Luyện 4 kỹ năng chuẩn format VSTEP & APTIS',
                    desc: 'Nghe, Nói, Đọc, Viết sát đề thi thật với hơn 1.000 đề cập nhật liên tục.',
                  },
                  {
                    icon: UserCheck,
                    title: 'Mentor trực tiếp sửa bài trong 24h',
                    desc: 'Gửi bài Viết & ghi âm bài Nói ngay trên App, Mentor chấm kỹ từng lỗi.',
                  },
                  {
                    icon: TrendingUp,
                    title: 'Thống kê tiến độ & điểm số hàng ngày',
                    desc: 'Biểu đồ trực quan theo dõi chuỗi ngày học và mức độ sẵn sàng đi thi.',
                  },
                ].map((feat) => {
                  const Icon = feat.icon
                  return (
                    <div key={feat.title} className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">{feat.title}</div>
                        <div className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                          {feat.desc}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pt-2">
                <a
                  href="#dang-ky"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-600/20 transition"
                >
                  <span>Đăng ký dùng thử App miễn phí</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Cột phải: Hình giới thiệu phần mềm học tập */}
            <div className="lg:col-span-7 flex items-center justify-center lg:justify-end">
              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                className="group relative w-full max-w-[640px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl shadow-red-900/15 border border-gray-200/80 bg-white cursor-pointer"
                aria-label="Xem chi tiết phần mềm học tập"
              >
                <img
                  src="/images/landing/app-showcase.jpg"
                  alt="OLMS - Phần mềm học tập độc quyền IELTS The Tutors"
                  className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ĐỐI TÁC CHIẾN LƯỢC CỦA IELTS THE TUTORS ================= */}
      <section
        id="doi-tac"
        className="relative bg-[#FAFAFB] border-b border-gray-200/70 py-12 sm:py-16 overflow-hidden"
      >
        <style>{`
          @keyframes partnerMarqueeLeft {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          @keyframes partnerMarqueeRight {
            0% { transform: translate3d(-50%, 0, 0); }
            100% { transform: translate3d(0, 0, 0); }
          }
          .partner-track-left {
            animation: partnerMarqueeLeft 42s linear infinite;
          }
          .partner-track-right {
            animation: partnerMarqueeRight 44s linear infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .partner-track-left,
            .partner-track-right {
              animation: none;
            }
          }
        `}</style>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10">
          <h2 className="text-xl sm:text-2xl lg:text-[30px] font-extrabold text-gray-950 tracking-tight text-center">
            Đối tác chiến lược của{' '}
            <span className="text-[#E11D2E]">IELTS THE TUTORS</span>
          </h2>
        </div>

        <div className="relative space-y-4 sm:space-y-5">
          {/* Hiệu ứng mờ dần hai mép trái/phải */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-[#FAFAFB] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-[#FAFAFB] to-transparent z-10" />

          {/* Hàng 1: Trượt sang trái */}
          <div className="group flex overflow-hidden py-1">
            <div className="partner-track-left group-hover:[animation-play-state:paused] flex items-center gap-4 sm:gap-5 pr-4 sm:pr-5 w-max">
              {[...PARTNER_ROW_1, ...PARTNER_ROW_1].map((partner, idx) => (
                <div
                  key={`row1-${partner.name}-${idx}`}
                  title={partner.name}
                  className="w-[168px] sm:w-[196px] lg:w-[208px] h-[78px] sm:h-[90px] lg:h-[96px] shrink-0 rounded-2xl bg-white border border-gray-100 shadow-[0_6px_22px_-6px_rgba(15,23,42,0.08)] flex items-center justify-center px-4 sm:px-5 py-3 hover:shadow-md hover:border-red-100 transition"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    loading="lazy"
                    className="h-11 sm:h-[52px] lg:h-[56px] max-w-[136px] sm:max-w-[154px] w-auto object-contain select-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Hàng 2: Trượt sang phải */}
          <div className="group flex overflow-hidden py-1">
            <div className="partner-track-right group-hover:[animation-play-state:paused] flex items-center gap-4 sm:gap-5 pr-4 sm:pr-5 w-max">
              {[...PARTNER_ROW_2, ...PARTNER_ROW_2].map((partner, idx) => (
                <div
                  key={`row2-${partner.name}-${idx}`}
                  title={partner.name}
                  className="w-[168px] sm:w-[196px] lg:w-[208px] h-[78px] sm:h-[90px] lg:h-[96px] shrink-0 rounded-2xl bg-white border border-gray-100 shadow-[0_6px_22px_-6px_rgba(15,23,42,0.08)] flex items-center justify-center px-4 sm:px-5 py-3 hover:shadow-md hover:border-red-100 transition"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    loading="lazy"
                    className="h-11 sm:h-[52px] lg:h-[56px] max-w-[136px] sm:max-w-[154px] w-auto object-contain select-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA / PLACEMENT TEST REGISTRATION (UNIFIED SPLIT CARD) ================= */}
      <section
        id="dang-ky"
        className="relative py-12 sm:py-16 bg-gradient-to-b from-[#FAFAFB] via-[#FFF6F6] to-[#FAFAFB]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl overflow-hidden shadow-2xl shadow-gray-900/10 border border-gray-200/80 bg-white grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* CỘT TRÁI: FORM ĐĂNG KÝ TƯ VẤN NGAY */}
            <div className="lg:col-span-6 bg-white p-6 sm:p-8 lg:px-10 lg:py-8 flex flex-col justify-center">
              <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div>
                    <h3 className="text-2xl sm:text-[28px] font-extrabold text-gray-950 tracking-tight">
                      Đăng ký tư vấn ngay!
                    </h3>
                    <div className="w-12 h-1 rounded-full bg-[#D9192B] mt-2" />
                    <p className="text-xs sm:text-sm text-gray-500 mt-2.5 leading-relaxed">
                      Điền thông tin bên dưới để nhận lịch test miễn phí &amp; lộ trình VSTEP /
                      APTIS
                    </p>
                  </div>

                  {/* Hàng 1: Họ và tên * | Số điện thoại * */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Họ và tên <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={leadName}
                          onChange={(e) => {
                            setLeadName(e.target.value)
                            if (leadError) setLeadError(null)
                          }}
                          placeholder="Họ và tên"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Số điện thoại <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="tel"
                          value={leadPhone}
                          onChange={(e) => {
                            setLeadPhone(e.target.value)
                            if (leadError) setLeadError(null)
                          }}
                          placeholder="Số điện thoại"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Hàng 2: Mục tiêu của bạn | Hình thức học mong muốn */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Mục tiêu của bạn
                      </label>
                      <div className="relative">
                        <Target className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={leadGoal}
                          onChange={(e) => setLeadGoal(e.target.value)}
                          className={`w-full appearance-none pl-10 pr-9 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition cursor-pointer ${
                            leadGoal ? 'text-gray-900' : 'text-gray-500'
                          }`}
                        >
                          <option value="">Mục tiêu của bạn</option>
                          <option value="VSTEP B1">VSTEP B1 (Chuẩn đầu ra Đại học)</option>
                          <option value="VSTEP B2">VSTEP B2 (Cao học / Công chức)</option>
                          <option value="VSTEP C1">VSTEP C1 (Học thuật nâng cao)</option>
                          <option value="APTIS ESOL B1">APTIS ESOL B1 (British Council)</option>
                          <option value="APTIS ESOL B2">APTIS ESOL B2 (British Council)</option>
                          <option value="APTIS ESOL Band C">APTIS ESOL Band C (Nâng cao)</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Hình thức học mong muốn
                      </label>
                      <div className="relative">
                        <BookOpen className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={leadStudyMode}
                          onChange={(e) => setLeadStudyMode(e.target.value)}
                          className={`w-full appearance-none pl-10 pr-9 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition cursor-pointer ${
                            leadStudyMode ? 'text-gray-900' : 'text-gray-500'
                          }`}
                        >
                          <option value="">Hình thức học mong muốn</option>
                          <option value="App tự học + Mentor kèm 1-1">
                            App tự học + Mentor kèm 1-1
                          </option>
                          <option value="App tự học lộ trình cấp tốc">
                            App tự học lộ trình cấp tốc
                          </option>
                          <option value="Luyện kho 1.000+ đề APTIS & VSTEP">
                            Luyện kho 1.000+ đề APTIS &amp; VSTEP
                          </option>
                          <option value="Tư vấn gói phù hợp nhất">
                            Tư vấn gói phù hợp nhất
                          </option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Hàng 3: Ghi chú */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                      Ghi chú
                    </label>
                    <textarea
                      rows={3}
                      value={leadNote}
                      onChange={(e) => setLeadNote(e.target.value)}
                      placeholder="Nhập câu hỏi/thắc mắc của bạn tại đây (trình độ hiện tại, mục đích học, ...)"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 resize-none transition"
                    />
                  </div>

                  {/* Xác nhận đồng ý tư vấn */}
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={leadConsent}
                      onChange={(e) => {
                        setLeadConsent(e.target.checked)
                        if (leadError) setLeadError(null)
                      }}
                      className="mt-0.5 w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-500 cursor-pointer accent-red-600"
                    />
                    <span className="text-xs text-gray-500 leading-relaxed">
                      Tôi đồng ý để trung tâm liên hệ tư vấn lộ trình học VSTEP / APTIS và thông
                      báo ưu đãi qua số điện thoại hoặc Zalo.
                    </span>
                  </label>

                  {leadError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 text-xs font-medium">
                      {leadError}
                    </div>
                  )}

                  {leadSubmitted && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Cảm ơn bạn! Chúng tôi sẽ liên hệ với bạn trong thời gian sớm nhất.</span>
                    </div>
                  )}

                  {/* Nút gửi yêu cầu đỏ gradient nổi bật */}
                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C8102E] via-[#DC1E31] to-[#E11D2E] hover:from-[#B10E28] hover:to-[#C8102E] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold text-sm sm:text-base shadow-lg shadow-red-600/25 flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <span>{leadSubmitting ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu'}</span>
                    {!leadSubmitting && <ArrowRight className="w-4 h-4" />}
                  </button>

                  {/* Dải cam kết bảo mật & uy tín */}
                  <div className="rounded-xl bg-gray-50 border border-gray-100 py-2.5 px-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                    <ShieldCheck className="w-4 h-4 text-[#D9192B] shrink-0" />
                    <span>Bảo mật thông tin · Đã có 12.500+ học viên đăng ký</span>
                  </div>
              </form>
            </div>

            {/* CỘT PHẢI: ẢNH BANNER TƯ VẤN MIỄN PHÍ KHỚP CHIỀU CAO FORM */}
            <div className="lg:col-span-6 relative bg-[#F7F8FA] border-t lg:border-t-0 lg:border-l border-gray-100 overflow-hidden">
              <img
                src="/images/landing/consult-banner.jpg"
                alt="Tư vấn miễn phí - Học đúng lộ trình tiến bộ vượt bậc"
                className="w-full aspect-square lg:aspect-auto lg:absolute lg:inset-0 lg:h-full object-cover object-[center_30%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER (4 CỘT NỀN TỐI CHUẨN THE TUTORS) ================= */}
      <footer
        className={`bg-[#26272B] text-gray-200 ${
          showStickyBar ? 'pb-20 sm:pb-16' : 'pb-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Cột 1: Logo trắng + Mô tả + Liên hệ + DMCA + Social */}
            <div className="lg:col-span-3 space-y-4">
              <Link href="/" className="inline-block">
                <img
                  src="/images/logo.png"
                  alt="IELTS The Tutors"
                  className="h-12 w-auto object-contain brightness-0 invert"
                />
              </Link>

              <p className="text-xs sm:text-[13px] text-gray-300 leading-relaxed">
                Hệ thống trung tâm đào tạo và luyện thi VSTEP &amp; APTIS chất lượng cao. Cam kết
                đầu ra trọn đời với phương pháp học tập linh hoạt, thông minh và hiệu quả!
              </p>

              <div className="space-y-2 pt-1 text-xs sm:text-[13px] text-gray-200">
                <a
                  href={CONTACT_LINKS.hotlineHref}
                  className="flex items-center gap-2.5 hover:text-white transition"
                >
                  <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{CONTACT_LINKS.hotlineDisplay}</span>
                </a>
                <a
                  href={`mailto:${CONTACT_LINKS.email}`}
                  className="flex items-center gap-2.5 hover:text-white transition break-all"
                >
                  <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{CONTACT_LINKS.email}</span>
                </a>
              </div>

              {/* Badge DMCA PROTECTED */}
              <div className="pt-1">
                <div className="inline-flex items-center rounded overflow-hidden text-[10px] font-bold tracking-wider border border-white/10 shadow-sm">
                  <span className="inline-flex items-center gap-1 bg-[#65B32E] text-white px-2 py-1">
                    <Lock className="w-3 h-3" />
                    DMCA
                  </span>
                  <span className="bg-[#1C1D20] text-gray-200 px-2 py-1">PROTECTED</span>
                </div>
              </div>

              {/* 4 nút tròn Mạng xã hội: Facebook, YouTube, Instagram, TikTok */}
              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href={CONTACT_LINKS.messengerHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center transition"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M13.5 21v-8.2h2.7l.4-3.2h-3.1V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
                  </svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center transition"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.2V8.8l5.2 3.2L10 15.2z" />
                  </svg>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center transition"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4a3.9 3.9 0 0 1-1.4-.9 3.9 3.9 0 0 1-.9-1.4c-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.9-.1zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-10.9a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z" />
                  </svg>
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center transition"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M19.3 6.3a4.6 4.6 0 0 1-3.1-3.3h-2.8v11.6a2.6 2.6 0 1 1-1.8-2.5V9.2a5.5 5.5 0 1 0 4.7 5.4V8.9a7.3 7.3 0 0 0 4.2 1.3V7.4a4.5 4.5 0 0 1-1.2-1.1z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Cột 2: Thông tin */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-bold text-white">Thông tin</h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-gray-300">
                <li>
                  <a href="#gioi-thieu" className="hover:text-white transition">
                    Giới thiệu
                  </a>
                </li>
                <li>
                  <a href="#dang-ky" className="hover:text-white transition">
                    Tuyển dụng
                  </a>
                </li>
                <li>
                  <a href="#dang-ky" className="hover:text-white transition">
                    Liên hệ
                  </a>
                </li>
                <li>
                  <Link href="/student/booking" className="hover:text-white transition">
                    Đăng ký thi VSTEP &amp; APTIS
                  </Link>
                </li>
                <li>
                  <a href="#dang-ky" className="hover:text-white transition">
                    Chính sách bảo mật
                  </a>
                </li>
              </ul>
            </div>

            {/* Cột 3: Khóa học */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-bold text-white">Khóa học</h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-gray-300">
                <li>
                  <a
                    href="#khoa-hoc"
                    onClick={() => setSelectedTrack('vstep')}
                    className="hover:text-white transition"
                  >
                    VSTEP cấp tốc (B1–B2)
                  </a>
                </li>
                <li>
                  <a
                    href="#khoa-hoc"
                    onClick={() => setSelectedTrack('vstep')}
                    className="hover:text-white transition"
                  >
                    VSTEP C1 học thuật
                  </a>
                </li>
                <li>
                  <a
                    href="#khoa-hoc"
                    onClick={() => setSelectedTrack('aptis')}
                    className="hover:text-white transition"
                  >
                    APTIS ESOL (B1–C)
                  </a>
                </li>
                <li>
                  <Link href="/student/booking" className="hover:text-white transition">
                    Luyện thi 1 kèm 1
                  </Link>
                </li>
              </ul>
            </div>

            {/* Cột 4: Chi nhánh (5 cơ sở TP. HCM) */}
            <div className="lg:col-span-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Chi nhánh</h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-gray-300 leading-relaxed list-disc pl-4 marker:text-gray-400">
                <li>Cơ sở 1: 04 Trần Văn Giáp, phường Phú Thạnh, TP. HCM (cũ: Q. Tân Phú)</li>
                <li>Cơ sở 2: 18 Thống Nhất, phường Phú Thọ Hòa, TP. HCM (cũ: Q. Tân Phú)</li>
                <li>
                  Cơ sở 3: 60/2A Ung Văn Khiêm, phường Thạnh Mỹ Tây, TP. HCM (cũ: Q. Bình Thạnh)
                </li>
                <li>Cơ sở 4: 85 Trần Minh Quyền, phường Vườn Lài, TP. HCM (cũ: Q. 10)</li>
                <li>
                  Cơ sở 5: 379 Nguyễn Trọng Tuyển, phường Tân Sơn Hòa, TP. HCM (cũ: Q. Tân Bình)
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright bottom line */}
          <div className="mt-10 pt-5 border-t border-white/10 text-center text-xs text-gray-300">
            CÔNG TY TNHH DỊCH VỤ GIÁO DỤC THE TUTORS | Copyright 2026 © IELTS The Tutors - All
            rights reserved
          </div>
        </div>
      </footer>

      {/* ================= CỤM NÚT TƯ VẤN NỔI BÊN PHẢI (MESSENGER, ZALO, ĐIỆN THOẠI) ================= */}
      <div
        className={`fixed right-3 sm:right-5 z-50 flex flex-col items-end gap-2 sm:gap-2.5 transition-all duration-300 ${
          showStickyBar ? 'bottom-[68px] sm:bottom-[68px]' : 'bottom-4 sm:bottom-5'
        }`}
      >
        {/* Nút Messenger / Message */}
        <a
          href={CONTACT_LINKS.messengerHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nhắn tin Messenger tư vấn"
          className="group flex items-center gap-2"
        >
          <span className="hidden sm:inline-block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none transition-all duration-200 px-3 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-semibold shadow-lg whitespace-nowrap">
            Nhắn Messenger
          </span>
          <span className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-[#0099FF] to-[#0057FF] text-white flex items-center justify-center shadow-lg shadow-blue-600/30 ring-2 ring-white hover:scale-110 active:scale-95 transition-transform">
            <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 fill-current" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.91 1.45 5.51 3.72 7.21V22l3.4-1.87c.91.25 1.88.39 2.88.39 5.52 0 10-4.14 10-9.27C22 6.14 17.52 2 12 2zm1.07 12.46-2.55-2.72-4.97 2.72 5.47-5.81 2.61 2.72 4.91-2.72-5.47 5.81z" />
            </svg>
            <span className="absolute top-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400 ring-2 ring-white" />
          </span>
        </a>

        {/* Nút Zalo */}
        <a
          href={CONTACT_LINKS.zaloHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nhắn Zalo tư vấn"
          className="group flex items-center gap-2"
        >
          <span className="hidden sm:inline-block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none transition-all duration-200 px-3 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-semibold shadow-lg whitespace-nowrap">
            Nhắn Zalo tư vấn
          </span>
          <span className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#0068FF] text-white flex items-center justify-center shadow-lg shadow-blue-600/30 ring-2 ring-white hover:scale-110 active:scale-95 transition-transform font-black text-[11px] sm:text-[13px] tracking-tight">
            Zalo
          </span>
        </a>

        {/* Nút Điện thoại / Hotline */}
        <a
          href={CONTACT_LINKS.hotlineHref}
          aria-label={`Gọi hotline ${CONTACT_LINKS.hotlineDisplay}`}
          className="group flex items-center gap-2"
        >
          <span className="hidden sm:inline-block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none transition-all duration-200 px-3 py-1.5 rounded-xl bg-red-700 text-white text-xs font-bold shadow-lg whitespace-nowrap">
            Hotline: {CONTACT_LINKS.hotlineDisplay}
          </span>
          <span className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-red-500 to-red-700 text-white flex items-center justify-center shadow-lg shadow-red-600/40 ring-2 ring-white hover:scale-110 active:scale-95 transition-transform">
            <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-30" />
            <Phone className="w-4 h-4 sm:w-5 sm:h-5 relative z-10" />
          </span>
        </a>
      </div>

      {/* ================= MODAL XEM DEMO PHẦN MỀM ================= */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                  <Play className="w-4 h-4 fill-current" />
                </span>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                    Giới thiệu phần mềm học tập VSTEP &amp; APTIS
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Học mọi lúc mọi nơi · Kho 1.000+ đề · Mentor kèm 1-1
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-600 flex items-center justify-center transition"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-gray-200">
                <img
                  src="/images/landing/app-showcase.jpg"
                  alt="Preview phần mềm học tập"
                  className="w-full h-auto object-cover"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-red-50/70 border border-red-100">
                  <div className="font-bold text-red-700">Bài tập tiện lợi</div>
                  <div className="text-gray-600 mt-0.5">
                    Luyện 15–30 phút/ngày ngay trên điện thoại &amp; laptop.
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
                  <div className="font-bold text-blue-700">Theo dõi tiến độ</div>
                  <div className="text-gray-600 mt-0.5">
                    Báo cáo chi tiết từng kỹ năng &amp; Mentor kèm 1-1.
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <div className="font-bold text-emerald-700">Kho 1.000+ đề</div>
                  <div className="text-gray-600 mt-0.5">
                    Mô phỏng sát kỳ thi thật VSTEP &amp; APTIS ESOL.
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Đóng lại
                </button>
                <a
                  href="#dang-ky"
                  onClick={() => setVideoModalOpen(false)}
                  className="w-full sm:w-auto text-center px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
                >
                  Đăng ký trải nghiệm miễn phí →
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= STICKY FOOTER BAR ĐỎ NỔI BẬT GẮN LIỀN DƯỚI CÙNG ================= */}
      {showStickyBar && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-gradient-to-r from-[#B91C1C] via-[#DC2626] to-[#B91C1C] border-t border-red-400/40 shadow-[0_-8px_28px_rgba(185,28,28,0.28)] pb-[env(safe-area-inset-bottom)]">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between sm:justify-center gap-2 sm:gap-5 relative">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <p className="text-[11px] sm:text-sm md:text-[15px] font-bold text-white leading-tight sm:truncate">
                <span className="sm:hidden">App VSTEP &amp; APTIS · 1.000+ đề · Mentor 1-1</span>
                <span className="hidden sm:inline">
                  App tự học VSTEP &amp; APTIS — Kho 1.000+ đề · Mentor kèm 1-1 · Cam kết đầu ra trọn đời
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/student/booking"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-white hover:bg-red-50 text-red-600 font-extrabold text-[11px] sm:text-sm shadow-sm transition shrink-0"
              >
                <span>Đăng ký ngay!</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => setShowStickyBar(false)}
                aria-label="Ẩn thanh thông báo"
                className="flex md:absolute md:right-4 md:top-1/2 md:-translate-y-1/2 w-7 h-7 rounded-full text-red-100/80 hover:text-white hover:bg-white/15 items-center justify-center transition"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
