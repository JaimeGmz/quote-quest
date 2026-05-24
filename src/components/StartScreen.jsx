export default function StartScreen({ onStart, error, loading }) {
  return (
    <div className="screen start-screen">
      <div className="start-bg-quotes">
        <span className="bg-quote">"</span>
        <span className="bg-quote right">"</span>
      </div>

      <div className="start-content">
        <div className="start-badge">TRIVIA · NIVEL IMPOSIBLE</div>
        <h1 className="start-title">
          ¿Quién<br />Lo<br />Dijo?
        </h1>
        <p className="start-subtitle">
          Filósofos, villanos, héroes, dictadores y personajes ficticios.
          <br />
          Todos suenan igual cuando no sabes quién habla.
        </p>

        <div className="rules-grid">
          <div className="rule-card">
            <span className="rule-icon">📜</span>
            <span>Frases reales de personajes reales y ficticios</span>
          </div>
          <div className="rule-card">
            <span className="rule-icon">🎭</span>
            <span>Pairings imposibles e inesperados</span>
          </div>
          <div className="rule-card">
            <span className="rule-icon">🧠</span>
            <span>5 rondas para demostrar que sabes algo</span>
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <button className="btn-start" onClick={onStart} disabled={loading}>
          {loading ? (
            <span className="btn-loading">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </span>
          ) : (
            'COMENZAR →'
          )}
        </button>
      </div>
    </div>
  )
}