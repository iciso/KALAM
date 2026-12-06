"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shuffle, RefreshCw, CheckCircle2, ArrowRight, RotateCcw } from "lucide-react"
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
  { id: 1, arabic: "الرحمن", english: "The Most Merciful" },
  { id: 2, arabic: "الرحيم", english: "The Most Compassionate" },
  { id: 3, arabic: "الملك", english: "The King" },
  { id: 4, arabic: "القدوس", english: "The Holy" },
  { id: 5, arabic: "السلام", english: "The Source of Peace" },
  { id: 6, arabic: "المؤمن", english: "The Granter of Security" },
  { id: 7, arabic: "المهيمن", english: "The Guardian" },
  { id: 8, arabic: "العزيز", english: "The Mighty" },
  { id: 9, arabic: "الجبار", english: "The Compeller" },
  { id: 10, arabic: "المتكبر", english: "The Greatest" },
  { id: 11, arabic: "الخالق", english: "The Creator" },
  { id: 12, arabic: "البارئ", english: "The Originator" },
  { id: 13, arabic: "المصور", english: "The Fashioner" },
  { id: 14, arabic: "الغفار", english: "The All-Forgiving" },
  { id: 15, arabic: "القهار", english: "The Subduer" },
  { id: 16, arabic: "الوهاب", english: "The Bestower" },
  { id: 17, arabic: "الرزاق", english: "The Provider" },
  { id: 18, arabic: "الفتاح", english: "The Opener" },
  { id: 19, arabic: "العليم", english: "The All-Knowing" },
  { id: 20, arabic: "القابض", english: "The Constrictor" },
  { id: 21, arabic: "الباسط", english: "The Expander" },
  { id: 22, arabic: "الخافض", english: "The Abaser" },
  { id: 23, arabic: "الرافع", english: "The Exalter" },
  { id: 24, arabic: "المعز", english: "The Honorer" },
  { id: 25, arabic: "المذل", english: "The Humiliator" },
  { id: 26, arabic: "السميع", english: "The All-Hearing" },
  { id: 27, arabic: "البصير", english: "The All-Seeing" },
  { id: 28, arabic: "الحكم", english: "The Impartial Judge" },
  { id: 29, arabic: "العدل", english: "The Utterly Just" },
  { id: 30, arabic: "اللطيف", english: "The Subtle & Kind" },
  { id: 31, arabic: "الخبير", english: "The All-Aware" },
  { id: 32, arabic: "الحليم", english: "The Most Forbearing" },
  { id: 33, arabic: "العظيم", english: "The Magnificent" },
  { id: 34, arabic: "الغفور", english: "The Great Forgiver" },
  { id: 35, arabic: "الشكور", english: "The Most Appreciative" },
  { id: 36, arabic: "العلي", english: "The Most High" },
  { id: 37, arabic: "الكبير", english: "The Most Great" },
  { id: 38, arabic: "الحفيظ", english: "The Preserver" },
  { id: 39, arabic: "المقيت", english: "The Sustainer" },
  { id: 40, arabic: "الحسيب", english: "The Reckoner" },
  { id: 41, arabic: "الجليل", english: "The Majestic" },
  { id: 42, arabic: "الكريم", english: "The Most Generous" },
  { id: 43, arabic: "الرقيب", english: "The Watchful" },
  { id: 44, arabic: "المجيب", english: "The Responsive" },
  { id: 45, arabic: "الواسع", english: "The All-Encompassing" },
  { id: 46, arabic: "الحكيم", english: "The All-Wise" },
  { id: 47, arabic: "الودود", english: "The Most Loving" },
  { id: 48, arabic: "المجيد", english: "The Most Glorious" },
  { id: 49, arabic: "الباعث", english: "The Resurrector" },
  { id: 50, arabic: "الشهيد", english: "The All-Witnessing" },
  { id: 51, arabic: "الحق", english: "The Absolute Truth" },
  { id: 52, arabic: "الوكيل", english: "The Trustee" },
  { id: 53, arabic: "القوي", english: "The All-Strong" },
  { id: 54, arabic: "المتين", english: "The Firm" },
  { id: 55, arabic: "الولي", english: "The Protecting Friend" },
  { id: 56, arabic: "الحميد", english: "The Praiseworthy" },
  { id: 57, arabic: "المحصي", english: "The All-Enumerating" },
  { id: 58, arabic: "المبدئ", english: "The Originator of Creation" },
  { id: 59, arabic: "المعيد", english: "The Restorer" },
  { id: 60, arabic: "المحيي", english: "The Giver of Life" },
  { id: 61, arabic: "المميت", english: "The Bringer of Death" },
  { id: 62, arabic: "الحي", english: "The Ever-Living" },
  { id: 63, arabic: "القيوم", english: "The Self-Subsisting" },
  { id: 64, arabic: "الواجد", english: "The Perceiver" },
  { id: 65, arabic: "الماجد", english: "The Illustrious" },
  { id: 66, arabic: "الواحد", english: "The One" },
  { id: 67, arabic: "الأحد", english: "The Unique" },
  { id: 68, arabic: "الصمد", english: "The Eternal Refuge" },
  { id: 69, arabic: "القادر", english: "The Omnipotent" },
  { id: 70, arabic: "المقتدر", english: "The All-Determiner" },
  { id: 71, arabic: "المقدم", english: "The Expediter" },
  { id: 72, arabic: "المؤخر", english: "The Delayer" },
  { id: 73, arabic: "الأول", english: "The First" },
  { id: 74, arabic: "الآخر", english: "The Last" },
  { id: 75, arabic: "الظاهر", english: "The Manifest" },
  { id: 76, arabic: "الباطن", english: "The Hidden" },
  { id: 77, arabic: "الوالي", english: "The Governor" },
  { id: 78, arabic: "المتعالي", english: "The Self-Exalted" },
  { id: 79, arabic: "البر", english: "The Source of Goodness" },
  { id: 80, arabic: "التواب", english: "The Accepter of Repentance" },
  { id: 81, arabic: "المنتقم", english: "The Avenger" },
  { id: 82, arabic: "العفو", english: "The Pardoner" },
  { id: 83, arabic: "الرؤوف", english: "The Most Kind" },
  { id: 84, arabic: "مالك الملك", english: "Master of the Kingdom" },
  { id: 85, arabic: "ذو الجلال والإكرام", english: "Lord of Majesty and Generosity" },
  { id: 86, arabic: "المقسط", english: "The Equitable" },
  { id: 87, arabic: "الجامع", english: "The Gatherer" },
  { id: 88, arabic: "الغني", english: "The Self-Sufficient" },
  { id: 89, arabic: "المغني", english: "The Enricher" },
  { id: 90, arabic: "المانع", english: "The Withholder" },
  { id: 91, arabic: "الضار", english: "The Distresser" },
  { id: 92, arabic: "النافع", english: "The Propitious" },
  { id: 93, arabic: "النور", english: "The Light" },
  { id: 94, arabic: "الهادي", english: "The Guide" },
  { id: 95, arabic: "البديع", english: "The Incomparable Originator" },
  { id: 96, arabic: "الباقي", english: "The Everlasting" },
  { id: 97, arabic: "الوارث", english: "The Inheritor" },
  { id: 98, arabic: "الرشيد", english: "The Guide to the Right Path" },
  { id: 99, arabic: "الصبور", english: "The Patient" },
]

