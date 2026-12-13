import type { Metadata } from 'next'
import LandingClient from './landing/LandingClient'

export const metadata: Metadata = {
  title: 'App Tự Học VSTEP & APTIS | Mentor Kèm 1-1 · Kho 1.000+ Đề',
  description:
    'App tự học VSTEP & APTIS mọi lúc mọi nơi với lộ trình cá nhân hóa, kho 1.000+ đề sát đề thật, Mentor trực tiếp kèm 1-1 và cam kết đầu ra trọn đời.',
}

export default function HomePage() {
  return <LandingClient />
}
