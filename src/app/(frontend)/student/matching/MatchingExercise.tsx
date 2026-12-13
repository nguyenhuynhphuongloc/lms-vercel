'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  RotateCcw,
  Type,
  Volume2,
  X,
  XCircle,
} from 'lucide-react'
import { MATCHING_QUESTIONS, type MatchingPair, type MatchingQuestion } from './matching-data'

type LineCoord = {
  leftId: string
  rightId: string
  x1: number
  y1: number
  x2: number
  y2: number
  status: 'neutral' | 'correct' | 'wrong'
}

type QuestionResult = 'idle' | 'correct' | 'wrong'

// Xáo trộn cố định (deterministic) cho cột phải để tránh lỗi hydration SSR/Client
function deterministicShuffle(pairs: MatchingPair[], seedText: string): MatchingPair[] {
  const arr = [...pairs]
  let seed = 0
  for (let i = 0; i < seedText.length; i++) {
    seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = seed % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  // Đảm bảo không bị trùng thứ tự y hệt cột trái
  if (arr.length > 1 && arr.every((item, idx) => item.id === pairs[idx].id)) {
    ;[arr[0], arr[1]] = [arr[1], arr[0]]
  }
  return arr
}

export default function MatchingExercise({
  questions = MATCHING_QUESTIONS,
}: {
  questions?: MatchingQuestion[]
}) {
  const [modeFilter, setModeFilter] = useState<'all' | 'text-to-text' | 'text-to-image'>('all')
  const [currentIdx, setCurrentIdx] = useState(0)

  // Lưu trạng thái nối theo từng questionId: { [questionId]: { [leftPairId]: rightPairId } }
  const [connectionsByQ, setConnectionsByQ] = useState<Record<string, Record<string, string>>>({})
  const [checkedByQ, setCheckedByQ] = useState<Record<string, boolean>>({})
  const [resultsByQ, setResultsByQ] = useState<Record<string, QuestionResult>>({})
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null)
  const [draggingLeftId, setDraggingLeftId] = useState<string | null>(null)
  const [dragOverRightId, setDragOverRightId] = useState<string | null>(null)
  const [lines, setLines] = useState<LineCoord[]>([])

  const boardRef = useRef<HTMLDivElement | null>(null)
  const leftRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const rightRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const filteredQuestions = useMemo(() => {
    if (modeFilter === 'all') return questions
    return questions.filter((q) => q.mode === modeFilter)
  }, [questions, modeFilter])

  const safeIdx = Math.min(currentIdx, Math.max(0, filteredQuestions.length - 1))
  const activeQuestion = filteredQuestions[safeIdx] || questions[0]

  const rightPairs = useMemo(
    () => deterministicShuffle(activeQuestion.pairs, activeQuestion.id),
    [activeQuestion],
  )

  const connections = connectionsByQ[activeQuestion.id] || {}
  const isChecked = Boolean(checkedByQ[activeQuestion.id])

  // Tìm leftId đang nối với 1 rightId cụ thể
  const getLeftConnectedToRight = useCallback(
    (rightId: string): string | undefined => {
      return Object.entries(connections).find(([, rId]) => rId === rightId)?.[0]
    },
    [connections],
  )

  const computeLines = useCallback(() => {
    const board = boardRef.current
    if (!board) return
    const boardRect = board.getBoundingClientRect()
    const nextLines: LineCoord[] = []

    Object.entries(connections).forEach(([leftId, rightId]) => {
      const leftEl = leftRefs.current[leftId]
      const rightEl = rightRefs.current[rightId]
      if (!leftEl || !rightEl) return

      const lRect = leftEl.getBoundingClientRect()
      const rRect = rightEl.getBoundingClientRect()

      const x1 = lRect.right - boardRect.left
      const y1 = lRect.top + lRect.height / 2 - boardRect.top
      const x2 = rRect.left - boardRect.left
      const y2 = rRect.top + rRect.height / 2 - boardRect.top

      let status: LineCoord['status'] = 'neutral'
      if (isChecked) {
        status = leftId === rightId ? 'correct' : 'wrong'
      }

      nextLines.push({ leftId, rightId, x1, y1, x2, y2, status })
    })

    setLines(nextLines)
  }, [connections, isChecked])

  useLayoutEffect(() => {
    computeLines()
  }, [computeLines, activeQuestion.id])

  useEffect(() => {
    const board = boardRef.current
    if (!board) return
    const observer = new ResizeObserver(() => computeLines())
    observer.observe(board)
    window.addEventListener('resize', computeLines)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', computeLines)
    }
  }, [computeLines])

  const speakWord = (word: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(word)
    utter.lang = 'en-US'
    utter.rate = 0.92
    window.speechSynthesis.speak(utter)
  }

  const connectPair = (leftId: string, rightId: string) => {
    if (isChecked) return
    setConnectionsByQ((prev) => {
      const current = { ...(prev[activeQuestion.id] || {}) }
      // Nếu rightId đã nối với 1 leftId khác -> gỡ nối cũ
      for (const [k, v] of Object.entries(current)) {
        if (v === rightId) delete current[k]
      }
      current[leftId] = rightId
      return { ...prev, [activeQuestion.id]: current }
    })
    setSelectedLeftId(null)
  }

  const disconnectLeft = (leftId: string) => {
    if (isChecked) return
    setConnectionsByQ((prev) => {
      const current = { ...(prev[activeQuestion.id] || {}) }
      delete current[leftId]
      return { ...prev, [activeQuestion.id]: current }
    })
  }

  const handleClickLeft = (leftId: string) => {
    if (isChecked) return
    if (selectedLeftId === leftId) {
      setSelectedLeftId(null)
      return
    }
    if (connections[leftId]) {
      disconnectLeft(leftId)
    }
    setSelectedLeftId(leftId)
  }

  const handleClickRight = (rightId: string) => {
    if (isChecked) return
    if (selectedLeftId) {
      connectPair(selectedLeftId, rightId)
      return
    }
    // Nếu chưa chọn trái mà bấm vào ô phải đang nối -> gỡ nối ô đó
    const connectedLeft = getLeftConnectedToRight(rightId)
    if (connectedLeft) {
      disconnectLeft(connectedLeft)
    }
  }

  const handleCheck = () => {
    const total = activeQuestion.pairs.length
    const correctCount = activeQuestion.pairs.filter((p) => connections[p.id] === p.id).length
    const allCorrect = correctCount === total

    setCheckedByQ((prev) => ({ ...prev, [activeQuestion.id]: true }))
    setResultsByQ((prev) => ({
      ...prev,
      [activeQuestion.id]: allCorrect ? 'correct' : 'wrong',
    }))
    setSelectedLeftId(null)
  }

  const handleResetQuestion = () => {
    setConnectionsByQ((prev) => ({ ...prev, [activeQuestion.id]: {} }))
    setCheckedByQ((prev) => ({ ...prev, [activeQuestion.id]: false }))
    setResultsByQ((prev) => ({ ...prev, [activeQuestion.id]: 'idle' }))
    setSelectedLeftId(null)
  }

  const handleShowAnswer = () => {
    const perfect: Record<string, string> = {}
    for (const p of activeQuestion.pairs) {
      perfect[p.id] = p.id
    }
    setConnectionsByQ((prev) => ({ ...prev, [activeQuestion.id]: perfect }))
    setCheckedByQ((prev) => ({ ...prev, [activeQuestion.id]: true }))
    setResultsByQ((prev) => ({ ...prev, [activeQuestion.id]: 'correct' }))
    setSelectedLeftId(null)
  }

  const goToQuestion = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= filteredQuestions.length) return
    setCurrentIdx(nextIndex)
    setSelectedLeftId(null)
  }

  const connectedCount = Object.keys(connections).length
  const totalPairs = activeQuestion.pairs.length
  const correctPairsCount = activeQuestion.pairs.filter((p) => connections[p.id] === p.id).length
  const completedQuestionsCount = filteredQuestions.filter(
    (q) => resultsByQ[q.id] === 'correct',
  ).length
  const progressPercent = Math.round(((safeIdx + 1) / filteredQuestions.length) * 100)

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-gray-900 font-sans py-6 sm:py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* ================= TOP BAR + FILTER ================= */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-red-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trang chủ</span>
          </Link>

          {/* Bộ lọc thể loại Matching */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-gray-200 shadow-sm text-xs font-semibold">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'text-to-text', label: 'Text → Text' },
              { id: 'text-to-image', label: 'Text → Image' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setModeFilter(tab.id as 'all' | 'text-to-text' | 'text-to-image')
                  setCurrentIdx(0)
                  setSelectedLeftId(null)
                }}
                className={`px-3 py-1.5 rounded-lg transition ${
                  modeFilter === tab.id
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-red-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ================= THẺ TRÊN CÙNG: TIÊU ĐỀ & DÃY SỐ CÂU ================= */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                MATCHING · MVP
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">
                {activeQuestion.badge}
              </span>
              <span className="text-xs text-gray-500">
                {filteredQuestions.length} bài tập · Đã hoàn thành {completedQuestionsCount}/
                {filteredQuestions.length}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-gray-900 mt-1.5">
              Luyện tập nối cặp từ vựng (Matching)
            </h1>
          </div>

          {/* Dãy ô số câu hỏi ở góc phải thẻ trên cùng */}
          <div className="flex items-center flex-wrap gap-2">
            {filteredQuestions.map((q, idx) => {
              const isCurrent = idx === safeIdx
              const status = resultsByQ[q.id] || 'idle'
              let pillStyle = 'bg-white border-gray-200 text-gray-700 hover:border-red-300'
              if (isCurrent) {
                pillStyle = 'bg-red-600 border-red-600 text-white shadow-sm'
              } else if (status === 'correct') {
                pillStyle = 'bg-emerald-500 border-emerald-500 text-white'
              } else if (status === 'wrong') {
                pillStyle = 'bg-red-50 border-red-400 text-red-600'
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goToQuestion(idx)}
                  className={`w-9 h-9 rounded-xl border text-xs font-extrabold transition flex items-center justify-center ${pillStyle}`}
                  title={`Câu ${idx + 1}: ${q.badge}`}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>
        </div>

        {/* ================= THẺ NỘI DUNG CÂU HỎI CHÍNH ================= */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Header thẻ câu hỏi: Thanh tiến trình + Số câu + Nút < > */}
          <div className="px-4 sm:px-6 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3 sm:gap-4">
            <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <span className="text-xs sm:text-sm font-extrabold text-gray-700 tabular-nums shrink-0">
              {safeIdx + 1}/{filteredQuestions.length}
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => goToQuestion(safeIdx - 1)}
                disabled={safeIdx === 0}
                aria-label="Câu trước"
                className="w-9 h-9 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => goToQuestion(safeIdx + 1)}
                disabled={safeIdx === filteredQuestions.length - 1}
                aria-label="Câu tiếp theo"
                className="w-9 h-9 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Nội dung bài tập Matching */}
          <div className="p-4 sm:p-6 space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold mb-2">
                {activeQuestion.mode === 'text-to-image' ? (
                  <ImageIcon className="w-3.5 h-3.5" />
                ) : (
                  <Type className="w-3.5 h-3.5" />
                )}
                <span>NỐI CẶP · {activeQuestion.badge.toUpperCase()}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
                {activeQuestion.title}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">{activeQuestion.instruction}</p>
            </div>

            {/* ================= BẢNG NỐI 2 CỘT + ĐƯỜNG NỐI SVG ================= */}
            <div
              ref={boardRef}
              className="relative rounded-2xl border border-gray-200/90 bg-[#F8FAFC] p-3.5 sm:p-6"
            >
              {/* Lớp SVG vẽ đường nối nét đứt giữa cột trái và cột phải */}
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
                aria-hidden="true"
              >
                {lines.map((line) => {
                  const midX = (line.x1 + line.x2) / 2
                  const pathD = `M ${line.x1} ${line.y1} C ${midX} ${line.y1}, ${midX} ${line.y2}, ${line.x2} ${line.y2}`
                  const strokeColor =
                    line.status === 'correct'
                      ? '#16A34A'
                      : line.status === 'wrong'
                        ? '#DC2626'
                        : '#2563EB'
                  return (
                    <g key={`${line.leftId}-${line.rightId}`}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="2.5"
                        strokeDasharray="6 5"
                        strokeLinecap="round"
                      />
                      <circle cx={line.x1} cy={line.y1} r="4" fill={strokeColor} />
                      <circle cx={line.x2} cy={line.y2} r="4" fill={strokeColor} />
                    </g>
                  )
                })}
              </svg>

              {/* 2 cột trái - phải */}
              <div className="relative z-20 grid grid-cols-2 gap-10 sm:gap-20 md:gap-28 items-stretch">
                {/* CỘT TRÁI (TEXT) */}
                <div className="space-y-3 flex flex-col justify-between">
                  {activeQuestion.pairs.map((pair) => {
                    const isSelected = selectedLeftId === pair.id
                    const connectedRightId = connections[pair.id]
                    const isConnected = Boolean(connectedRightId)
                    const isCorrect = isChecked && connectedRightId === pair.id
                    const isWrong = isChecked && isConnected && connectedRightId !== pair.id

                    let cardClass =
                      'bg-white border-gray-200 hover:border-blue-400 text-gray-900 shadow-sm'
                    if (isCorrect) {
                      cardClass = 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    } else if (isWrong) {
                      cardClass = 'bg-red-50 border-red-500 text-red-900'
                    } else if (isSelected) {
                      cardClass =
                        'bg-blue-50 border-blue-600 ring-2 ring-blue-200 text-blue-900 shadow-md'
                    } else if (isConnected) {
                      cardClass = 'bg-blue-50/50 border-blue-400 text-blue-950'
                    }

                    return (
                      <button
                        key={pair.id}
                        ref={(el) => {
                          leftRefs.current[pair.id] = el
                        }}
                        type="button"
                        draggable={!isChecked}
                        onDragStart={() => {
                          setDraggingLeftId(pair.id)
                          setSelectedLeftId(pair.id)
                        }}
                        onDragEnd={() => {
                          setDraggingLeftId(null)
                          setDragOverRightId(null)
                        }}
                        onClick={() => handleClickLeft(pair.id)}
                        className={`w-full relative rounded-xl border-2 px-3 sm:px-4 transition-all text-left flex items-center justify-between gap-2 ${
                          activeQuestion.mode === 'text-to-image'
                            ? 'min-h-[82px] sm:min-h-[92px]'
                            : 'min-h-[56px] sm:min-h-[60px]'
                        } ${cardClass} ${isChecked ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        <div className="min-w-0 py-1.5">
                          <div className="font-bold text-xs sm:text-sm md:text-[15px] leading-snug break-words">
                            {pair.left.text}
                          </div>
                          {pair.left.subtext && (
                            <div className="text-[11px] text-gray-400 mt-0.5">
                              {pair.left.subtext}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {pair.left.audioText && (
                            <span
                              role="button"
                              tabIndex={0}
                              onClick={(e) => speakWord(pair.left.audioText!, e)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  speakWord(pair.left.audioText!, e as unknown as React.MouseEvent)
                                }
                              }}
                              title="Nghe phát âm"
                              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-red-100 text-gray-500 hover:text-red-600 flex items-center justify-center transition"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </span>
                          )}
                          {isCorrect && <Check className="w-4 h-4 text-emerald-600" />}
                          {isWrong && <X className="w-4 h-4 text-red-600" />}
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* CỘT PHẢI (TEXT HOẶC IMAGE) */}
                <div className="space-y-3 flex flex-col justify-between">
                  {rightPairs.map((pair) => {
                    const connectedLeftId = getLeftConnectedToRight(pair.id)
                    const isConnected = Boolean(connectedLeftId)
                    const isCorrect = isChecked && connectedLeftId === pair.id
                    const isWrong = isChecked && isConnected && connectedLeftId !== pair.id
                    const isDragTarget = dragOverRightId === pair.id

                    let cardClass =
                      'bg-white border-gray-200 hover:border-blue-400 text-gray-900 shadow-sm'
                    if (isCorrect) {
                      cardClass = 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    } else if (isWrong) {
                      cardClass = 'bg-red-50 border-red-500 text-red-900'
                    } else if (isDragTarget) {
                      cardClass = 'bg-blue-50 border-blue-600 ring-2 ring-blue-200 scale-[1.02]'
                    } else if (isConnected) {
                      cardClass = 'bg-blue-50/50 border-blue-400 text-blue-950'
                    } else if (selectedLeftId) {
                      cardClass =
                        'bg-white border-blue-200 hover:border-blue-500 hover:bg-blue-50/40 text-gray-900'
                    }

                    return (
                      <button
                        key={pair.id}
                        ref={(el) => {
                          rightRefs.current[pair.id] = el
                        }}
                        type="button"
                        onDragOver={(e) => {
                          if (isChecked) return
                          e.preventDefault()
                          setDragOverRightId(pair.id)
                        }}
                        onDragLeave={() => setDragOverRightId(null)}
                        onDrop={(e) => {
                          e.preventDefault()
                          setDragOverRightId(null)
                          if (draggingLeftId) {
                            connectPair(draggingLeftId, pair.id)
                            setDraggingLeftId(null)
                          }
                        }}
                        onClick={() => handleClickRight(pair.id)}
                        className={`w-full relative rounded-xl border-2 transition-all flex items-center justify-center ${
                          pair.right.type === 'image'
                            ? 'p-2 min-h-[82px] sm:min-h-[92px]'
                            : 'px-3 sm:px-4 py-2 min-h-[56px] sm:min-h-[60px]'
                        } ${cardClass} ${isChecked ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        {pair.right.type === 'image' && pair.right.imageUrl ? (
                          <div className="flex items-center justify-center w-full">
                            <img
                              src={pair.right.imageUrl}
                              alt={pair.right.imageAlt || 'Hình minh họa'}
                              className="h-16 sm:h-[72px] w-auto max-w-full object-contain rounded-lg select-none pointer-events-none"
                            />
                          </div>
                        ) : (
                          <span className="font-semibold text-xs sm:text-sm md:text-[15px] text-center leading-snug break-words">
                            {pair.right.text}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Phản hồi kết quả sau khi bấm Kiểm tra */}
            {isChecked && (
              <div
                className={`rounded-xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3 ${
                  correctPairsCount === totalPairs
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div className="flex items-center gap-2.5 text-sm font-bold">
                  {correctPairsCount === totalPairs ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>
                        Chính xác tuyệt đối! Bạn đã nối đúng {correctPairsCount}/{totalPairs} cặp.
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                      <span>
                        Bạn nối đúng {correctPairsCount}/{totalPairs} cặp. Hãy thử lại hoặc xem đáp
                        án đúng nhé!
                      </span>
                    </>
                  )}
                </div>

                {correctPairsCount < totalPairs && (
                  <button
                    type="button"
                    onClick={handleShowAnswer}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 transition"
                  >
                    Xem đáp án đúng
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Thanh hành động đáy thẻ */}
          <div className="px-4 sm:px-6 py-4 border-t border-gray-100 bg-gray-50/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetQuestion}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs sm:text-sm font-semibold text-gray-700 transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại</span>
              </button>

              {safeIdx < filteredQuestions.length - 1 && (
                <button
                  type="button"
                  onClick={() => goToQuestion(safeIdx + 1)}
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs sm:text-sm font-semibold text-gray-600 transition"
                >
                  Bỏ qua
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs text-gray-500 hidden sm:inline">
                Đã nối {connectedCount}/{totalPairs} cặp
              </span>

              {isChecked && safeIdx < filteredQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToQuestion(safeIdx + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition"
                >
                  <span>Câu tiếp theo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCheck}
                  disabled={connectedCount === 0 || isChecked}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-sm transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kiểm tra</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
