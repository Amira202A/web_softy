import { useState, useCallback } from "react";
import type { QuestionType } from "@/types";
import type { QuestionForm } from "@/components/quiz/types";
import { createNewQuestion } from "@/components/quiz/types";

export function useQuestionEditor(initialQuestions: QuestionForm[] = []) {
  const [questions, setQuestions] = useState<QuestionForm[]>(initialQuestions);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  const addQuestion = useCallback((type: QuestionType) => {
    const newQuestion = createNewQuestion(type);
    setQuestions((prev) => [...prev, newQuestion]);
    setExpandedQuestion(newQuestion.id);
  }, []);

  const updateQuestion = useCallback(
    (id: string, updates: Partial<QuestionForm>) => {
      setQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, ...updates } : q))
      );
    },
    []
  );

  const removeQuestion = useCallback((id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setExpandedQuestion((prev) => (prev === id ? null : prev));
  }, []);

  const toggleExpanded = useCallback((id: string | null) => {
    setExpandedQuestion(id);
  }, []);

  const resetQuestions = useCallback((newQuestions: QuestionForm[] = []) => {
    setQuestions(newQuestions);
    setExpandedQuestion(null);
  }, []);

  return {
    questions,
    expandedQuestion,
    addQuestion,
    updateQuestion,
    removeQuestion,
    toggleExpanded,
    resetQuestions,
    setQuestions,
  };
}
