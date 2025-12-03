import {
  createLazyFileRoute,
  useParams,
  useNavigate,
  Link,
} from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Trophy,
  RotateCcw,
  Home,
  Flag,
  AlertCircle,
} from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useQuiz, useSubmitQuiz, useUserQuizResult } from "@/hooks";
import { formatQuizTime } from "@/hooks/useQuizEngine";
import { useAuth } from "@/hooks/useAuth";
import type { Question } from "@/types";

export const Route = createLazyFileRoute("/student/quiz/$quizId")({
  component: QuizPage,
});

type QuizState = "intro" | "in-progress" | "review" | "results";

function QuizPage() {
  const { quizId } = useParams({ from: "/student/quiz/$quizId" });
  const navigate = useNavigate();
  const { user } = useAuth();

  // Fetch quiz data
  const {
    data: quiz,
    isLoading: quizLoading,
    error: quizError,
  } = useQuiz(quizId);
  const { data: previousResult } = useUserQuizResult(quizId, user?.id);
  const submitQuizMutation = useSubmitQuiz();

  // Quiz state
  const [quizState, setQuizState] = useState<QuizState>("intro");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<
    Record<string, string | number | boolean | null>
  >({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(
    new Set()
  );
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showResults, setShowResults] = useState(false);

  // Derived values
  const questions = useMemo(() => quiz?.questions ?? [], [quiz]);
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentQuestionIndex] as
    | Question
    | undefined;
  const answeredCount = Object.values(answers).filter((a) => a !== null).length;

  // Initialize timer when quiz starts
  useEffect(() => {
    if (quiz?.timeLimitSeconds && quizState === "intro") {
      setTimeRemaining(quiz.timeLimitSeconds);
    }
  }, [quiz?.timeLimitSeconds, quizState]);

  // Timer countdown
  useEffect(() => {
    if (quizState !== "in-progress") return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizState]);

  const handleAnswer = useCallback(
    (answer: string | number | boolean) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: answer,
      }));
    },
    [currentQuestion]
  );

  const toggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  };

  const goToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleSubmit = async () => {
    if (!quiz || !user) return;

    // Convert answers to the expected format
    const quizAnswers = questions.map((q) => ({
      questionId: q.id,
      answer:
        answers[q.id] !== null && answers[q.id] !== undefined
          ? String(answers[q.id])
          : "",
    }));

    try {
      await submitQuizMutation.mutateAsync({
        quizId: quiz.id,
        userId: user.id,
        answers: quizAnswers,
        timeSpentSeconds: (quiz.timeLimitSeconds ?? 0) - timeRemaining,
      });
    } catch {
      // Still show results even if submit fails
    }

    setQuizState("results");
    setShowResults(true);
  };

  const calculateScore = useCallback(() => {
    let correct = 0;
    questions.forEach((q) => {
      const userAnswer = answers[q.id];
      if (q.type === "true_false") {
        if (
          userAnswer === q.correctAnswer ||
          String(userAnswer) === String(q.correctAnswer)
        ) {
          correct++;
        }
      } else if (q.type === "mcq") {
        // For MCQ, correctAnswer can be a string or index
        const correctAns = Array.isArray(q.correctAnswer)
          ? q.correctAnswer[0]
          : q.correctAnswer;
        if (
          userAnswer === correctAns ||
          String(userAnswer) === String(correctAns)
        ) {
          correct++;
        }
      }
    });
    return totalQuestions > 0
      ? Math.round((correct / totalQuestions) * 100)
      : 0;
  }, [questions, answers, totalQuestions]);

  const score = showResults ? calculateScore() : 0;
  const passed = quiz ? score >= quiz.passingScore : false;

  // Helper to check if user's answer is correct
  const isAnswerCorrect = useCallback(
    (
      question: Question,
      userAnswer: string | number | boolean | null | undefined
    ) => {
      if (userAnswer === null || userAnswer === undefined) return false;
      const correctAns = Array.isArray(question.correctAnswer)
        ? question.correctAnswer[0]
        : question.correctAnswer;
      return String(userAnswer) === String(correctAns);
    },
    []
  );

  // Loading state
  if (quizLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardContent className="p-6">
            <Skeleton className="h-16 w-16 rounded-full mx-auto mb-4" />
            <Skeleton className="h-8 w-48 mx-auto mb-2" />
            <Skeleton className="h-4 w-64 mx-auto mb-6" />
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (quizError || !quiz) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Quiz Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The quiz you're looking for doesn't exist or has been removed.
            </p>
            <Link to="/student/courses">
              <Button>
                <Home className="h-4 w-4 mr-2" />
                Back to Courses
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Intro Screen
  if (quizState === "intro") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full"
        >
          <Card>
            <CardContent className="p-6 text-center">
              <div className="h-16 w-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-8 w-8 text-indigo-600" />
              </div>
              <h1 className="text-2xl font-bold mb-2">{quiz.title}</h1>
              {quiz.description && (
                <p className="text-muted-foreground mb-6">{quiz.description}</p>
              )}

              {previousResult && (
                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4 text-left">
                  <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-1">
                    Previous Attempt
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Score: {previousResult.percentageScore}% (
                    {previousResult.passed ? "Passed" : "Failed"})
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-muted-foreground">Questions</p>
                  <p className="text-xl font-bold">{totalQuestions}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-muted-foreground">Time Limit</p>
                  <p className="text-xl font-bold">
                    {quiz.timeLimitSeconds
                      ? formatQuizTime(quiz.timeLimitSeconds)
                      : "No limit"}
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 col-span-2">
                  <p className="text-muted-foreground">Passing Score</p>
                  <p className="text-xl font-bold">{quiz.passingScore}%</p>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-medium text-amber-800 dark:text-amber-200 mb-2">
                  Before you begin:
                </h3>
                <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
                  <li>• You cannot pause the quiz once started</li>
                  <li>• You can flag questions to review later</li>
                  <li>• Make sure you have a stable internet connection</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => navigate({ to: "/student/courses" })}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  onClick={() => setQuizState("in-progress")}
                >
                  Start Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Results Screen
  if (quizState === "results") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card>
            <CardContent className="p-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className={cn(
                  "h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-4",
                  passed
                    ? "bg-emerald-100 dark:bg-emerald-900/30"
                    : "bg-red-100 dark:bg-red-900/30"
                )}
              >
                {passed ? (
                  <Trophy className="h-12 w-12 text-emerald-600" />
                ) : (
                  <XCircle className="h-12 w-12 text-red-600" />
                )}
              </motion.div>

              <h1 className="text-2xl font-bold mb-2">
                {passed ? "Congratulations!" : "Keep Practicing!"}
              </h1>
              <p className="text-muted-foreground mb-6">
                {passed
                  ? "You passed the quiz successfully."
                  : `You need ${quiz.passingScore}% to pass. Keep learning!`}
              </p>

              <div className="relative w-40 h-40 mx-auto mb-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-muted"
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    className={passed ? "text-emerald-500" : "text-red-500"}
                    initial={{ strokeDasharray: "0 440" }}
                    animate={{ strokeDasharray: `${(score / 100) * 440} 440` }}
                    transition={{ duration: 1, delay: 0.3 }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className={cn(
                        "text-4xl font-bold",
                        passed ? "text-emerald-600" : "text-red-600"
                      )}
                    >
                      {score}%
                    </motion.p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
                <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-3">
                  <CheckCircle className="h-5 w-5 text-emerald-600 mx-auto mb-1" />
                  <p className="font-bold text-emerald-600">
                    {
                      questions.filter((q) => {
                        const a = answers[q.id];
                        const correctAns = Array.isArray(q.correctAnswer)
                          ? q.correctAnswer[0]
                          : q.correctAnswer;
                        return String(a) === String(correctAns);
                      }).length
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">Correct</p>
                </div>
                <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-3">
                  <XCircle className="h-5 w-5 text-red-600 mx-auto mb-1" />
                  <p className="font-bold text-red-600">
                    {
                      questions.filter((q) => {
                        const a = answers[q.id];
                        const correctAns = Array.isArray(q.correctAnswer)
                          ? q.correctAnswer[0]
                          : q.correctAnswer;
                        return (
                          a !== null &&
                          a !== undefined &&
                          String(a) !== String(correctAns)
                        );
                      }).length
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">Wrong</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <Clock className="h-5 w-5 text-muted-foreground mx-auto mb-1" />
                  <p className="font-bold">
                    {formatQuizTime(
                      (quiz.timeLimitSeconds ?? 0) - timeRemaining
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">Time</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setQuizState("review")}
                >
                  Review Answers
                </Button>
                <Button
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  onClick={() => navigate({ to: "/student/courses" })}
                >
                  <Home className="h-4 w-4 mr-2" />
                  Back to Courses
                </Button>
              </div>

              {!passed && (
                <Button
                  variant="link"
                  className="mt-4"
                  onClick={() => {
                    setAnswers({});
                    setTimeRemaining(quiz.timeLimitSeconds ?? 0);
                    setCurrentQuestionIndex(0);
                    setFlaggedQuestions(new Set());
                    setShowResults(false);
                    setQuizState("intro");
                  }}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Quiz In Progress / Review
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="font-medium">{quiz.title}</h1>
        </div>
        <div className="flex items-center gap-4">
          {quizState === "in-progress" && (
            <div
              className={cn(
                "flex items-center gap-2 font-mono",
                timeRemaining < 60 && "text-red-600 animate-pulse"
              )}
            >
              <Clock className="h-4 w-4" />
              {formatQuizTime(timeRemaining)}
            </div>
          )}
          <div className="text-sm text-muted-foreground">
            {answeredCount}/{totalQuestions} answered
          </div>
        </div>
      </header>

      {!currentQuestion ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">No questions available</p>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Main Content */}
          <main className="flex-1 p-4 md:p-8 overflow-auto">
            <div className="max-w-2xl mx-auto">
              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>
                    Question {currentQuestionIndex + 1} of {totalQuestions}
                  </span>
                  {quizState === "review" && (
                    <span
                      className={cn(
                        "font-medium",
                        isAnswerCorrect(
                          currentQuestion,
                          answers[currentQuestion.id]
                        )
                          ? "text-emerald-600"
                          : "text-red-600"
                      )}
                    >
                      {isAnswerCorrect(
                        currentQuestion,
                        answers[currentQuestion.id]
                      )
                        ? "Correct"
                        : "Incorrect"}
                    </span>
                  )}
                </div>
                <Progress
                  value={((currentQuestionIndex + 1) / totalQuestions) * 100}
                  className="h-2"
                />
              </div>

              {/* Question */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card className="mb-6">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4 mb-6">
                        <h2 className="text-lg font-medium">
                          {currentQuestion.prompt}
                        </h2>
                        {quizState === "in-progress" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleFlag}
                            className={
                              flaggedQuestions.has(currentQuestion.id)
                                ? "text-amber-500"
                                : ""
                            }
                          >
                            <Flag className="h-5 w-5" />
                          </Button>
                        )}
                      </div>

                      {/* Answer Options */}
                      <div className="space-y-3">
                        {currentQuestion.type === "true_false" ? (
                          <>
                            {[true, false].map((option) => {
                              const correctAns = Array.isArray(
                                currentQuestion.correctAnswer
                              )
                                ? currentQuestion.correctAnswer[0]
                                : currentQuestion.correctAnswer;
                              const isCorrectOption =
                                String(option) === String(correctAns);
                              const isSelected =
                                String(answers[currentQuestion.id]) ===
                                String(option);

                              return (
                                <button
                                  key={String(option)}
                                  onClick={() =>
                                    quizState === "in-progress" &&
                                    handleAnswer(option)
                                  }
                                  disabled={quizState === "review"}
                                  className={cn(
                                    "w-full p-4 rounded-lg border text-left transition-all",
                                    isSelected
                                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30"
                                      : "border-border hover:border-indigo-300",
                                    quizState === "review" &&
                                      isCorrectOption &&
                                      "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                                    quizState === "review" &&
                                      isSelected &&
                                      !isCorrectOption &&
                                      "border-red-500 bg-red-50 dark:bg-red-950/30"
                                  )}
                                >
                                  <span className="font-medium">
                                    {option ? "True" : "False"}
                                  </span>
                                </button>
                              );
                            })}
                          </>
                        ) : (
                          currentQuestion.options?.map((option, index) => {
                            const correctAns = Array.isArray(
                              currentQuestion.correctAnswer
                            )
                              ? currentQuestion.correctAnswer[0]
                              : currentQuestion.correctAnswer;
                            const isCorrectOption =
                              String(index) === String(correctAns);
                            const isSelected =
                              String(answers[currentQuestion.id]) ===
                              String(index);

                            return (
                              <button
                                key={index}
                                onClick={() =>
                                  quizState === "in-progress" &&
                                  handleAnswer(index)
                                }
                                disabled={quizState === "review"}
                                className={cn(
                                  "w-full p-4 rounded-lg border text-left transition-all flex items-center gap-3",
                                  isSelected
                                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30"
                                    : "border-border hover:border-indigo-300",
                                  quizState === "review" &&
                                    isCorrectOption &&
                                    "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                                  quizState === "review" &&
                                    isSelected &&
                                    !isCorrectOption &&
                                    "border-red-500 bg-red-50 dark:bg-red-950/30"
                                )}
                              >
                                <span className="h-8 w-8 rounded-full border-2 flex items-center justify-center shrink-0 font-medium">
                                  {String.fromCharCode(65 + index)}
                                </span>
                                <span>{option}</span>
                                {quizState === "review" && isCorrectOption && (
                                  <CheckCircle className="h-5 w-5 text-emerald-500 ml-auto" />
                                )}
                                {quizState === "review" &&
                                  isSelected &&
                                  !isCorrectOption && (
                                    <XCircle className="h-5 w-5 text-red-500 ml-auto" />
                                  )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
                  disabled={currentQuestionIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                {currentQuestionIndex === totalQuestions - 1 ? (
                  quizState === "in-progress" ? (
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700"
                      onClick={handleSubmit}
                    >
                      Submit Quiz
                    </Button>
                  ) : (
                    <Button
                      className="bg-indigo-600 hover:bg-indigo-700"
                      onClick={() => navigate({ to: "/student/courses" })}
                    >
                      Finish Review
                    </Button>
                  )
                ) : (
                  <Button
                    onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </main>

          {/* Question Navigator Sidebar */}
          <aside className="w-64 border-l bg-card p-4 hidden lg:block">
            <h3 className="font-medium mb-4">Questions</h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, index) => {
                const correctAns = Array.isArray(q.correctAnswer)
                  ? q.correctAnswer[0]
                  : q.correctAnswer;
                const userAnswer = answers[q.id];
                const isCorrect = String(userAnswer) === String(correctAns);

                return (
                  <button
                    key={q.id}
                    onClick={() => goToQuestion(index)}
                    className={cn(
                      "h-10 w-10 rounded-lg border text-sm font-medium transition-all",
                      currentQuestionIndex === index &&
                        "ring-2 ring-indigo-500",
                      userAnswer !== undefined && userAnswer !== null
                        ? "bg-indigo-100 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700"
                        : "border-border",
                      flaggedQuestions.has(q.id) &&
                        "bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700",
                      quizState === "review" &&
                        (isCorrect
                          ? "bg-emerald-100 dark:bg-emerald-900/30 border-emerald-500"
                          : "bg-red-100 dark:bg-red-900/30 border-red-500")
                    )}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded border" />
                <span className="text-muted-foreground">Not answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-indigo-100 border-indigo-300" />
                <span className="text-muted-foreground">Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-amber-100 border-amber-300" />
                <span className="text-muted-foreground">Flagged</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default QuizPage;
