export default function ResultScreen({ score, total, results, onRestart }) {
  const pct = score / total

  const verdict =
    pct === 1
      ? { title: 'MENTE MAESTRA', msg: 'Nadie te engaña. Ni Nietzsche disfrazado de Darth Vader.', emoji: '🧠' }
      : pct >= 0.8
      ? { title: 'IMPRESIONANTE', msg: 'Casi perfecto. Eres demasiado listo para este mundo.', emoji: '🔥' }
      : pct >= 0.6
      ? { title: 'PROMEDIO SOSPECHOSO', msg: 'Sabes algo, pero no todo. Gandhi te saluda con recelo.', emoji: '🤔' }
      : pct >= 0.4
      ? { title: 'CONFUNDIDO ÉPICO', msg: 'No sabes si Sócrates es un personaje de videojuego o no.', emoji: '😵' }
      : { title: 'CULTURALMENTE PERDIDO', msg: 'Hasta Master Chief llora por ti.', emoji: '💀' }

  return (
    <div className="screen result-screen">
      <div className="result-emoji">{verdict.emoji}</div>
      <h2 className="result-title">{verdict.title}</h2>
      <p className="result-msg">{verdict.msg}</p>

      <div className="result-score-big">
        <span className="score-num">{score}</span>
        <span className="score-sep">/</span>
        <span className="score-total">{total}</span>
      </div>

      <div className="results-breakdown">
        {results.map((r, i) => (
          <div key={i} className={`result-row ${r.isCorrect ? 'row-correct' : 'row-wrong'}`}>
            <span className="result-row-icon">{r.isCorrect ? '✓' : '✗'}</span>
            <div className="result-row-info">
              <span className="result-row-quote">
                "{r.question.quote.length > 60
                  ? r.question.quote.substring(0, 60) + '...'
                  : r.question.quote}"
              </span>
              <span className="result-row-chars">
                {r.question.correct_character.name} vs {r.question.distractor.name}
              </span>
            </div>
          </div>
        ))}
      </div>

      <button className="btn-restart" onClick={onRestart}>
        JUGAR DE NUEVO →
      </button>
    </div>
  )
}