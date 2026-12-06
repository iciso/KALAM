"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shuffle, RefreshCw, CheckCircle2 } from "lucide-react"
import { motion } from "framer-motion"
import { ImanOMeter } from "@/components/score"

interface DivineAttribute {
  id: number
  arabic: string
  english: string
}

interface GameCard {
  uid: string
  attributeId: number
  content: string
  type: "arabic" | "english"
  matched: boolean
  flipped: boolean
}

const divineAttributes: DivineAttribute[] = [
  { arabic: "الرحمن", english: "The Most Merciful", id: 1 },
  { arabic: "الرحيم", english: "The Most Compassionate", id: 2 },
  { arabic: "الملك", english: "The King", id: 3 },
  { arabic: "القدوس", english: "The Holy", id: 4 },
  { arabic: "السلام", english: "The Source of Peace", id: 5 },
  { arabic: "المؤمن", english: "The Granter of Security", id: 6 },
  { arabic: "المهيمن", english: "The Guardian", id: 7 },
  { arabic: "العزيز", english: "The Mighty", id: 8 },
  { arabic: "الجبار", english: "The Compeller", id: 9 },
  { arabic: "المتكبر", english: "The Greatest", id: 10 },
  { arabic: "الخالق", english: "The Creator", id: 11 },
  { arabic: "البارئ", english: "The Originator", id: 12 },
  { arabic: "المصور", english: "The Fashioner", id: 13 },
  { arabic: "الغفار", english: "The All-Forgiving", id: 14 },
  { arabic: "القهار", english: "The Subduer", id: 15 },
  { arabic: "الوهاب", english: "The Bestower", id: 16 },
  { arabic: "الرزاق", english: "The Provider", id: 17 },
  { arabic: "الفتاح", english: "The Opener", id: 18 },
  { arabic: "العليم", english: "The All-Knowing", id: 19 },
  { arabic: "القابض", english: "The Constrictor", id: 20 },
]

