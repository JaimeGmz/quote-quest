import { useState, useCallback } from 'react'
import StartScreen from './components/StartScreen'
import GameScreen from './components/GameScreen'
import ResultScreen from './components/ResultScreen'
import LoadingScreen from './components/LoadingScreen'
import { generateQuote } from './services/gemini'
import './App.css'

const TOTAL_ROUNDS = 5

export default function App() {
  const [gameState, setGameState] = useState('start')
  const [currentRound, setCurrentRound] = useState(0)
  const [score, setScore] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [usedPairings, setUsedPairings] = useState([])
  const [roundResults, setRoundResults] = useState([])
  const [error, setError] = useState(null)
  const [startLoading, setStartLoading] = useState(false)

  const loadQuestion = useCallback(async (pairings) => {
    setGameState('loading')
    setError(null)
    try {
      const question = await generateQuote(pairings)
      setCurrentQuestion(question)
      setGameState('playing')
    } catch (e) {
      setError(e.message || 'Error al cargar la pregunta. Verifica tu API key.')
      setGameState('start')
      setStartLoading(false)
    }
  }, [])

  const handleStart = async () => {
    setStartLoading(true)
    setCurrentRound(0)
    setScore(0)
    setRoundResults([])
    setUsedPairings([])
    await loadQuestion([])
    setStartLoading(false)
  }

  const handleAnswer = (isCorrect, question, selectedName) => {
    const newScore = isCorrect ? score + 1 : score
    const newResults = [...roundResults, { isCorrect, question, selectedName }]
    setScore(newScore)
    setRoundResults(newResults)

    const newPairings = [
      ...usedPairings,
      `${question.correct_character.name} vs ${question.distractor.name}`,
    ]
    setUsedPairings(newPairings)

    const nextRound = currentRound + 1
    setCurrentRound(nextRound)

    setTimeout(() => {
      if (nextRound >= TOTAL_ROUNDS) {
        setGameState('results')
      } else {
        loadQuestion(newPairings)
      }
    }, 4200)
  }

  const handleRestart = () => {
    setGameState('start')
    setCurrentQuestion(null)
    setError(null)
  }

  if (gameState === 'start')
    return <StartScreen onStart={handleStart} error={error} loading={startLoading} />
  if (gameState === 'loading')
    return <LoadingScreen round={currentRound + 1} total={TOTAL_ROUNDS} />
  if (gameState === 'playing')
    return (
      <GameScreen
        question={currentQuestion}
        round={currentRound + 1}
        total={TOTAL_ROUNDS}
        score={score}
        onAnswer={handleAnswer}
      />
    )
  if (gameState === 'results')
    return (
      <ResultScreen
        score={score}
        total={TOTAL_ROUNDS}
        results={roundResults}
        onRestart={handleRestart}
      />
    )
}