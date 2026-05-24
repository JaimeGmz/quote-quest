import { useState, useEffect } from 'react'

export default function GameScreen({ question, round, total, score, onAnswer }) {
  const [phase, setPhase] = useState('question')
  const [selected, setSelected] = useState(null)
  const [options, setOptions] = useState([])

  useEffect(() => {
    const opts = [
      { ...question.correct_character, isCorrect: true },
      { ...question.distractor, isCorrect: false },
    ]
    if (Math.random() > 0.5) opts.reverse()
    setOptions(opts)
    setPhase('question')
    setSelected(null)
  }, [question])

  const handleSelect = (option) => {
    if (phase === 'reveal') return
    setSelected(option)
    setPhase('reveal')
    setTimeout(() => {
      onAnswer(option.isCorrect, question, option.name)
    }, 4000)
  }

  const getOptionClass = (option) => {
    if (phase === 'question') return 'option-btn'
    if (option.isCorrect) return 'option-btn correct'
    if (selected?.name === option.name && !option.isCorrect) return 'option-btn wrong'
    return 'option-btn neutral'
  }

  return (
    <div className="screen game-screen">
      <div className="game-header">
        <div className="round-indicator">
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className={`round-dot ${i < round - 1 ? 'done' : i === round - 1 ? 'current' : ''}`}
            />
          ))}
        </div>
        <div className="score-display">
          <span className="score-label">SCORE</span>
          <span className="score-value">{score}</span>
        </div>
      </div>

      <div className="quote-container">
        <span className="quote-mark open">"</span>
        <blockquote className="quote-text">{question.quote}</blockquote>
        <span className="quote-mark close">"</span>
      </div>

      <p className="question-prompt">¿Quién dijo esto?</p>

      <div className="options-grid">
        {options.map((option, i) => (
          <button
            key={i}
            className={getOptionClass(option)}
            onClick={() => handleSelect(option)}
            disabled={phase === 'reveal'}
          >
            <div className="option-inner">
              {option.image && (
                <img
                  src={option.image}
                  alt={option.name}
                  className="char-image"
                />
              )}
              <span className={`type-badge ${option.type}`}>
                {option.type === 'real' ? '● REAL' : '◆ FICTICIO'}
              </span>
              <span className="char-name">{option.name}</span>
              <span className="char-context">{option.context}</span>
            </div>
            {phase === 'reveal' && option.isCorrect && (
              <span className="result-icon correct-icon">✓</span>
            )}
            {phase === 'reveal' && !option.isCorrect && selected?.name === option.name && (
              <span className="result-icon wrong-icon">✗</span>
            )}
          </button>
        ))}
      </div>

      {phase === 'reveal' && (
        <div className={`explanation-panel ${selected?.isCorrect ? 'correct-panel' : 'wrong-panel'}`}>
          <div className="explanation-verdict">
            {selected?.isCorrect ? '✓ CORRECTO' : '✗ INCORRECTO'}
          </div>
          <p className="explanation-text">{question.explanation}</p>
          {!selected?.isCorrect && (
            <p className="why-confusing">
              <em>Por qué confunde:</em> {question.why_confusing}
            </p>
          )}
        </div>
      )}
    </div>
  )
}