const PAIRS_PER_GAME = 10
const INITIAL_SCORE = 1000

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function DivineAttributesMatchingGame() {
  const [cards, setCards] = useState<GameCard[]>([])
  const [flippedIndices, setFlippedIndices] = useState<number[]>([])
  const [matchedPairs, setMatchedPairs] = useState<number>(0)
  const [moves, setMoves] = useState<number>(0)
  const [gameComplete, setGameComplete] = useState<boolean>(false)
  const [score, setScore] = useState<number>(INITIAL_SCORE)
  const [statusMessage, setStatusMessage] = useState<string>(
    "Select two cards to match an Arabic name with its English meaning."
  )
  const [isChecking, setIsChecking] = useState<boolean>(false)

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearPendingTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const initializeGame = () => {
    clearPendingTimeout()
    setFlippedIndices([])
    setMatchedPairs(0)
    setMoves(0)
    setGameComplete(false)
    setScore(INITIAL_SCORE)
    setIsChecking(false)
    setStatusMessage("Select two cards to match an Arabic name with its English meaning.")

    const selectedAttributes = shuffleArray(divineAttributes).slice(0, PAIRS_PER_GAME)

    const cardPairs: GameCard[] = selectedAttributes.flatMap((attr) => [
      {
        uid: `${attr.id}-arabic`,
        attributeId: attr.id,
        content: attr.arabic,
        type: "arabic",
        matched: false,
        flipped: false,
      },
      {
        uid: `${attr.id}-english`,
        attributeId: attr.id,
        content: attr.english,
        type: "english",
        matched: false,
        flipped: false,
      },
    ])

    setCards(shuffleArray(cardPairs))
  }

  useEffect(() => {
    initializeGame()
    return () => clearPendingTimeout()
  }, [])

  const handleCardClick = (index: number) => {
    if (isChecking || gameComplete) return
    const targetCard = cards[index]
    if (!targetCard || targetCard.flipped || targetCard.matched) return
    if (flippedIndices.includes(index) || flippedIndices.length >= 2) return

    const updatedCards = cards.map((card, idx) =>
      idx === index ? { ...card, flipped: true } : card
    )
    const nextFlipped = [...flippedIndices, index]

    setCards(updatedCards)
    setFlippedIndices(nextFlipped)

    if (nextFlipped.length < 2) return

    const [firstIdx, secondIdx] = nextFlipped
    const firstCard = updatedCards[firstIdx]
    const secondCard = updatedCards[secondIdx]

    setMoves((prev) => prev + 1)

    const isMatch =
      firstCard.attributeId === secondCard.attributeId &&
      firstCard.type !== secondCard.type

    if (isMatch) {
      setIsChecking(true)
      const arabicText = firstCard.type === "arabic" ? firstCard.content : secondCard.content
      const englishText = firstCard.type === "english" ? firstCard.content : secondCard.content

      timeoutRef.current = setTimeout(() => {
        setCards((prevCards) =>
          prevCards.map((card, idx) =>
            idx === firstIdx || idx === secondIdx ? { ...card, matched: true } : card
          )
        )
        setMatchedPairs((prev) => {
          const nextMatched = prev + 1
          if (nextMatched === PAIRS_PER_GAME) {
            setGameComplete(true)
            setStatusMessage("Masha'Allah! You matched all 10 pairs.")
          } else {
            setStatusMessage(`Correct match: ${arabicText} — ${englishText}`)
          }
          return nextMatched
        })
        setFlippedIndices([])
        setIsChecking(false)
      }, 450)
    } else {
      setIsChecking(true)
      setStatusMessage("Not a match. Try another pair.")
      setScore((prev) => Math.max(0, prev - 20))

      timeoutRef.current = setTimeout(() => {
        setCards((prevCards) =>
          prevCards.map((card, idx) =>
            idx === firstIdx || idx === secondIdx ? { ...card, flipped: false } : card
          )
        )
        setFlippedIndices([])
        setIsChecking(false)
      }, 950)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Match Names of Allah</CardTitle>
          <CardDescription className="text-center">
            Match the Arabic names of Allah with their English meanings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap justify-center gap-6 mb-4">
            <div className="flex items-center gap-2">
              <span className="font-bold">Pairs:</span> {matchedPairs}/{PAIRS_PER_GAME}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold">Moves:</span> {moves}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold">Score:</span> {score}
            </div>
          </div>

          <div className="w-full max-w-md mx-auto mb-4">
            <ImanOMeter score={score} maxScore={INITIAL_SCORE} />
          </div>

          <p className="text-center text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md py-2 px-4 max-w-xl mx-auto mb-4">
            {statusMessage}
          </p>

          <div className="flex justify-center mb-4">
            <Button
              onClick={initializeGame}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
            >
              <RefreshCw size={16} />
              New Game
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-4">
            {cards.map((card, index) => {
              const isRevealed = card.flipped || card.matched
              return (
                <motion.div
                  key={card.uid}
                  className={`relative h-24 rounded-lg shadow-md ${
                    card.matched ? "cursor-default ring-2 ring-emerald-500" : "cursor-pointer"
                  }`}
                  onClick={() => handleCardClick(index)}
                  whileHover={{ scale: card.matched || isChecking ? 1 : 1.04 }}
                  whileTap={{ scale: card.matched || isChecking ? 1 : 0.96 }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-lg bg-emerald-600 flex items-center justify-center text-white p-2"
                    animate={{ rotateY: isRevealed ? 180 : 0 }}
                    transition={{ duration: 0.45 }}
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <div className="text-center">
                      <Shuffle size={24} className="mx-auto" />
                      <div className="text-xs mt-1">Divine Attribute</div>
                    </div>
                  </motion.div>

                  <motion.div
                    className={`absolute inset-0 rounded-lg flex flex-col items-center justify-center p-2 text-center ${
                      card.matched
                        ? "bg-emerald-100 text-emerald-950"
                        : card.type === "arabic"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-blue-100 text-blue-900"
                    }`}
                    initial={{ rotateY: -180 }}
                    animate={{ rotateY: isRevealed ? 0 : -180 }}
                    transition={{ duration: 0.45 }}
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <div
                      className={`${
                        card.type === "arabic" ? "text-xl font-arabic" : "text-sm"
                      } font-semibold`}
                    >
                      {card.content}
                    </div>
                    {card.matched && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 size={12} /> Matched
                      </span>
                    )}
                  </motion.div>
                </motion.div>
              )
            })}
          </div>

          {gameComplete && (
            <div className="mt-6 text-center">
              <div className="text-xl font-bold text-emerald-600 mb-2">
                Congratulations! You completed the game!
              </div>
              <div className="text-gray-600">
                You found all {PAIRS_PER_GAME} pairs in {moves} moves with a score of {score}.
              </div>
              <Button
                onClick={initializeGame}
                className="mt-4 bg-emerald-600 hover:bg-emerald-700"
              >
                Play Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
