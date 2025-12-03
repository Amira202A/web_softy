import { useState, useCallback, useMemo } from "react";
import type { Quiz, Question, QuizAnswer, QuizResult } from "@/types";

// ============================================
// Shuffle function (seeded for consistency)
// ============================================

function shuffleArrayWithSeed<T>(array: T[], seed: number): T[] {
  const shuffled = [...array];
  let currentSeed = seed;

  for (let i = shuffled.length - 1; i > 0; i--) {
    currentSeed = (currentSeed * 9301 + 49297) % 233280;
    const j = Math.floor((currentSeed / 233280) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

// ============================================
// Quiz Engine State
// ============================================

interface QuizEngineState {
  currentQuestionIndex: number;
  answers: Record<string, string | string[]>;
  isSubmitted: boolean;
  timeRemaining: number | null;
  startTime: number;
  shuffledQuestions: Question[];
  initialized: boolean;
}

// ============================================
// Quiz Engine Hook
// ============================================

export function useQuizEngine(quiz: Quiz | null) {
  const [state, setState] = useState<QuizEngineState>({
    currentQuestionIndex: 0,
    answers: {},
    isSubmitted: false,
    timeRemaining: null,
    startTime: 0,
    shuffledQuestions: [],
    initialized: false,
  });

  // Initialize quiz - call this when starting the quiz
  const initialize = useCallback(() => {
    if (!quiz) return;

    const now = Date.now();
    const questions = quiz.shuffleQuestions
      ? shuffleArrayWithSeed(quiz.questions, now)
      : quiz.questions;

    setState({
      currentQuestionIndex: 0,
      answers: {},
      isSubmitted: false,
      timeRemaining: quiz.timeLimitSeconds ?? null,
      startTime: now,
      shuffledQuestions: questions,
      initialized: true,
    });
  }, [quiz]);

  // Current question
  const currentQuestion = useMemo(() => {
    return state.shuffledQuestions[state.currentQuestionIndex] ?? null;
  }, [state.shuffledQuestions, state.currentQuestionIndex]);

  // Questions
  const questions = state.shuffledQuestions;

  // Navigation
  const goToQuestion = useCallback(
    (index: number) => {
      if (index >= 0 && index < state.shuffledQuestions.length) {
        setState((prev) => ({ ...prev, currentQuestionIndex: index }));
      }
    },
    [state.shuffledQuestions.length]
  );

  const goToNextQuestion = useCallback(() => {
    goToQuestion(state.currentQuestionIndex + 1);
  }, [goToQuestion, state.currentQuestionIndex]);

  const goToPreviousQuestion = useCallback(() => {
    goToQuestion(state.currentQuestionIndex - 1);
  }, [goToQuestion, state.currentQuestionIndex]);

  // Answer management
  const setAnswer = useCallback(
    (questionId: string, answer: string | string[]) => {
      setState((prev) => ({
        ...prev,
        answers: { ...prev.answers, [questionId]: answer },
      }));
    },
    []
  );

  const getAnswer = useCallback(
    (questionId: string): string | string[] | undefined => {
      return state.answers[questionId];
    },
    [state.answers]
  );

  const isAnswered = useCallback(
    (questionId: string): boolean => {
      const answer = state.answers[questionId];
      if (Array.isArray(answer)) return answer.length > 0;
      return !!answer;
    },
    [state.answers]
  );

  // Progress
  const answeredCount = useMemo(() => {
    return Object.keys(state.answers).filter((key) => {
      const answer = state.answers[key];
      if (Array.isArray(answer)) return answer.length > 0;
      return !!answer;
    }).length;
  }, [state.answers]);

  const progressPercent = useMemo(() => {
    if (state.shuffledQuestions.length === 0) return 0;
    return Math.round((answeredCount / state.shuffledQuestions.length) * 100);
  }, [answeredCount, state.shuffledQuestions.length]);

  // Scoring
  const calculateScore = useCallback((): QuizAnswer[] => {
    if (!quiz) return [];

    return state.shuffledQuestions.map((question) => {
      const userAnswer = state.answers[question.id];
      const isCorrect = checkAnswer(question, userAnswer);
      const pointsEarned = isCorrect ? question.points : 0;

      return {
        questionId: question.id,
        answer: userAnswer ?? "",
        isCorrect,
        pointsEarned,
      };
    });
  }, [quiz, state.shuffledQuestions, state.answers]);

  const getResult = useCallback((): Omit<
    QuizResult,
    "id" | "userId" | "createdAt" | "updatedAt"
  > | null => {
    if (!quiz) return null;

    const answers = calculateScore();
    const score = answers.reduce((sum, a) => sum + (a.pointsEarned ?? 0), 0);
    const maxScore = state.shuffledQuestions.reduce(
      (sum, q) => sum + q.points,
      0
    );
    const percentageScore =
      maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const passed = percentageScore >= quiz.passingScore;
    const timeSpentSeconds =
      state.startTime > 0
        ? Math.round((Date.now() - state.startTime) / 1000)
        : 0;

    return {
      quizId: quiz.id,
      moduleId: quiz.moduleId,
      courseId: quiz.courseId,
      answers,
      score,
      maxScore,
      percentageScore,
      passed,
      timeSpentSeconds,
      submittedAt: new Date(),
    };
  }, [quiz, calculateScore, state.shuffledQuestions, state.startTime]);

  // Submit
  const submit = useCallback(() => {
    setState((prev) => ({ ...prev, isSubmitted: true }));
    return getResult();
  }, [getResult]);

  // Reset
  const reset = useCallback(() => {
    if (!quiz) return;

    const now = Date.now();
    const questions = quiz.shuffleQuestions
      ? shuffleArrayWithSeed(quiz.questions, now)
      : quiz.questions;

    setState({
      currentQuestionIndex: 0,
      answers: {},
      isSubmitted: false,
      timeRemaining: quiz.timeLimitSeconds ?? null,
      startTime: now,
      shuffledQuestions: questions,
      initialized: true,
    });
  }, [quiz]);

  // Timer tick (call this in useEffect with interval)
  const tickTimer = useCallback(() => {
    if (state.timeRemaining !== null && state.timeRemaining > 0) {
      setState((prev) => ({
        ...prev,
        timeRemaining: (prev.timeRemaining ?? 1) - 1,
      }));
    }
  }, [state.timeRemaining]);

  const isTimeUp = state.timeRemaining === 0;

  return {
    // State
    initialized: state.initialized,
    currentQuestionIndex: state.currentQuestionIndex,
    currentQuestion,
    questions,
    answers: state.answers,
    isSubmitted: state.isSubmitted,
    timeRemaining: state.timeRemaining,
    isTimeUp,

    // Navigation
    goToQuestion,
    goToNextQuestion,
    goToPreviousQuestion,
    isFirstQuestion: state.currentQuestionIndex === 0,
    isLastQuestion:
      state.currentQuestionIndex === state.shuffledQuestions.length - 1,

    // Answers
    setAnswer,
    getAnswer,
    isAnswered,

    // Progress
    answeredCount,
    totalQuestions: state.shuffledQuestions.length,
    progressPercent,

    // Actions
    initialize,
    submit,
    reset,
    tickTimer,
    getResult,
  };
}

// ============================================
// Helper Functions
// ============================================

function checkAnswer(
  question: Question,
  userAnswer: string | string[] | undefined
): boolean {
  if (!userAnswer) return false;

  const correct = question.correctAnswer;

  if (question.type === "mcq") {
    // MCQ can have single or multiple correct answers
    if (Array.isArray(correct)) {
      if (!Array.isArray(userAnswer)) return false;
      return (
        correct.length === userAnswer.length &&
        correct.every((c) => userAnswer.includes(c))
      );
    }
    return userAnswer === correct;
  }

  if (question.type === "true_false") {
    return String(userAnswer).toLowerCase() === String(correct).toLowerCase();
  }

  if (question.type === "short") {
    // Case-insensitive comparison, trimmed
    const normalizedUser = String(userAnswer).toLowerCase().trim();
    if (Array.isArray(correct)) {
      return correct.some((c) => c.toLowerCase().trim() === normalizedUser);
    }
    return correct.toLowerCase().trim() === normalizedUser;
  }

  return false;
}

// ============================================
// Format Time Helper
// ============================================

export function formatQuizTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}
