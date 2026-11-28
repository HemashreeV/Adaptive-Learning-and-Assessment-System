/**
 * QuizQuestion — renders a single MCQ question with selectable options.
 *
 * Props:
 *   question       { text, options: string[] }
 *   questionNumber number  (1-based)
 *   total          number
 *   selected       number | null  (index of selected option)
 *   revealed       bool  (show correct/wrong state after submission)
 *   correctIndex   number | null
 *   onSelect       (index) => void
 */
export default function QuizQuestion({
  question,
  questionNumber,
  total,
  selected,
  revealed = false,
  correctIndex = null,
  onSelect,
}) {
  const letters = ['A', 'B', 'C', 'D', 'E']

  function getOptionClass(idx) {
    if (!revealed) return selected === idx ? 'selected' : ''
    if (idx === correctIndex)                        return 'correct'
    if (idx === selected && idx !== correctIndex)    return 'wrong'
    return ''
  }

  return (
    <div>
      {/* Progress label */}
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
        Question {questionNumber} of {total}
      </div>

      {/* Question text */}
      <p className="quiz-question">{question.text}</p>

      {/* Options */}
      <div className="quiz-options">
        {question.options.map((opt, idx) => (
          <button
            key={idx}
            className={`quiz-option ${getOptionClass(idx)}`}
            onClick={() => !revealed && onSelect?.(idx)}
            disabled={revealed}
            style={{ textAlign: 'left' }}
          >
            <span className="quiz-option-letter">{letters[idx]}</span>
            <span style={{ flex: 1 }}>{opt}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
