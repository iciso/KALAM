"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle, Clock, Home, RefreshCw, Trophy, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

interface AttributeItem {
  id: number
  arabic: string
  transliteration: string
  meaning: string
}

interface QuizItem {
  id: number
  question: string
  arabic: string
  transliteration: string
  meaning: string
  answer: string
  distractors: string[]
  explanation: string
}

const ALL_99_ATTRIBUTES: AttributeItem[] = [
  { id: 1, arabic: "الرَّحْمَٰن", transliteration: "Ar-Rahman", meaning: "The Most Merciful" },
  { id: 2, arabic: "الرَّحِيم", transliteration: "Ar-Raheem", meaning: "The Especially Merciful" },
  { id: 3, arabic: "الْمَلِك", transliteration: "Al-Malik", meaning: "The King; the Sovereign" },
  { id: 4, arabic: "الْقُدُّوس", transliteration: "Al-Quddus", meaning: "The Most Holy; the Pure" },
  { id: 5, arabic: "السَّلَام", transliteration: "As-Salam", meaning: "The Source of Peace" },
  { id: 6, arabic: "الْمُؤْمِن", transliteration: "Al-Mu'min", meaning: "The Giver of security" },
  { id: 7, arabic: "الْمُهَيْمِن", transliteration: "Al-Muhaymin", meaning: "The Guardian; the Overseer" },
  { id: 8, arabic: "الْعَزِيز", transliteration: "Al-Aziz", meaning: "The Almighty" },
  { id: 9, arabic: "الْجَبَّار", transliteration: "Al-Jabbar", meaning: "The Compeller; the Restorer" },
  { id: 10, arabic: "الْمُتَكَبِّر", transliteration: "Al-Mutakabbir", meaning: "The Supremely Great" },
  { id: 11, arabic: "الْخَالِق", transliteration: "Al-Khaliq", meaning: "The Creator" },
  { id: 12, arabic: "الْبَارِئ", transliteration: "Al-Bari'", meaning: "The Originator" },
  { id: 13, arabic: "الْمُصَوِّر", transliteration: "Al-Musawwir", meaning: "The Fashioner" },
  { id: 14, arabic: "الْغَفَّار", transliteration: "Al-Ghaffar", meaning: "The All-Forgiving" },
  { id: 15, arabic: "الْقَهَّار", transliteration: "Al-Qahhar", meaning: "The Subduer" },
  { id: 16, arabic: "الْوَهَّاب", transliteration: "Al-Wahhab", meaning: "The Bestower" },
  { id: 17, arabic: "الرَّزَّاق", transliteration: "Ar-Razzaq", meaning: "The Provider" },
  { id: 18, arabic: "الْفَتَّاح", transliteration: "Al-Fattah", meaning: "The Opener; the Judge" },
  { id: 19, arabic: "الْعَلِيم", transliteration: "Al-Alim", meaning: "The All-Knowing" },
  { id: 20, arabic: "الْقَابِض", transliteration: "Al-Qabid", meaning: "The Withholder" },
  { id: 21, arabic: "الْبَاسِط", transliteration: "Al-Basit", meaning: "The Expander" },
  { id: 22, arabic: "الْخَافِض", transliteration: "Al-Khafid", meaning: "The Abaser" },
  { id: 23, arabic: "الرَّافِع", transliteration: "Ar-Rafi", meaning: "The Exalter" },
  { id: 24, arabic: "الْمُعِزّ", transliteration: "Al-Mu'izz", meaning: "The Giver of honour" },
  { id: 25, arabic: "الْمُذِلّ", transliteration: "Al-Mudhill", meaning: "The One who humbles" },
  { id: 26, arabic: "السَّمِيع", transliteration: "As-Sami", meaning: "The All-Hearing" },
  { id: 27, arabic: "الْبَصِير", transliteration: "Al-Basir", meaning: "The All-Seeing" },
  { id: 28, arabic: "الْحَكَم", transliteration: "Al-Hakam", meaning: "The Judge" },
  { id: 29, arabic: "الْعَدْل", transliteration: "Al-Adl", meaning: "The Just" },
  { id: 30, arabic: "اللَّطِيف", transliteration: "Al-Latif", meaning: "The Subtle; the Gentle" },
  { id: 31, arabic: "الْخَبِير", transliteration: "Al-Khabir", meaning: "The All-Aware" },
  { id: 32, arabic: "الْحَلِيم", transliteration: "Al-Halim", meaning: "The Forbearing" },
  { id: 33, arabic: "الْعَظِيم", transliteration: "Al-Azim", meaning: "The Magnificent" },
  { id: 34, arabic: "الْغَفُور", transliteration: "Al-Ghafur", meaning: "The Most Forgiving" },
  { id: 35, arabic: "الشَّكُور", transliteration: "Ash-Shakur", meaning: "The Appreciative" },
  { id: 36, arabic: "الْعَلِيّ", transliteration: "Al-Aliyy", meaning: "The Most High" },
  { id: 37, arabic: "الْكَبِير", transliteration: "Al-Kabir", meaning: "The Most Great" },
  { id: 38, arabic: "الْحَفِيظ", transliteration: "Al-Hafiz", meaning: "The Preserver" },
  { id: 39, arabic: "الْمُقِيت", transliteration: "Al-Muqit", meaning: "The Sustainer" },
  { id: 40, arabic: "الْحَسِيب", transliteration: "Al-Hasib", meaning: "The Reckoner; the Sufficient" },
  { id: 41, arabic: "الْجَلِيل", transliteration: "Al-Jalil", meaning: "The Majestic" },
  { id: 42, arabic: "الْكَرِيم", transliteration: "Al-Karim", meaning: "The Generous" },
  { id: 43, arabic: "الرَّقِيب", transliteration: "Ar-Raqib", meaning: "The Watchful" },
  { id: 44, arabic: "الْمُجِيب", transliteration: "Al-Mujib", meaning: "The Responsive" },
  { id: 45, arabic: "الْوَاسِع", transliteration: "Al-Wasi", meaning: "The All-Encompassing" },
  { id: 46, arabic: "الْحَكِيم", transliteration: "Al-Hakim", meaning: "The All-Wise" },
  { id: 47, arabic: "الْوَدُود", transliteration: "Al-Wadud", meaning: "The Most Loving" },
  { id: 48, arabic: "الْمَجِيد", transliteration: "Al-Majid", meaning: "The Glorious" },
  { id: 49, arabic: "الْبَاعِث", transliteration: "Al-Ba'ith", meaning: "The Resurrector" },
  { id: 50, arabic: "الشَّهِيد", transliteration: "Ash-Shahid", meaning: "The Witness" },
  { id: 51, arabic: "الْحَقّ", transliteration: "Al-Haqq", meaning: "The Truth" },
  { id: 52, arabic: "الْوَكِيل", transliteration: "Al-Wakil", meaning: "The Trustee; the Disposer of affairs" },
  { id: 53, arabic: "الْقَوِيّ", transliteration: "Al-Qawiyy", meaning: "The All-Strong" },
  { id: 54, arabic: "الْمَتِين", transliteration: "Al-Matin", meaning: "The Firm; the Steadfast" },
  { id: 55, arabic: "الْوَلِيّ", transliteration: "Al-Waliyy", meaning: "The Protecting Friend; the Patron" },
  { id: 56, arabic: "الْحَمِيد", transliteration: "Al-Hamid", meaning: "The Praiseworthy" },
  { id: 57, arabic: "الْمُحْصِي", transliteration: "Al-Muhsi", meaning: "The All-Enumerating; the Reckoner" },
  { id: 58, arabic: "الْمُبْدِئ", transliteration: "Al-Mubdi'", meaning: "The Originator; the Initiator" },
  { id: 59, arabic: "الْمُعِيد", transliteration: "Al-Mu'id", meaning: "The Restorer" },
  { id: 60, arabic: "الْمُحْيِي", transliteration: "Al-Muhyi", meaning: "The Giver of life" },
  { id: 61, arabic: "الْمُمِيت", transliteration: "Al-Mumit", meaning: "The Bringer of death" },
  { id: 62, arabic: "الْحَيّ", transliteration: "Al-Hayy", meaning: "The Ever-Living" },
  { id: 63, arabic: "الْقَيُّوم", transliteration: "Al-Qayyum", meaning: "The Self-Subsisting; the Sustainer" },
  { id: 64, arabic: "الْوَاجِد", transliteration: "Al-Wajid", meaning: "The Perceiver; the Finder" },
  { id: 65, arabic: "الْمَاجِد", transliteration: "Al-Majid", meaning: "The Illustrious; the Noble" },
  { id: 66, arabic: "الْوَاحِد", transliteration: "Al-Wahid", meaning: "The One" },
  { id: 67, arabic: "الْأَحَد", transliteration: "Al-Ahad", meaning: "The Unique; the Indivisible" },
  { id: 68, arabic: "الصَّمَد", transliteration: "As-Samad", meaning: "The Eternal Refuge; the Self-Sufficient" },
  { id: 69, arabic: "الْقَادِر", transliteration: "Al-Qadir", meaning: "The All-Capable; the Omnipotent" },
  { id: 70, arabic: "الْمُقْتَدِر", transliteration: "Al-Muqtadir", meaning: "The All-Determiner; the Powerful" },
  { id: 71, arabic: "الْمُقَدِّم", transliteration: "Al-Muqaddim", meaning: "The Expediter; the Promoter" },
  { id: 72, arabic: "الْمُؤَخِّر", transliteration: "Al-Mu'akhkhir", meaning: "The Delayer; the Deferrer" },
  { id: 73, arabic: "الْأَوَّل", transliteration: "Al-Awwal", meaning: "The First" },
  { id: 74, arabic: "الْآخِر", transliteration: "Al-Akhir", meaning: "The Last" },
  { id: 75, arabic: "الظَّاهِر", transliteration: "Az-Zahir", meaning: "The Manifest; the Evident" },
  { id: 76, arabic: "الْبَاطِن", transliteration: "Al-Batin", meaning: "The Hidden; the All-Aware" },
  { id: 77, arabic: "الْوَالِي", transliteration: "Al-Wali", meaning: "The Governor; the Patron" },
  { id: 78, arabic: "الْمُتَعَالِي", transliteration: "Al-Muta'ali", meaning: "The Most Exalted" },
  { id: 79, arabic: "الْبَرّ", transliteration: "Al-Barr", meaning: "The Source of All Goodness; the Beneficent" },
  { id: 80, arabic: "التَّوَّاب", transliteration: "At-Tawwab", meaning: "The Ever-Accepting of repentance" },
  { id: 81, arabic: "الْمُنْتَقِم", transliteration: "Al-Muntaqim", meaning: "The Avenger" },
  { id: 82, arabic: "الْعَفُوّ", transliteration: "Al-Afuww", meaning: "The Pardoner; the Eraser of sins" },
  { id: 83, arabic: "الرَّءُوف", transliteration: "Ar-Ra'uf", meaning: "The Most Kind; the Compassionate" },
  { id: 84, arabic: "مَالِكُ الْمُلْك", transliteration: "Malik-ul-Mulk", meaning: "Master of the Kingdom" },
  { id: 85, arabic: "ذُو الْجَلَالِ وَالْإِكْرَام", transliteration: "Dhul-Jalali wal-Ikram", meaning: "Lord of Majesty and Generosity" },
  { id: 86, arabic: "الْمُقْسِط", transliteration: "Al-Muqsit", meaning: "The Equitable; the Just" },
  { id: 87, arabic: "الْجَامِع", transliteration: "Al-Jami'", meaning: "The Gatherer" },
  { id: 88, arabic: "الْغَنِيّ", transliteration: "Al-Ghaniyy", meaning: "The Self-Sufficient; the Rich" },
  { id: 89, arabic: "الْمُغْنِي", transliteration: "Al-Mughni", meaning: "The Enricher" },
  { id: 90, arabic: "الْمَانِع", transliteration: "Al-Mani'", meaning: "The Withholder" },
  { id: 91, arabic: "الضَّارّ", transliteration: "Ad-Darr", meaning: "The Distresser" },
  { id: 92, arabic: "النَّافِع", transliteration: "An-Nafi'", meaning: "The Benefactor; the Propitious" },
  { id: 93, arabic: "النُّور", transliteration: "An-Nur", meaning: "The Light" },
  { id: 94, arabic: "الْهَادِي", transliteration: "Al-Hadi", meaning: "The Guide" },
  { id: 95, arabic: "الْبَدِيع", transliteration: "Al-Badi'", meaning: "The Incomparable Originator" },
  { id: 96, arabic: "الْبَاقِي", transliteration: "Al-Baqi", meaning: "The Everlasting; the Remaining" },
  { id: 97, arabic: "الْوَارِث", transliteration: "Al-Warith", meaning: "The Inheritor" },
  { id: 98, arabic: "الرشيد", transliteration: "Ar-Rashid", meaning: "The Guide to the Right Path" },
  { id: 99, arabic: "الصبور", transliteration: "As-Sabur", meaning: "The Patient" },
]

