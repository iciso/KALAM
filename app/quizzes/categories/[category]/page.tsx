"use client" 

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle, Clock, Home, RefreshCw, Trophy, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { categoryNames, getCategoryQuestions, type CategoryQuestion } from "@/lib/category-quiz-data"

const QUESTIONS_PER_SESSION = 10
const MAX_TIME_PER_QUESTION = 30
const BASE_POINTS = 100
const TIME_BONUS = 3

type QuestionResult = {
  question: string
  answer: string
  correct: boolean
  timeSpent: number
  points: number
}

const shuffle = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5)

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.round(seconds % 60)
  return `${minutes}m ${remainingSeconds}s`
}

const formatPoints = (points: number) => points.toLocaleString()

export default function CategoryQuizPage({ params }: { params: { category: string } }) {
  const category = params.category
  const categoryName =
    categoryNames[category] ||
    category.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
  const questionBank = useMemo(() => getCategoryQuestions(category), [category])

  const [allQuestions, setAllQuestions] = useState<CategoryQuestion[]>([])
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
  const [questionResults, setQuestionResults] = useState<QuestionResult[]>([])
  const [sessionTimeSpent, setSessionTimeSpent] = useState(0)
  const [totalTimeSpent, setTotalTimeSpent] = useState(0)
  const [showExplanation, setShowExplanation] = useState(false)

  useEffect(() => {
    setAllQuestions(shuffle(questionBank))
  }, [questionBank])

  const totalQuestions = allQuestions.length
  const totalSessions = Math.max(1, Math.ceil(totalQuestions / QUESTIONS_PER_SESSION))

  const sessionQuestions = allQuestions.slice(
    (currentSession - 1) * QUESTIONS_PER_SESSION,
    currentSession * QUESTIONS_PER_SESSION,
  )
  const currentQuestion = sessionQuestions[currentQuestionIndex]
  const sessionProgress = sessionQuestions.length
    ? ((currentQuestionIndex + 1) / sessionQuestions.length) * 100
    : 0
  const answeredSoFarCount =
    (currentSession - 1) * QUESTIONS_PER_SESSION + currentQuestionIndex + 1
  const overallProgress = totalQuestions ? (answeredSoFarCount / totalQuestions) * 100 : 0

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

  const correctOptionId = displayOptions.find(
    (option) => option.text === currentQuestion?.answer,
  )?.id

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
    setAllQuestions(shuffle(questionBank))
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

  if (!questionBank.length) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header className="bg-emerald-800 text-white py-4">
          <div className="container mx-auto px-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Category unavailable</h1>
            <Link href="/quizzes/categories">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8 text-center">
          <p className="mb-4">This category could not be found.</p>
          <Link href="/quizzes/categories">
            <Button>Browse Categories</Button>
          </Link>
        </main>
      </div>
    )
  }

  const sessionCount = sessionQuestions.length || QUESTIONS_PER_SESSION
  const completedQuestionsCount = Math.min(
    totalQuestions,
    (currentSession - 1) * QUESTIONS_PER_SESSION + sessionQuestions.length,
  )

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-emerald-800 text-white py-4">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">{categoryName} Quiz</h1>
          <div className="flex space-x-2">
            <Link href="/quizzes/categories">
              <Button variant="ghost" size="icon" title="Back to Categories">
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Back to Categories</span>
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="icon" title="Home">
                <Home className="h-5 w-5" />
                <span className="sr-only">Home</span>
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
                <CardTitle className="text-xl flex flex-wrap items-center justify-between gap-2">
                  <span>{currentQuestion.question}</span>
                  <span className="text-sm font-normal text-gray-500">
                    {currentQuestion.difficulty}
                  </span>
                </CardTitle>
                {currentQuestion.arabic && (
                  <p dir="rtl" className="pt-2 text-3xl font-arabic text-right">
                    {currentQuestion.arabic}
                  </p>
                )}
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
                      {showExplanation ? "Hide" : "Show"}{" "}
                      {currentQuestion.arabic ? "Word Details" : "Explanation"}
                    </Button>
                    {showExplanation && (
                      <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                        {currentQuestion.arabic && (
                          <>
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
                          </>
                        )}
                        <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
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
                  ? "Category Quiz Completed!"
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
                    {formatPoints(sessionPoints)}
                  </div>
                  <div className="text-sm text-gray-500">{formatTime(sessionTimeSpent)}</div>
                </div>
              </div>
              <p className="mb-5">
                {sessionScore === sessionCount
                  ? "Perfect session! Excellent work!"
                  : sessionScore >= Math.ceil(sessionCount * 0.7)
                    ? "Great job! Keep building your knowledge."
                    : "Keep practising. Review the explanations and try again."}
              </p>

              <div className="mb-6 overflow-hidden rounded-lg border text-left">
                <div className="grid grid-cols-12 gap-2 bg-gray-100 p-2 text-xs font-semibold dark:bg-gray-800">
                  <div className="col-span-6">Question / Answer</div>
                  <div className="col-span-2 text-center">Result</div>
                  <div className="col-span-2 text-center">Time</div>
                  <div className="col-span-2 text-center">Points</div>
                </div>
                {questionResults.map((result, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-12 items-center gap-2 border-t p-2 text-xs"
                  >
                    <div className="col-span-6">
                      <div className="line-clamp-2">{result.question}</div>
                      <div className="font-medium text-gray-500">{result.answer}</div>
                    </div>
                    <div className="col-span-2 text-center">
                      {result.correct ? (
                        <CheckCircle className="mx-auto h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="mx-auto h-4 w-4 text-red-500" />
                      )}
                    </div>
                    <div className="col-span-2 text-center">{result.timeSpent.toFixed(0)}s</div>
                    <div className="col-span-2 text-center">{formatPoints(result.points)}</div>
                  </div>
                ))}
              </div>

              <div className="mb-6 rounded-lg bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-100">
                <div className="flex items-center justify-center gap-2 font-semibold">
                  <Trophy className="h-4 w-4 text-amber-500" /> Cumulative points:{" "}
                  {formatPoints(overallPoints + sessionPoints)}
                </div>
                <div className="mt-1 text-sm">
                  Overall correct answers: {overallScore + sessionScore} of{" "}
                  {completedQuestionsCount}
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
                  <>
                    <p className="font-semibold">
                      You have completed all {totalQuestions} questions in {categoryName}.
                    </p>
                    <Button
                      onClick={resetQuiz}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Start This Category Again
                    </Button>
                  </>
                )}
                <Button onClick={resetQuiz} variant="outline">
                  Restart Category from Session 1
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
