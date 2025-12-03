import type { QuestionType } from "@/types";

export interface QuestionForm {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctAnswer: string | string[];
  points: number;
  explanation?: string;
}

export interface QuestionEditorProps {
  questions: QuestionForm[];
  expandedQuestion: string | null;
  onAddQuestion: (type: QuestionType) => void;
  onUpdateQuestion: (id: string, updates: Partial<QuestionForm>) => void;
  onRemoveQuestion: (id: string) => void;
  onToggleExpand: (id: string | null) => void;
}

// Helper to create a new question with defaults
export function createNewQuestion(type: QuestionType): QuestionForm {
  return {
    id: `q-${Date.now()}`,
    type,
    prompt: "",
    options:
      type === "mcq"
        ? ["", "", "", ""]
        : type === "true_false"
          ? ["True", "False"]
          : [],
    correctAnswer: type === "true_false" ? "True" : "",
    points: 1,
    explanation: "",
  };
}

// Question type labels
export const questionTypeLabels: Record<QuestionType, string> = {
  mcq: "Multiple Choice",
  true_false: "True/False",
  short: "Short Answer",
};
