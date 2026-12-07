"use client" 

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Home, Search, User, Heart, Book, Sun, Moon, Leaf, Users, Scroll } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { getCategoryQuestions } from "@/lib/category-quiz-data"

const QUESTIONS_PER_SESSION = 10

interface QuizCategoryItem {
  id: string
  name: string
  description: (questionCount: number, sessionCount: number) => string
  icon: React.ReactNode
  featured?: boolean
}

// Define quiz categories
const quizCategories: QuizCategoryItem[] = [
  {
    id: "divine-attributes",
    name: "Divine Attributes",
    description: (questionCount, sessionCount) =>
      `Explore ${questionCount} Arabic names and attributes of Allah across ${sessionCount} sessions.`,
    icon: <Heart className="h-6 w-6 text-red-500" />,
  },
  {
    id: "prophets",
    name: "Prophets",
    description: (questionCount, sessionCount) =>
      `Explore ${questionCount} Quran-based questions about the prophets across ${sessionCount} sessions.`,
    icon: <Users className="h-6 w-6 text-blue-500" />,
    featured: true,
  },
  {
    id: "afterlife",
    name: "Afterlife",
    description: (questionCount) =>
      `Learn ${questionCount} Quranic terms and concepts about the Hereafter.`,
    icon: <Sun className="h-6 w-6 text-orange-500" />,
  },
  {
    id: "ethics",
    name: "Ethics & Morality",
    description: (questionCount) =>
      `Build your understanding of ${questionCount} Quranic words for character and conduct.`,
    icon: <Leaf className="h-6 w-6 text-green-500" />,
  },
  {
    id: "worship",
    name: "Worship",
    description: (questionCount) =>
      `Learn ${questionCount} Arabic terms connected with worship and pilgrimage.`,
    icon: <User className="h-6 w-6 text-purple-500" />,
  },
  {
    id: "creation",
    name: "Creation",
    description: (questionCount) =>
      `Explore ${questionCount} Quranic words about the heavens, earth, weather and living things.`,
    icon: <Moon className="h-6 w-6 text-indigo-500" />,
  },
  {
    id: "stories",
    name: "Quranic Stories",
    description: (questionCount) =>
      `Explore ${questionCount} words and story-related terms from Quranic narratives.`,
    icon: <Book className="h-6 w-6 text-yellow-500" />,
  },
  {
    id: "revelation",
    name: "Revelation",
    description: (questionCount) =>
      `Learn ${questionCount} terms connected with revelation, scripture and recitation.`,
    icon: <Scroll className="h-6 w-6 text-teal-500" />,
  },
]

export default function QuizCategoriesPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const enrichedCategories = quizCategories.map((category) => {
    const questionCount = getCategoryQuestions(category.id).length
    const sessionCount = Math.max(1, Math.ceil(questionCount / QUESTIONS_PER_SESSION))
    const descriptionText = category.description(questionCount, sessionCount)

    return {
      ...category,
      questionCount,
      sessionCount,
      descriptionText,
    }
  })

  // Filter categories based on search query
  const filteredCategories = enrichedCategories.filter(
    (category) =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.descriptionText.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-emerald-800 text-white py-4">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Quiz Categories</h1>
          <div className="flex space-x-2">
            <Link href="/quizzes">
              <Button variant="ghost" size="icon" title="Back to Quizzes">
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Back to Quizzes</span>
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
        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="Search categories..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => {
            const fullSessions = Math.floor(category.questionCount / QUESTIONS_PER_SESSION)
            const remainder = category.questionCount % QUESTIONS_PER_SESSION
            const sessionBreakdown =
              remainder > 0
                ? `${fullSessions} sessions of ${QUESTIONS_PER_SESSION} + 1 of ${remainder}`
                : `${category.sessionCount} sessions of ${QUESTIONS_PER_SESSION}`

            return (
              <Card
                key={category.id}
                className={`overflow-hidden ${category.featured ? "ring-2 ring-emerald-500 ring-offset-2" : ""}`}
              >
                <CardHeader className="bg-gray-100 dark:bg-gray-800">
                  <CardTitle className="flex items-center gap-2">
                    {category.icon}
                    <span>{category.name}</span>
                    {category.featured && (
                      <span className="ml-auto bg-emerald-100 text-emerald-800 text-xs font-medium px-2 py-1 rounded dark:bg-emerald-900 dark:text-emerald-200">
                        New
                      </span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-gray-600 dark:text-gray-400">{category.descriptionText}</p>
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {category.questionCount} questions · {sessionBreakdown}
                  </p>
                  <Link href={`/quizzes/categories/${category.id}`} className="w-full">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Start Quiz</Button>
                  </Link>
                </CardFooter>
              </Card>
            )
          })}
        </div>

        {filteredCategories.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No categories found matching your search.</p>
          </div>
        )}
      </main>
    </div>
  )
}
