import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'

interface ConsultationPayload {
  fullName?: unknown
  phone?: unknown
  goal?: unknown
  studyMode?: unknown
  note?: unknown
  consent?: unknown
  source?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as ConsultationPayload | null
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Dữ liệu gửi lên không hợp lệ.' },
        { status: 400 },
      )
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : ''
    const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const cleanPhone = rawPhone.replace(/[\s.-]/g, '')
    const goal = typeof body.goal === 'string' ? body.goal.trim().slice(0, 120) : ''
    const studyMode = typeof body.studyMode === 'string' ? body.studyMode.trim().slice(0, 120) : ''
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 1000) : ''
    const consent = body.consent === true
    const source =
      typeof body.source === 'string' && body.source.trim()
        ? body.source.trim().slice(0, 80)
        : 'Landing Page'

    if (!fullName) {
      return NextResponse.json(
        { error: 'Vui lòng nhập họ và tên của bạn.' },
        { status: 400 },
      )
    }

    if (!/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Vui lòng nhập số điện thoại hợp lệ (VD: 0912 345 678).' },
        { status: 400 },
      )
    }

    if (!consent) {
      return NextResponse.json(
        { error: 'Vui lòng tích đồng ý để trung tâm liên hệ tư vấn cho bạn.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({
      config: configPromise,
    })

    const created = await payload.create({
      collection: 'consultations',
      overrideAccess: true,
      data: {
        fullName,
        phone: cleanPhone,
        goal: goal || undefined,
        studyMode: studyMode || undefined,
        note: note || undefined,
        consent: true,
        status: 'new',
        source,
      },
    })

    return NextResponse.json(
      {
        success: true,
        id: created.id,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[consultation-api] Failed to save consultation:', error)
    return NextResponse.json(
      { error: 'Hệ thống gặp vấn đề. Vui lòng thử lại sau.' },
      { status: 500 },
    )
  }
}