const PAIRS_PER_SESSION = 10
const TOTAL_NAMES = divineAttributes.length // 99
const TOTAL_SESSIONS = Math.ceil(TOTAL_NAMES / PAIRS_PER_SESSION) // 10 sessions (9x10 + 1x9)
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
  const [unplayedPool, setUnplayedPool] = useState<DivineAttribute[]>([])
  const [sessionNumber, setSessionNumber] = useState<number>(1)
  const [sessionTargetPairs, setSessionTargetPairs] = useState<number>(PAIRS_PER_SESSION)
  const [totalMastered, setTotalMastered] = useState<number>(0)

  const [cards, setCards] = useState<GameCard[]>([])
  const [flippedIndices, setFlippedIndices] = useState<number[]>([])
  const [matchedPairs, setMatchedPairs] = useState<number>(0)
  const [moves, setMoves] = useState<number>(0)
  const [sessionComplete, setSessionComplete] = useState<boolean>(false)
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

  const startSessionFromPool = (
    availablePool: DivineAttribute[],
    nextSessionNum: number,
    masteredSoFar: number
  ) => {
    clearPendingTimeout()

    // If pool is empty, start a brand-new shuffled 99-Name cycle
    const activePool =
      availablePool.length > 0 ? availablePool : shuffleArray(divineAttributes)
    const effectiveSessionNum = availablePool.length > 0 ? nextSessionNum : 1
    const effectiveMastered = availablePool.length > 0 ? masteredSoFar : 0

    const sessionAttributes = activePool.slice(0, PAIRS_PER_SESSION)
    const remainingAfterThisSession = activePool.slice(sessionAttributes.length)

    const cardPairs: GameCard[] = sessionAttributes.flatMap((attr) => [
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

    setUnplayedPool(remainingAfterThisSession)
    setSessionNumber(effectiveSessionNum)
    setSessionTargetPairs(sessionAttributes.length)
    setTotalMastered(effectiveMastered)
    setCards(shuffleArray(cardPairs))
    setFlippedIndices([])
    setMatchedPairs(0)
    setMoves(0)
    setSessionComplete(false)
    setScore(INITIAL_SCORE)
    setIsChecking(false)
    setStatusMessage(
      `Session ${effectiveSessionNum} of ${TOTAL_SESSIONS}: Match all ${sessionAttributes.length} unplayed Names of Allah.`
    )
  }

  const resetFullCycle = () => {
    const freshShuffledDeck = shuffleArray(divineAttributes)
    startSessionFromPool(freshShuffledDeck, 1, 0)
  }

  const startNextSession = () => {
    startSessionFromPool(unplayedPool, sessionNumber + 1, totalMastered)
  }

  useEffect(() => {
    resetFullCycle()
    return () => clearPendingTimeout()
  }, [])

  const handleCardClick = (index: number) => {
    if (isChecking || sessionComplete) return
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
        setTotalMastered((prev) => prev + 1)
        setMatchedPairs((prev) => {
          const nextMatched = prev + 1
          if (nextMatched === sessionTargetPairs) {
            setSessionComplete(true)
            const isFullCycleDone = unplayedPool.length === 0
            setStatusMessage(
              isFullCycleDone
                ? "Masha'Allah! You have completed all 99 Names of Allah across all 10 sessions!"
                : `Session ${sessionNumber} complete! Proceed to Session ${sessionNumber + 1} for the next unplayed Names.`
            )
          } else {
            setStatusMessage(`Correct match (#${firstCard.attributeId}): ${arabicText} — ${englishText}`)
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

  const allNinetyNineCompleted = sessionComplete && unplayedPool.length === 0

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            Match the 99 Names of Allah (Al-Asma-ul-Husna)
          </CardTitle>
          <CardDescription className="text-center">
            Session {sessionNumber} of {TOTAL_SESSIONS} • {totalMastered} / {TOTAL_NAMES} Names Mastered ({unplayedPool.length} remaining)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap justify-center gap-6 mb-4">
            <div className="flex items-center gap-2">
              <span className="font-bold">Session Pairs:</span> {matchedPairs}/{sessionTargetPairs}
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

          <p className="text-center text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md py-2 px-4 max-w-2xl mx-auto mb-4">
            {statusMessage}
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-4">
            {sessionComplete && !allNinetyNineCompleted && (
              <Button
                onClick={startNextSession}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
              >
                Next Session ({sessionNumber + 1}/{TOTAL_SESSIONS})
                <ArrowRight size={16} />
              </Button>
            )}
            <Button
              onClick={resetFullCycle}
              variant={sessionComplete ? "outline" : "default"}
              className={
                sessionComplete
                  ? "flex items-center gap-2"
                  : "flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
              }
            >
              <RotateCcw size={16} />
              Restart Full 99-Name Cycle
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
                        <CheckCircle2 size={12} /> Matched (#{card.attributeId})
                      </span>
                    )}
                  </motion.div>
                </motion.div>
              )
            })}
          </div>

          {sessionComplete && (
            <div className="mt-6 text-center p-4 rounded-lg bg-emerald-50/70 border border-emerald-200">
              <div className="text-xl font-bold text-emerald-700 mb-1">
                {allNinetyNineCompleted
                  ? "Alhamdulillah! All 99 Names of Allah Matched!"
                  : `Session ${sessionNumber} of ${TOTAL_SESSIONS} Completed!`}
              </div>
              <div className="text-gray-700 text-sm mb-3">
                You matched all {sessionTargetPairs} pairs in {moves} moves with a score of {score}.
                {!allNinetyNineCompleted &&
                  ` ${unplayedPool.length} unplayed Names remain in this cycle.`}
              </div>
              {!allNinetyNineCompleted ? (
                <Button
                  onClick={startNextSession}
                  className="bg-emerald-600 hover:bg-emerald-700 inline-flex items-center gap-2"
                >
                  Continue to Session {sessionNumber + 1}
                  <ArrowRight size={16} />
                </Button>
              ) : (
                <Button
                  onClick={resetFullCycle}
                  className="bg-emerald-600 hover:bg-emerald-700 inline-flex items-center gap-2"
                >
                  <RefreshCw size={16} />
                  Play All 99 Names Again
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