const QUESTIONS_PER_SESSION = 10
const MAX_TIME_PER_QUESTION = 30
const BASE_POINTS = 100
const TIME_BONUS = 3

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildQuestionBank(): QuizItem[] {
  return ALL_99_ATTRIBUTES.map((item) => {
    const distractors = shuffle(ALL_99_ATTRIBUTES.filter((other) => other.id !== item.id))
      .slice(0, 3)
      .map((other) => other.meaning)

    return {
      id: item.id,
      question: `What does "${item.transliteration}" mean?`,
      arabic: item.arabic,
      transliteration: item.transliteration,
      meaning: item.meaning,
      answer: item.meaning,
      distractors,
      explanation: `${item.arabic} (${item.transliteration}) means "${item.meaning}".`,
    }
  })
}

export default function DivineAttributesCategoryQuizPage() {
  const [allQuestions, setAllQuestions] = useState<QuizItem[]>([])
  const [currentSession, setCurrentSession] = useState(1)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [sessionScore, setSessionScore] = useState(0)
  const [sessionPoints, setSessionPoints] = useState(0)
  const [overallScore, setOverallScore] = useState(0)
  const [overallPoints, setOverallPoints] = useState(0)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(MAX_TIME_PER_QUESTION)
  const [questionStartTime, setQuestionStartTime] = useState(0)
  const [questionResults, setQuestionResults] = useState<
    Array<{ question: string; answer: string; correct: boolean; timeSpent: number; points: number }>
  >([])
  const [sessionTimeSpent, setSessionTimeSpent] = useState(0)
  const [totalTimeSpent, setTotalTimeSpent] = useState(0)
  const [showExplanation, setShowExplanation] = useState(false)

  useEffect(() => {
    setAllQuestions(shuffle(buildQuestionBank()))
  }, [])

  const totalQuestions = allQuestions.length || ALL_99_ATTRIBUTES.length
  const totalSessions = Math.max(1, Math.ceil(totalQuestions / QUESTIONS_PER_SESSION))
  const sessionQuestions = allQuestions.slice(
    (currentSession - 1) * QUESTIONS_PER_SESSION,
    currentSession * QUESTIONS_PER_SESSION,
  )
  const currentQuestion = sessionQuestions[currentQuestionIndex]
  const sessionCount = sessionQuestions.length || QUESTIONS_PER_SESSION
  const sessionProgress = sessionQuestions.length
    ? ((currentQuestionIndex + 1) / sessionQuestions.length) * 100
    : 0
  const overallProgress = totalQuestions
    ? (((currentSession - 1) * QUESTIONS_PER_SESSION + currentQuestionIndex + 1) / totalQuestions) * 100
    : 0

  const displayOptions = useMemo(
    () =>
      currentQuestion
        ? shuffle([currentQuestion.answer, ...currentQuestion.distractors]).map((text, index) => ({
            id: ["a", "b", "c", "d"][index],
            text,
          }))
        : [],
    [currentQuestion],
  )

  const correctOptionId = displayOptions.find((option) => option.text === currentQuestion?.answer)?.id

  useEffect(() => {
    if (!currentQuestion || isAnswered || quizCompleted) return
    if (questionStartTime === 0) setQuestionStartTime(Date.now())

    const timer = window.setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer)
          handleSubmit()
          return 0
        }
        return previous - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [currentQuestion, isAnswered, quizCompleted, questionStartTime, selectedOption, displayOptions])

  const handleSubmit = () => {
    if (!currentQuestion || isAnswered) return
    const timeSpent =
      questionStartTime > 0
        ? Math.min(MAX_TIME_PER_QUESTION, (Date.now() - questionStartTime) / 1000)
        : MAX_TIME_PER_QUESTION
    const correct =
      displayOptions.find((option) => option.id === selectedOption)?.text === currentQuestion.answer
    const earnedPoints = correct
      ? BASE_POINTS + Math.round((MAX_TIME_PER_QUESTION - timeSpent) * TIME_BONUS)
      : 0

    if (correct) setSessionScore((previous) => previous + 1)
    setSessionPoints((previous) => previous + earnedPoints)
    setSessionTimeSpent((previous) => previous + timeSpent)
    setQuestionResults((previous) => [
      ...previous,
      {
        question: currentQuestion.question,
        answer: currentQuestion.answer,
        correct,
        timeSpent,
        points: earnedPoints,
      },
    ])
    setIsAnswered(true)
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < sessionQuestions.length - 1) {
      setCurrentQuestionIndex((previous) => previous + 1)
      setSelectedOption(null)
      setIsAnswered(false)
      setTimeLeft(MAX_TIME_PER_QUESTION)
      setQuestionStartTime(0)
      setShowExplanation(false)
      return
    }

    setOverallScore((previous) => previous + sessionScore)
    setOverallPoints((previous) => previous + sessionPoints)
    setTotalTimeSpent((previous) => previous + sessionTimeSpent)
    setQuizCompleted(true)
  }

  const startNextSession = () => {
    setCurrentSession((previous) => Math.min(totalSessions, previous + 1))
    setCurrentQuestionIndex(0)
    setSelectedOption(null)
    setIsAnswered(false)
    setSessionScore(0)
    setSessionPoints(0)
    setQuestionResults([])
    setSessionTimeSpent(0)
    setQuizCompleted(false)
    setTimeLeft(MAX_TIME_PER_QUESTION)
    setQuestionStartTime(0)
    setShowExplanation(false)
  }

  const resetQuiz = () => {
    setAllQuestions(shuffle(buildQuestionBank()))
    setCurrentSession(1)
    setCurrentQuestionIndex(0)
    setSelectedOption(null)
    setIsAnswered(false)
    setSessionScore(0)
    setSessionPoints(0)
    setOverallScore(0)
    setOverallPoints(0)
    setQuestionResults([])
    setSessionTimeSpent(0)
    setTotalTimeSpent(0)
    setQuizCompleted(false)
    setTimeLeft(MAX_TIME_PER_QUESTION)
    setQuestionStartTime(0)
    setShowExplanation(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-emerald-800 text-white py-4">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Divine Attributes Quiz (99 Names)</h1>
          <div className="flex space-x-2">
            <Link href="/quizzes/categories">
              <Button variant="ghost" size="icon" title="Back to Categories">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="icon" title="Home">
                <Home className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!quizCompleted && currentQuestion ? (
          <>
            <div className="mb-4">
              <div className="flex justify-between mb-1 text-sm text-gray-600 dark:text-gray-400">
                <span>
                  Session {currentSession} of {totalSessions}
                </span>
                <span>
                  Question {currentQuestionIndex + 1} of {sessionQuestions.length}
                </span>
              </div>
              <Progress value={sessionProgress} className="h-2" />
              <div className="flex justify-between mt-3 mb-1 text-sm text-gray-600 dark:text-gray-400">
                <span>Overall category progress ({totalQuestions} questions)</span>
                <span>{Math.min(100, Math.round(overallProgress))}%</span>
              </div>
              <Progress value={overallProgress} className="h-2 bg-emerald-100 dark:bg-emerald-900" />
              <div className="flex justify-between mt-2 text-sm text-gray-600 dark:text-gray-400">
                <span>
                  Session score: {sessionScore}/{currentQuestionIndex + (isAnswered ? 1 : 0)}
                </span>
                <span className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  {timeLeft}s
                </span>
              </div>
            </div>

            <div className="mb-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-100">
              {totalSessions} sessions · Up to {QUESTIONS_PER_SESSION} questions per session ·{" "}
              {BASE_POINTS} points for a correct answer plus up to{" "}
              {MAX_TIME_PER_QUESTION * TIME_BONUS} time-bonus points.
            </div>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
                <p dir="rtl" className="pt-2 text-3xl font-arabic text-right">
                  {currentQuestion.arabic}
                </p>
              </CardHeader>
              <CardContent>
                <RadioGroup value={selectedOption || ""} className="space-y-4">
                  {displayOptions.map((option) => (
                    <div
                      key={option.id}
                      className={`flex items-center space-x-2 rounded-lg border p-4 ${
                        isAnswered && option.id === correctOptionId
                          ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                          : isAnswered &&
                              option.id === selectedOption &&
                              option.id !== correctOptionId
                            ? "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                            : "hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                      onClick={() => !isAnswered && setSelectedOption(option.id)}
                    >
                      <RadioGroupItem
                        value={option.id}
                        id={`option-${option.id}`}
                        disabled={isAnswered}
                        className="sr-only"
                      />
                      <Label
                        htmlFor={`option-${option.id}`}
                        className="flex-1 cursor-pointer flex items-center justify-between"
                      >
                        <span>{option.text}</span>
                        {isAnswered && option.id === correctOptionId && (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                        {isAnswered &&
                          option.id === selectedOption &&
                          option.id !== correctOptionId && (
                            <XCircle className="h-5 w-5 text-red-500" />
                          )}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>

                {isAnswered && (
                  <div className="mt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowExplanation((previous) => !previous)}
                      className="mb-2"
                    >
                      {showExplanation ? "Hide Word Details" : "Show Word Details"}
                    </Button>
                    {showExplanation && (
                      <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800 space-y-1">
                        <div className="flex justify-between gap-3">
                          <span className="font-medium">Arabic:</span>
                          <span dir="rtl" className="font-arabic text-lg">
                            {currentQuestion.arabic}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="font-medium">Transliteration:</span>
                          <span>{currentQuestion.transliteration}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="font-medium">Meaning:</span>
                          <span>{currentQuestion.meaning}</span>
                        </div>
                        <p className="pt-2 text-sm text-gray-700 dark:text-gray-300">
                          {currentQuestion.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                {!isAnswered ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={!selectedOption}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    Submit Answer
                  </Button>
                ) : (
                  <Button
                    onClick={handleNextQuestion}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    {currentQuestionIndex < sessionQuestions.length - 1
                      ? "Next Question"
                      : "Complete Session"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          </>
        ) : (
          <Card className="mx-auto max-w-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl">
                {currentSession === totalSessions
                  ? "Divine Attributes Quiz Completed!"
                  : `Session ${currentSession} Completed!`}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="mb-4 flex items-center justify-center gap-8">
                <div>
                  <div className="text-sm text-gray-500">Accuracy</div>
                  <div className="text-4xl font-bold text-emerald-600">
                    {sessionScore}/{sessionCount}
                  </div>
                  <div className="text-sm text-gray-500">
                    {Math.round((sessionScore / sessionCount) * 100)}%
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Session points</div>
                  <div className="text-4xl font-bold text-emerald-600">
                    {sessionPoints.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">{Math.round(sessionTimeSpent)}s</div>
                </div>
              </div>

              <div className="mb-6 rounded-lg bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-100">
                <div className="flex items-center justify-center gap-2 font-semibold">
                  <Trophy className="h-4 w-4 text-amber-500" /> Cumulative points:{" "}
                  {(overallPoints + sessionPoints).toLocaleString()}
                </div>
                <div className="mt-1 text-sm">
                  Overall correct answers: {overallScore + sessionScore} of{" "}
                  {Math.min(totalQuestions, currentSession * QUESTIONS_PER_SESSION)}
                </div>
                <Progress value={(currentSession / totalSessions) * 100} className="mt-3 h-2" />
              </div>

              <div className="flex flex-col gap-3">
                {currentSession < totalSessions ? (
                  <Button
                    onClick={startNextSession}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    Continue to Session {currentSession + 1}
                  </Button>
                ) : (
                  <Button onClick={resetQuiz} className="bg-emerald-600 hover:bg-emerald-700">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Play All 99 Names Again
                  </Button>
                )}
                <Button onClick={resetQuiz} variant="outline">
                  Restart from Session 1
                </Button>
                <Link href="/quizzes/categories">
                  <Button variant="ghost" className="w-full">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Categories
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="ghost" className="w-full">
                    <Home className="mr-2 h-4 w-4" />
                    Back to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
