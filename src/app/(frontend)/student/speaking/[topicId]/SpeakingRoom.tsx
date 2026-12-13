'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Flame,
  HelpCircle,
  Languages,
  Lightbulb,
  Mic,
  RefreshCw,
  Square,
  Trophy,
  Volume2,
  X,
} from 'lucide-react'
import {
  getSpeakingFeedback,
  synthesizeSpeech,
  transcribeAudio,
  translateText,
} from '../actions'
import type { SpeakingTopic } from '../topics'

type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  translation?: string
  isTranslating?: boolean
  correction?: string | null
  showCorrection?: boolean
  revealedOverride?: boolean | null
}

type SpeakingRoomProps = {
  topic: SpeakingTopic
}

type VoiceOption = {
  id: string
  label: string
  gender: 'male' | 'female'
  lang: string
  keyword: string
}

const EDGE_VOICE_OPTIONS: VoiceOption[] = [
  { id: 'en-US-AndrewNeural', label: 'Andrew (Nam · Mỹ, ấm áp)', gender: 'male', lang: 'en-US', keyword: 'andrew' },
  { id: 'en-US-BrianNeural', label: 'Brian (Nam · Mỹ, trẻ trung)', gender: 'male', lang: 'en-US', keyword: 'brian' },
  { id: 'en-US-ChristopherNeural', label: 'Christopher (Nam · Mỹ, trầm rõ)', gender: 'male', lang: 'en-US', keyword: 'christopher' },
  { id: 'en-US-GuyNeural', label: 'Guy (Nam · Mỹ, tự nhiên)', gender: 'male', lang: 'en-US', keyword: 'guy' },
  { id: 'en-GB-RyanNeural', label: 'Ryan (Nam · Anh-Anh, lịch lãm)', gender: 'male', lang: 'en-GB', keyword: 'ryan' },
  { id: 'en-AU-WilliamNeural', label: 'William (Nam · Úc, thân thiện)', gender: 'male', lang: 'en-AU', keyword: 'william' },
  { id: 'en-US-EmmaNeural', label: 'Emma (Nữ · Mỹ, nhẹ nhàng)', gender: 'female', lang: 'en-US', keyword: 'emma' },
  { id: 'en-US-AvaNeural', label: 'Ava (Nữ · Mỹ, tự nhiên)', gender: 'female', lang: 'en-US', keyword: 'ava' },
  { id: 'en-GB-SoniaNeural', label: 'Sonia (Nữ · Anh-Anh, chuẩn IELTS)', gender: 'female', lang: 'en-GB', keyword: 'sonia' },
]

const VOICE_STORAGE_KEY = 'speaking_ai_edge_voice'

