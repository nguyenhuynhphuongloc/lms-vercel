import type { Metadata } from 'next'
import MatchingExercise from './MatchingExercise'

export const metadata: Metadata = {
  title: 'Bài tập Matching (Text → Text & Text → Image)',
  description: 'Luyện tập nối cặp từ vựng tiếng Anh dạng Text-to-Text và Text-to-Image.',
}

export default function StudentMatchingPage() {
  return <MatchingExercise />
}