export default function SpeakingRoom({ topic }: SpeakingRoomProps) {
  const [openingIdx, setOpeningIdx] = useState(0)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'opening',
      role: 'assistant',
      content: topic.openingMessage,
      revealedOverride: null,
    },
  ])
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Sidebar states
  const [completedTasks, setCompletedTasks] = useState<boolean[]>(() =>
    topic.tasks.map(() => false),
  )
  const [showTaskHelp, setShowTaskHelp] = useState(false)
  const [expandDesc, setExpandDesc] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(true)

  // Settings toggles
  const [showAiReply, setShowAiReply] = useState(true)
  const [showHints, setShowHints] = useState(false)
  const [showCorrections, setShowCorrections] = useState(true)
  const [selectedVoice, setSelectedVoice] = useState<string>(EDGE_VOICE_OPTIONS[0].id)
  const [currentHint, setCurrentHint] = useState<string>(topic.initialHint)

  // Feedback Modal & Completion Popup
  const [completionPopupOpen, setCompletionPopupOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [feedbackData, setFeedbackData] = useState<{ score?: number; feedback?: string } | null>(
    null,
  )

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const isSubmittingRef = useRef<boolean>(false)
  const chatEndRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const messagesRef = useRef<ChatMessage[]>(messages)
  const prevAllTasksDoneRef = useRef(false)

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  // Chọn ngẫu nhiên 1 câu mở đầu khác nhau mỗi lần vào phòng (chạy phía client để tránh lỗi hydration)
  useEffect(() => {
    const variants = topic.openingVariants
    if (!variants || variants.length <= 1) return
    const randomIdx = Math.floor(Math.random() * variants.length)
    const picked = variants[randomIdx]
    setOpeningIdx(randomIdx)
    setMessages([
      {
        id: `opening-${randomIdx}`,
        role: 'assistant',
        content: picked.message,
        revealedOverride: null,
      },
    ])
    setCurrentHint(picked.hint)
  }, [topic.id, topic.openingVariants])

  // Tự động mở popup kết thúc phiên AI khi tất cả nhiệm vụ đã hoàn thành
  useEffect(() => {
    const allDone = topic.tasks.length > 0 && completedTasks.every(Boolean)
    if (allDone && !prevAllTasksDoneRef.current) {
      prevAllTasksDoneRef.current = true
      const timer = setTimeout(() => {
        setCompletionPopupOpen(true)
      }, 400)
      return () => clearTimeout(timer)
    }
    if (!allDone) {
      prevAllTasksDoneRef.current = false
    }
  }, [completedTasks, topic.tasks.length])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isProcessing, showHints])

  const audioCacheRef = useRef<Map<string, { audio: string; mimeType: string }>>(new Map())
  const playRunIdRef = useRef(0)

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.getVoices()
    const onVoicesChanged = () => window.speechSynthesis.getVoices()
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged)
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged)
    }
  }, [])

  const selectedVoiceRef = useRef<string>(selectedVoice)

  useEffect(() => {
    selectedVoiceRef.current = selectedVoice
  }, [selectedVoice])

  // Khôi phục giọng đọc đã chọn từ localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VOICE_STORAGE_KEY)
      if (saved && EDGE_VOICE_OPTIONS.some((v) => v.id === saved)) {
        setSelectedVoice(saved)
        selectedVoiceRef.current = saved
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const pickBrowserEnglishVoice = useCallback(
    (voices: SpeechSynthesisVoice[], voiceId: string) => {
      const option =
        EDGE_VOICE_OPTIONS.find((v) => v.id === voiceId) || EDGE_VOICE_OPTIONS[0]
      const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'))

      // Thử khớp đúng tên giọng trước (VD: Andrew, Brian, Ryan, Emma trên Edge)
      const exactMatch = enVoices.find((v) =>
        v.name.toLowerCase().includes(option.keyword),
      )
      if (exactMatch) return { voice: exactMatch, matchedGender: true, lang: option.lang }

      const genderKeywords =
        option.gender === 'male'
          ? [
              'andrew',
              'brian',
              'guy',
              'christopher',
              'google uk english male',
              'daniel',
              'alex',
              'aaron',
              'arthur',
              'oliver',
              'ryan',
              'david',
              'mark',
              'george',
              'james',
              'male',
            ]
          : ['emma', 'ava', 'sonia', 'aria', 'jenny', 'samantha', 'google us english', 'female']

      for (const kw of genderKeywords) {
        const match = enVoices.find((v) => v.name.toLowerCase().includes(kw))
        if (match) return { voice: match, matchedGender: true, lang: option.lang }
      }
      const natural = enVoices.find(
        (v) => v.name.includes('Natural') || v.name.includes('Google'),
      )
      return { voice: natural || enVoices[0] || null, matchedGender: false, lang: option.lang }
    },
    [],
  )

  const stopSpeaking = useCallback(() => {
    playRunIdRef.current += 1
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    setIsSpeaking(false)
    setSpeakingMsgId(null)
  }, [])

  const speak = useCallback(
    async (text: string, msgId?: string, overrideVoiceId?: string) => {
      stopSpeaking()
      const currentRunId = playRunIdRef.current
      setIsSpeaking(true)
      setSpeakingMsgId(msgId || null)

      const activeVoiceId = overrideVoiceId || selectedVoiceRef.current

      try {
        const cleanText = text.trim()
        const cacheKey = `${activeVoiceId}::${cleanText}`
        let cached = audioCacheRef.current.get(cacheKey)

        if (!cached) {
          const result = await synthesizeSpeech(cleanText, { voice: activeVoiceId })
          if (playRunIdRef.current !== currentRunId) return

          if ('audio' in result && result.audio) {
            cached = {
              audio: result.audio,
              mimeType: result.mimeType || 'audio/mpeg',
            }
            audioCacheRef.current.set(cacheKey, cached)
          }
        }

        if (cached) {
          if (playRunIdRef.current !== currentRunId) return
          const audioBlob = new Blob(
            [Uint8Array.from(atob(cached.audio), (c) => c.charCodeAt(0))],
            { type: cached.mimeType },
          )
          const url = URL.createObjectURL(audioBlob)
          const audio = new Audio(url)
          audioRef.current = audio
          audio.onended = () => {
            URL.revokeObjectURL(url)
            if (playRunIdRef.current === currentRunId) {
              setIsSpeaking(false)
              setSpeakingMsgId(null)
            }
          }
          audio.onerror = () => {
            URL.revokeObjectURL(url)
            if (playRunIdRef.current === currentRunId) {
              setIsSpeaking(false)
              setSpeakingMsgId(null)
            }
          }
          await audio.play()
        } else {
          if (playRunIdRef.current !== currentRunId) return
          window.speechSynthesis.cancel()
          const isVietnamese =
            /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text)
          const utterance = new SpeechSynthesisUtterance(text)
          utterance.rate = 0.95

          const voices = window.speechSynthesis.getVoices()
          if (isVietnamese) {
            utterance.lang = 'vi-VN'
            const viMale =
              voices.find(
                (v) =>
                  v.lang.toLowerCase().startsWith('vi') &&
                  (v.name.toLowerCase().includes('namminh') ||
                    v.name.toLowerCase().includes('male')),
              ) || voices.find((v) => v.lang.toLowerCase().startsWith('vi'))
            if (viMale) utterance.voice = viMale
            utterance.pitch = 0.95
          } else {
            const option =
              EDGE_VOICE_OPTIONS.find((v) => v.id === activeVoiceId) || EDGE_VOICE_OPTIONS[0]
            const picked = pickBrowserEnglishVoice(voices, activeVoiceId)
            utterance.lang = picked.lang
            if (picked.voice) utterance.voice = picked.voice
            utterance.pitch = picked.matchedGender
              ? 1.0
              : option.gender === 'male'
                ? 0.85
                : 1.08
          }

          utterance.onend = () => {
            if (playRunIdRef.current === currentRunId) {
              setIsSpeaking(false)
              setSpeakingMsgId(null)
            }
          }
          utterance.onerror = () => {
            if (playRunIdRef.current === currentRunId) {
              setIsSpeaking(false)
              setSpeakingMsgId(null)
            }
          }
          window.speechSynthesis.speak(utterance)
        }
      } catch {
        if (playRunIdRef.current === currentRunId) {
          setIsSpeaking(false)
          setSpeakingMsgId(null)
        }
      }
    },
    [stopSpeaking, pickBrowserEnglishVoice],
  )

  useEffect(() => {
    return () => {
      stopSpeaking()
    }
  }, [stopSpeaking])

  const sendUserTextToAI = useCallback(
    async (rawText: string) => {
      if (isSubmittingRef.current) return

      const userText = rawText.trim()
      if (!userText) {
        setError('Không nhận diện được giọng nói. Mi hãy thử nói rõ hơn nhé.')
        setIsProcessing(false)
        return
      }

      isSubmittingRef.current = true
      setIsProcessing(true)
      setError(null)

      const userMsgId = `user-${Date.now()}`
      const aiMsgId = `ai-${Date.now() + 1}`
      const historyForAI = messagesRef.current.map((m) => ({
        role: m.role,
        content: m.content,
      }))

      // Thêm tin nhắn user bằng functional update để không bao giờ bị ghi đè mất tin nhắn
      setMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          role: 'user',
          content: userText,
          showCorrection: false,
        },
      ])

      try {
        // Nếu chủ đề có câu phản hồi cố định
        if (topic.fixedReply) {
          setMessages((prev) => [
            ...prev,
            {
              id: aiMsgId,
              role: 'assistant',
              content: topic.fixedReply!,
              revealedOverride: null,
            },
          ])
          setIsProcessing(false)
          isSubmittingRef.current = false
          await speak(topic.fixedReply, aiMsgId)
          return
        }

        // Tạo khung tin nhắn AI rỗng trước để stream từng từ ngay lập tức
        setMessages((prev) => [
          ...prev,
          {
            id: aiMsgId,
            role: 'assistant',
            content: '',
            revealedOverride: null,
          },
        ])
        setStreamingMsgId(aiMsgId)

        const response = await fetch('/speaking-stream-api', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userMessage: userText,
            history: historyForAI,
            systemPrompt: topic.systemPrompt,
            tasks: topic.tasks,
            provider: topic.provider,
          }),
        })

        if (!response.ok || !response.body) {
          setError('Hệ thống gặp vấn đề')
          setMessages((prev) => prev.filter((m) => m.id !== aiMsgId))
          return
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let fullRaw = ''

        const extractVisibleReply = (raw: string) => {
          const metaIdx = raw.indexOf('---META---')
          if (metaIdx !== -1) {
            return raw.slice(0, metaIdx).trim()
          }
          // Che phần cuối nếu delimiter "---META---" đang được stream dở dang
          return raw.replace(/\n?-{1,3}(M(E(T(A(-{0,3})?)?)?)?)?$/, '').trimStart()
        }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          if (chunk) {
            fullRaw += chunk
            const visible = extractVisibleReply(fullRaw)
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, content: visible } : m)),
            )
          }
        }

        const metaIdx = fullRaw.indexOf('---META---')
        const finalReply = (metaIdx !== -1 ? fullRaw.slice(0, metaIdx) : fullRaw).trim()

        if (!finalReply) {
          setError('Hệ thống gặp vấn đề')
          setMessages((prev) => prev.filter((m) => m.id !== aiMsgId))
          return
        }

        // Bóc JSON metadata (sửa bài, gợi ý, nhiệm vụ đã hoàn thành) sau ---META---
        let correction: string | null = null
        let hint: string | null = null
        let completedIndexes: number[] = []

        if (metaIdx !== -1) {
          const metaRaw = fullRaw.slice(metaIdx + '---META---'.length)
          const jsonMatch = metaRaw.match(/\{[\s\S]*\}/)
          if (jsonMatch) {
            try {
              const parsed = JSON.parse(jsonMatch[0].replace(/,\s*([}\]])/g, '$1'))
              correction = parsed?.correction ? String(parsed.correction) : null
              hint = parsed?.hint ? String(parsed.hint) : null
              completedIndexes = Array.isArray(parsed?.completedTaskIndexes)
                ? parsed.completedTaskIndexes.filter((n: unknown) => typeof n === 'number')
                : []
            } catch {
              // Bỏ qua nếu JSON metadata không chuẩn, câu trả lời chính vẫn hiển thị đầy đủ
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) => {
            if (m.id === aiMsgId) return { ...m, content: finalReply }
            if (m.id === userMsgId) return { ...m, correction }
            return m
          }),
        )

        if (hint) {
          setCurrentHint(hint)
        }

        if (completedIndexes.length > 0) {
          setCompletedTasks((prev) =>
            prev.map((done, idx) => done || completedIndexes.includes(idx)),
          )
        }

        setStreamingMsgId(null)
        setIsProcessing(false)
        isSubmittingRef.current = false
        await speak(finalReply, aiMsgId)
      } catch {
        setError('Hệ thống gặp vấn đề')
        setMessages((prev) => prev.filter((m) => m.id !== aiMsgId || m.content.trim().length > 0))
      } finally {
        setStreamingMsgId(null)
        setIsProcessing(false)
        isSubmittingRef.current = false
      }
    },
    [topic.systemPrompt, topic.tasks, topic.provider, topic.fixedReply, speak],
  )

  const processAudio = useCallback(
    async (blob: Blob) => {
      setIsProcessing(true)
      setError(null)

      const fd = new FormData()
      fd.append('audio', blob, 'recording.webm')
      const transcribeResult = await transcribeAudio(fd, topic.provider)

      if (transcribeResult.error || !transcribeResult.text?.trim()) {
        setError(transcribeResult.error || 'Không nhận diện được giọng nói. Hãy thử nói rõ hơn.')
        setIsProcessing(false)
        return
      }

      await sendUserTextToAI(transcribeResult.text)
    },
    [topic.provider, sendUserTextToAI],
  )

  const startRecording = useCallback(async () => {
    if (isProcessing || isSubmittingRef.current) return
    stopSpeaking()
    setError(null)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || 'audio/webm',
        })
        await processAudio(blob)
      }

      mediaRecorder.start()
      setIsRecording(true)
      setError(null)
    } catch {
      setError('Không thể truy cập Microphone. Vui lòng cấp quyền trong trình duyệt.')
    }
  }, [isProcessing, stopSpeaking, processAudio])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift' && !e.repeat && !feedbackOpen && !completionPopupOpen) {
        const tag = (e.target as HTMLElement)?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA') return
        if (isRecording) {
          stopRecording()
        } else if (!isProcessing) {
          startRecording()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isRecording, isProcessing, feedbackOpen, completionPopupOpen, startRecording, stopRecording])

  const handleTranslate = async (msg: ChatMessage) => {
    if (msg.translation) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, translation: undefined } : m)),
      )
      return
    }
    if (msg.isTranslating) return

    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, isTranslating: true } : m)),
    )

    const res = await translateText(msg.content, topic.provider)
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id
          ? { ...m, isTranslating: false, translation: res.translation || res.error }
          : m,
      ),
    )
  }

  const toggleMessageVisibility = (msgId: string, currentlyVisible: boolean) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, revealedOverride: !currentlyVisible } : m)),
    )
  }

  const toggleUserCorrection = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, showCorrection: !m.showCorrection } : m)),
    )
  }

  const handleCompleteAndFeedback = async () => {
    stopSpeaking()
    setCompletionPopupOpen(false)
    setFeedbackOpen(true)
    setFeedbackLoading(true)
    setFeedbackData(null)

    const history = messages.map((m) => ({ role: m.role, content: m.content }))
    const res = await getSpeakingFeedback(history, topic.titleVi, topic.tasks, topic.provider)
    setFeedbackLoading(false)
    if (res.error) {
      setFeedbackData({ feedback: res.error })
    } else {
      setFeedbackData({ score: res.score, feedback: res.feedback })
    }
  }

  const handleRestart = () => {
    stopSpeaking()
    const variants = topic.openingVariants
    let nextIdx = 0
    if (variants && variants.length > 1) {
      // Chọn ngẫu nhiên câu mở đầu KHÁC với câu vừa dùng để mỗi lần luyện đều mới mẻ
      const others = variants.map((_, idx) => idx).filter((idx) => idx !== openingIdx)
      nextIdx = others[Math.floor(Math.random() * others.length)]
    }
    const picked = variants?.[nextIdx]
    setOpeningIdx(nextIdx)
    setMessages([
      {
        id: `opening-${Date.now()}`,
        role: 'assistant',
        content: picked ? picked.message : topic.openingMessage,
        revealedOverride: null,
      },
    ])
    prevAllTasksDoneRef.current = false
    setCompletedTasks(topic.tasks.map(() => false))
    setCurrentHint(picked ? picked.hint : topic.initialHint)
    setError(null)
    setCompletionPopupOpen(false)
    setFeedbackOpen(false)
  }

  const tagColors = [
    'bg-red-50 text-red-600 border border-red-200',
    'bg-rose-50 text-rose-600 border border-rose-200',
    'bg-amber-50 text-amber-700 border border-amber-200',
    'bg-gray-100 text-gray-700 border border-gray-200',
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 p-3 md:p-4 font-sans">
      <div className="max-w-[1440px] mx-auto lg:h-[calc(100vh-2rem)] flex flex-col lg:flex-row gap-4">
        {/* ================= CỘT TRÁI: KHUNG CHAT LUYỆN NÓI ================= */}
        <div className="flex-1 flex flex-col bg-white border border-gray-200 rounded-2xl overflow-hidden min-h-[75vh] lg:min-h-0 shadow-sm">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between gap-3 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/student/speaking"
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-600 border border-gray-200 flex items-center justify-center text-gray-500 transition shrink-0"
                title="Quay lại danh sách chủ đề"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="truncate">
                <h1 className="text-base md:text-lg font-bold text-gray-900 truncate">
                  {topic.titleVi}
                </h1>
              </div>
            </div>
          </div>

          {/* Vùng tin nhắn */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 space-y-6 bg-white">
            {messages.map((msg) => {
              if (msg.role === 'assistant') {
                const isVisible =
                  msg.revealedOverride !== null && msg.revealedOverride !== undefined
                    ? msg.revealedOverride
                    : showAiReply

                return (
                  <div key={msg.id} className="flex flex-col items-start max-w-[85%] md:max-w-[75%]">
                    {/* Avatar chatbot */}
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src="/images/ai-avatar.jpg"
                        alt="Avatar"
                        className="w-10 h-10 rounded-full object-cover border-2 border-red-200 shadow-sm"
                      />
                    </div>

                    {/* Bong bóng AI - nền xanh dương chữ trắng */}
                    <div className="w-full bg-gradient-to-r from-blue-600 to-blue-500 border border-blue-500/30 rounded-2xl rounded-tl-sm px-5 py-3.5 shadow-md shadow-blue-500/20">
                      {streamingMsgId === msg.id && !msg.content ? (
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:0ms]" />
                          <span className="w-2 h-2 bg-blue-100 rounded-full animate-bounce [animation-delay:150ms]" />
                          <span className="w-2 h-2 bg-blue-200 rounded-full animate-bounce [animation-delay:300ms]" />
                        </div>
                      ) : (
                        <p
                          className={`text-[15.5px] leading-relaxed text-white font-normal tracking-[0.005em] transition-all ${
                            !isVisible ? 'blur-md select-none opacity-40' : ''
                          }`}
                        >
                          {msg.content}
                          {streamingMsgId === msg.id && (
                            <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-white animate-pulse rounded-sm" />
                          )}
                        </p>
                      )}

                      {!isVisible && streamingMsgId !== msg.id && (
                        <button
                          onClick={() => toggleMessageVisibility(msg.id, isVisible)}
                          className="mt-1 text-xs text-blue-100 hover:text-white underline"
                        >
                          Nhấn biểu tượng mắt để hiện nội dung
                        </button>
                      )}

                      {msg.isTranslating && (
                        <p className="mt-2.5 pt-2.5 border-t border-white/20 text-xs text-blue-100 italic">
                          Đang dịch sang tiếng Việt...
                        </p>
                      )}

                      {msg.translation && (
                        <p className="mt-2.5 pt-2.5 border-t border-white/20 text-sm text-blue-50 leading-relaxed">
                          {msg.translation}
                        </p>
                      )}
                    </div>

                    {/* 2 nút action nhỏ bên dưới phải bong bóng AI: Loa - Dịch */}
                    <div className="flex items-center justify-end gap-1.5 w-full mt-2 pr-1">
                      <button
                        onClick={() =>
                          speakingMsgId === msg.id && isSpeaking
                            ? stopSpeaking()
                            : speak(msg.content, msg.id)
                        }
                        className={`w-7 h-7 rounded-full border flex items-center justify-center transition ${
                          speakingMsgId === msg.id && isSpeaking
                            ? 'bg-red-50 border-red-400 text-red-600 animate-pulse'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600'
                        }`}
                        title="Nghe giọng đọc"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleTranslate(msg)}
                        className={`w-7 h-7 rounded-full border flex items-center justify-center transition ${
                          msg.translation
                            ? 'bg-red-50 border-red-300 text-red-600'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600'
                        }`}
                        title="Dịch sang tiếng Việt"
                      >
                        <Languages className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              }

              // Tin nhắn User (bên phải - tông màu Đỏ)
              return (
                <div key={msg.id} className="flex flex-col items-end">
                  {/* Avatar phía người dùng (đối xứng với AI) */}
                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src="/images/user-avatar.jpg"
                      alt="User Avatar"
                      className="w-10 h-10 rounded-full object-cover border-2 border-red-200 shadow-sm"
                    />
                  </div>
                  <div className="max-w-[85%] md:max-w-[70%] bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-2xl rounded-tr-sm px-5 py-3 shadow-md shadow-red-500/20">
                    <p className="text-[15px] leading-relaxed font-medium">{msg.content}</p>
                  </div>

                  {/* Action bar dưới tin nhắn user */}
                  <div className="flex items-center gap-1.5 mt-2">
                    <button
                      onClick={() => speak(msg.content, msg.id)}
                      className={`w-7 h-7 rounded-full border flex items-center justify-center transition ${
                        speakingMsgId === msg.id && isSpeaking
                          ? 'bg-red-50 border-red-400 text-red-600'
                          : 'bg-white border-gray-200 text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600'
                      }`}
                      title="Nghe cách đọc câu này"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>

                    {showCorrections && msg.correction && (
                      <button
                        onClick={() => toggleUserCorrection(msg.id)}
                        className={`w-7 h-7 rounded-full border flex items-center justify-center transition ${
                          msg.showCorrection
                            ? 'bg-amber-50 border-amber-400 text-amber-600'
                            : 'bg-white border-gray-200 text-amber-500 hover:border-amber-300 hover:bg-amber-50'
                        }`}
                        title={msg.showCorrection ? 'Ẩn gợi ý sửa bài' : 'Xem gợi ý sửa bài'}
                      >
                        <Flame className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Box sửa bài nếu bật */}
                  {showCorrections && msg.correction && msg.showCorrection && (
                    <div className="mt-2 max-w-[85%] md:max-w-[65%] bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-xs md:text-sm text-gray-800 leading-relaxed">
                      <div className="flex items-center gap-1.5 text-red-600 font-semibold text-xs mb-1">
                        <Flame className="w-3.5 h-3.5" />
                        <span>Gợi ý sửa bài</span>
                      </div>
                      <p>{msg.correction}</p>
                    </div>
                  )}
                </div>
              )
            })}

            {/* AI đang xử lý (chỉ hiện lúc đang nhận diện audio trước khi mở bong bóng stream) */}
            {isProcessing && !streamingMsgId && (
              <div className="flex flex-col items-start">
                <img
                  src="/images/ai-avatar.jpg"
                  alt="Avatar"
                  className="w-10 h-10 rounded-full object-cover border-2 border-red-300 shadow-sm mb-2 animate-pulse"
                />
                <div className="bg-gradient-to-r from-blue-600 to-blue-500 border border-blue-500/30 rounded-2xl rounded-tl-sm px-5 py-3.5 flex items-center gap-1.5 shadow-md shadow-blue-500/20">
                  <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-blue-100 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-blue-200 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {/* Khung chờ "Hãy trả lời câu hỏi" kèm avatar người dùng ở cuối bên phải */}
            {!isProcessing && (
              <div className="flex flex-col items-end pt-1">
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src="/images/user-avatar.jpg"
                    alt="User Avatar"
                    className="w-10 h-10 rounded-full object-cover border-2 border-red-200 shadow-sm"
                  />
                </div>
                <div
                  className={`rounded-full px-5 py-2.5 text-sm border transition ${
                    isRecording
                      ? 'border-red-400 bg-red-50 text-red-600 font-medium'
                      : 'border-gray-300 text-gray-500 bg-white'
                  }`}
                >
                  {isRecording
                    ? 'Đang lắng nghe giọng nói của mi...'
                    : 'Hãy trả lời câu hỏi'}
                </div>

                {/* Gợi ý trả lời khi bật "Hiện gợi ý" */}
                {showHints && currentHint && (
                  <div className="mt-2.5 max-w-[85%] md:max-w-[70%] bg-red-50/80 border border-red-200 rounded-xl px-4 py-3 text-left">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                        <Lightbulb className="w-3.5 h-3.5" />
                        Gợi ý trả lời
                      </span>
                      <button
                        onClick={() => speak(currentHint, 'hint')}
                        className="text-gray-500 hover:text-red-600 transition"
                        title="Nghe gợi ý"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-800 leading-relaxed">{currentHint}</p>
                  </div>
                )}
              </div>
            )}

            {/* Lỗi */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 text-center">
                ⚠️ {error}
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Khu vực Micro ở đáy khung trái */}
          <div className="p-3.5 md:p-4 bg-white">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 py-4 px-4 flex flex-col items-center justify-center gap-3">
              <div className="flex items-center gap-4">
                {isSpeaking && (
                  <button
                    onClick={stopSpeaking}
                    className="w-10 h-10 rounded-full bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center transition"
                    title="Dừng giọng đọc AI"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                )}

                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isProcessing}
                  className={`w-14 h-14 rounded-full flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                    isRecording
                      ? 'bg-red-600 border-2 border-red-400 text-white shadow-[0_0_24px_rgba(220,38,38,0.45)] scale-105'
                      : 'bg-white border border-gray-300 text-gray-700 shadow-sm hover:border-red-500 hover:bg-red-50 hover:text-red-600'
                  }`}
                  title={isRecording ? 'Dừng thu âm' : 'Bắt đầu thu âm'}
                >
                  {isRecording ? (
                    <Square className="w-5 h-5 fill-white text-white" />
                  ) : (
                    <Mic className="w-6 h-6" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                {isRecording ? (
                  <span className="text-red-600 font-medium">
                    Đang thu âm... Nhấn lại nút micro hoặc{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-gray-300 text-gray-700 font-mono text-[11px] shadow-sm">
                      Shift
                    </kbd>{' '}
                    để gửi
                  </span>
                ) : (
                  <>
                    <span>Hoặc nhấn</span>
                    <kbd className="px-2 py-0.5 rounded bg-white border border-gray-300 text-gray-700 font-mono text-[11px] shadow-sm">
                      Shift
                    </kbd>
                    <span>để bắt đầu thu âm</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ================= CỘT PHẢI: SIDEBAR (NHIỆM VỤ - MÔ TẢ - CÀI ĐẶT) ================= */}
        <aside className="w-full lg:w-[340px] xl:w-[360px] flex flex-col gap-4 shrink-0 lg:overflow-y-auto">
          {/* Card 1: Nhiệm vụ */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[15px] font-bold text-gray-900">Nhiệm vụ</h2>
              <button
                onClick={() => setShowTaskHelp((prev) => !prev)}
                className="w-7 h-7 rounded-full border border-gray-200 hover:border-red-300 text-gray-400 hover:text-red-600 flex items-center justify-center transition"
                title="Hướng dẫn nhiệm vụ"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>

            {showTaskHelp && (
              <p className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-xl p-2.5 mb-3">
                Hoàn thành các mục tiêu giao tiếp dưới đây khi trò chuyện với AI. Hệ thống AI sẽ tự động đánh dấu khi mi trả lời đạt yêu cầu.
              </p>
            )}

            <div className="space-y-2.5">
              {topic.tasks.map((task, idx) => {
                const done = completedTasks[idx]
                return (
                  <div
                    key={idx}
                    className={`w-full text-left flex items-center gap-3 px-3.5 py-3 rounded-xl border select-none transition ${
                      done
                        ? 'bg-red-50 border-red-200 text-gray-500'
                        : 'bg-gray-50 border-gray-200 text-gray-800'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition ${
                        done
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'border-gray-400 bg-white'
                      }`}
                    >
                      {done && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className={`text-sm ${done ? 'line-through text-gray-400' : ''}`}>
                      {task}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Card 2: Mô tả */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <h2 className="text-[15px] font-bold text-gray-900 mb-3">Mô tả</h2>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-3.5">
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-200">
                {topic.level}
              </span>
              {topic.tags.map((tag, i) => (
                <span
                  key={tag}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    tagColors[(i + 1) % tagColors.length]
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Nội dung mô tả */}
            <p
              className={`text-sm text-gray-600 leading-relaxed ${
                expandDesc ? '' : 'line-clamp-3'
              }`}
            >
              {topic.scenarioVi}
            </p>
            <button
              onClick={() => setExpandDesc((prev) => !prev)}
              className="mt-1.5 text-xs font-semibold text-gray-900 hover:text-red-600 transition"
            >
              {expandDesc ? 'Thu gọn' : 'Xem thêm'}
            </button>

            {/* Vai trò */}
            <div className="mt-4 pt-3.5 border-t border-gray-200 space-y-2.5">
              <div className="flex items-center gap-2.5 text-sm text-gray-700">
                <img
                  src="/images/user-avatar.jpg"
                  alt="User Avatar"
                  className="w-6 h-6 rounded-full object-cover border border-red-200 shrink-0"
                />
                <span>{topic.userRoleVi}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-gray-700">
                <img
                  src="/images/ai-avatar.jpg"
                  alt="Avatar"
                  className="w-6 h-6 rounded-full object-cover border border-red-200 shrink-0"
                />
                <span>{topic.aiRoleVi}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Cài đặt */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              className="w-full flex items-center justify-between text-left"
            >
              <h2 className="text-[15px] font-bold text-gray-900">Cài đặt</h2>
              {settingsOpen ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </button>

            {settingsOpen && (
              <div className="mt-4 space-y-3.5">
                {/* Toggle 1: Hiện câu trả lời của AI */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                      <Eye className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm text-gray-700">Hiện câu trả lời của AI</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showAiReply}
                    onClick={() => {
                      setShowAiReply((prev) => !prev)
                      setMessages((prev) => prev.map((m) => ({ ...m, revealedOverride: null })))
                    }}
                    className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center ${
                      showAiReply ? 'bg-red-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform ${
                        showAiReply ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 2: Hiện gợi ý */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                      <Lightbulb className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm text-gray-700">Hiện gợi ý</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showHints}
                    onClick={() => setShowHints((prev) => !prev)}
                    className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center ${
                      showHints ? 'bg-red-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform ${
                        showHints ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 3: Hiện phần sửa bài */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                      <Flame className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm text-gray-700">Hiện phần sửa bài</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showCorrections}
                    onClick={() => setShowCorrections((prev) => !prev)}
                    className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center ${
                      showCorrections ? 'bg-red-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform ${
                        showCorrections ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Chọn giọng đọc AI (Edge TTS Neural) */}
                <div className="pt-3 border-t border-gray-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                        <Volume2 className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm text-gray-700">Giọng đọc AI</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speak("Hey! I'm ready to practice English with you today.", 'voice-preview')
                      }
                      className="text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-2.5 py-1 rounded-full transition"
                      title="Nghe thử giọng đang chọn"
                    >
                      {speakingMsgId === 'voice-preview' ? 'Đang đọc...' : 'Nghe thử'}
                    </button>
                  </div>
                  <select
                    value={selectedVoice}
                    onChange={(e) => {
                      const nextVoice = e.target.value
                      setSelectedVoice(nextVoice)
                      selectedVoiceRef.current = nextVoice
                      try {
                        window.localStorage.setItem(VOICE_STORAGE_KEY, nextVoice)
                      } catch {
                        // ignore storage errors
                      }
                    }}
                    aria-label="Chọn giọng đọc AI"
                    className="w-full text-sm text-gray-800 bg-gray-50 hover:bg-white border border-gray-200 focus:border-red-400 focus:ring-2 focus:ring-red-100 rounded-xl px-3 py-2 outline-none transition cursor-pointer"
                  >
                    <optgroup label="Giọng Nam">
                      {EDGE_VOICE_OPTIONS.filter((v) => v.gender === 'male').map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Giọng Nữ">
                      {EDGE_VOICE_OPTIONS.filter((v) => v.gender === 'female').map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ================= POPUP KẾT THÚC PHIÊN AI KHI HOÀN THÀNH NHIỆM VỤ ================= */}
      {completionPopupOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="relative px-6 pt-7 pb-5 text-center bg-gradient-to-b from-red-50/90 to-white">
              <button
                type="button"
                onClick={() => setCompletionPopupOpen(false)}
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white hover:bg-red-50 border border-gray-200 text-gray-400 hover:text-red-600 flex items-center justify-center transition"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-red-600 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-red-500/30 mb-4">
                <Trophy className="w-8 h-8" />
              </div>

              <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 text-xs font-semibold mb-2.5">
                Hoàn thành {topic.tasks.length}/{topic.tasks.length} nhiệm vụ
              </span>

              <h3 className="text-xl font-bold text-gray-900">
                Kết thúc phiên luyện nói
              </h3>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                Chúc mừng! Mi đã hoàn thành xuất sắc toàn bộ nhiệm vụ của chủ đề{' '}
                <span className="font-semibold text-gray-900">{topic.titleVi}</span>. Cảm ơn mi!
              </p>
            </div>

            <div className="px-6 pb-5">
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 space-y-2 mb-5">
                {topic.tasks.map((task, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <span className="w-4 h-4 rounded bg-red-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>{task}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-white hover:bg-red-50 border border-gray-300 hover:border-red-300 text-gray-700 hover:text-red-600 text-sm font-medium transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Luyện lại</span>
                  </button>
                  <Link
                    href="/student/speaking"
                    className="flex items-center justify-center py-2.5 px-3 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-semibold shadow-md shadow-red-500/20 transition"
                  >
                    Chủ đề khác
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => setCompletionPopupOpen(false)}
                  className="w-full pt-1 text-xs text-gray-400 hover:text-gray-600 transition"
                >
                  Đóng popup để tiếp tục trò chuyện thêm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL HOÀN TẤT & XEM NHẬN XÉT ================= */}
      {feedbackOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Nhận xét buổi luyện nói</h3>
              <button
                onClick={() => setFeedbackOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-600 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {feedbackLoading ? (
                <div className="py-12 flex flex-col items-center gap-3 text-gray-500">
                  <div className="w-10 h-10 rounded-full border-2 border-red-600 border-t-transparent animate-spin" />
                  <p className="text-sm">AI đang phân tích và chấm điểm bài nói của mi...</p>
                </div>
              ) : (
                <>
                  {feedbackData?.score !== undefined && (
                    <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-xl p-4">
                      <div>
                        <p className="text-xs text-red-600 uppercase tracking-wider font-semibold">
                          Điểm đánh giá tổng quan
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          Nhiệm vụ hoàn thành: {completedTasks.filter(Boolean).length}/
                          {topic.tasks.length}
                        </p>
                      </div>
                      <div className="text-3xl font-extrabold text-red-600">
                        {feedbackData.score}
                        <span className="text-base text-gray-500 font-normal">/10</span>
                      </div>
                    </div>
                  )}

                  <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-4">
                    {feedbackData?.feedback}
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-gray-200 flex items-center justify-end gap-3 bg-gray-50">
              <button
                onClick={handleRestart}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-gray-300 hover:border-red-400 text-sm text-gray-700 hover:text-red-600 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Luyện lại
              </button>
              <Link
                href="/student/speaking"
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition"
              >
                Chọn chủ đề khác
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
