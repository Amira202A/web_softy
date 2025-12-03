import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  HelpCircle,
  ToggleLeft,
  FileText,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { QuestionForm, QuestionEditorProps } from "./types";
import { questionTypeLabels } from "./types";

export function QuestionEditor({
  questions,
  expandedQuestion,
  onAddQuestion,
  onUpdateQuestion,
  onRemoveQuestion,
  onToggleExpand,
}: QuestionEditorProps) {
  const updateOption = (
    questionId: string,
    optionIndex: number,
    value: string
  ) => {
    const question = questions.find((q) => q.id === questionId);
    if (question) {
      const newOptions = [...question.options];
      newOptions[optionIndex] = value;
      onUpdateQuestion(questionId, { options: newOptions });
    }
  };

  const addOption = (questionId: string) => {
    const question = questions.find((q) => q.id === questionId);
    if (question && question.options.length < 6) {
      onUpdateQuestion(questionId, { options: [...question.options, ""] });
    }
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    const question = questions.find((q) => q.id === questionId);
    if (question && question.options.length > 2) {
      const newOptions = question.options.filter((_, i) => i !== optionIndex);
      const currentAnswer = question.correctAnswer;
      let newAnswer = currentAnswer;

      // Adjust correct answer if needed
      if (typeof currentAnswer === "number" || !isNaN(Number(currentAnswer))) {
        const answerIndex = Number(currentAnswer);
        if (answerIndex === optionIndex) {
          newAnswer = "0";
        } else if (answerIndex > optionIndex) {
          newAnswer = String(answerIndex - 1);
        }
      }

      onUpdateQuestion(questionId, {
        options: newOptions,
        correctAnswer: newAnswer,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Add Question Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onAddQuestion("mcq")}
          className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
        >
          <HelpCircle className="h-4 w-4 mr-1" />
          Multiple Choice
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onAddQuestion("true_false")}
          className="text-blue-600 border-blue-200 hover:bg-blue-50"
        >
          <ToggleLeft className="h-4 w-4 mr-1" />
          True/False
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onAddQuestion("short")}
          className="text-purple-600 border-purple-200 hover:bg-purple-50"
        >
          <FileText className="h-4 w-4 mr-1" />
          Short Answer
        </Button>
      </div>

      {/* Questions List */}
      {questions.length === 0 ? (
        <p className="text-sm text-muted-foreground italic py-4 text-center">
          No questions added yet. Click the buttons above to add questions.
        </p>
      ) : (
        <div className="space-y-3">
          {questions.map((question, index) => (
            <QuestionCard
              key={question.id}
              question={question}
              index={index}
              isExpanded={expandedQuestion === question.id}
              onToggle={() =>
                onToggleExpand(
                  expandedQuestion === question.id ? null : question.id
                )
              }
              onUpdate={(updates) => onUpdateQuestion(question.id, updates)}
              onRemove={() => onRemoveQuestion(question.id)}
              onUpdateOption={(optIndex, value) =>
                updateOption(question.id, optIndex, value)
              }
              onAddOption={() => addOption(question.id)}
              onRemoveOption={(optIndex) => removeOption(question.id, optIndex)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface QuestionCardProps {
  question: QuestionForm;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (updates: Partial<QuestionForm>) => void;
  onRemove: () => void;
  onUpdateOption: (optionIndex: number, value: string) => void;
  onAddOption: () => void;
  onRemoveOption: (optionIndex: number) => void;
}

function QuestionCard({
  question,
  index,
  isExpanded,
  onToggle,
  onUpdate,
  onRemove,
  onUpdateOption,
  onAddOption,
  onRemoveOption,
}: QuestionCardProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-3 bg-muted/50 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">
            Q{index + 1}
          </span>
          <span className="text-sm font-medium truncate max-w-[300px]">
            {question.prompt || "Untitled Question"}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
            {questionTypeLabels[question.type]}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {question.points} pt{question.points !== 1 ? "s" : ""}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="h-7 w-7 p-0 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 space-y-4 border-t">
          {/* Question Prompt */}
          <div>
            <Label>Question *</Label>
            <Textarea
              value={question.prompt}
              onChange={(e) => onUpdate({ prompt: e.target.value })}
              placeholder="Enter your question..."
              rows={2}
              className="mt-1"
            />
          </div>

          {/* MCQ Options */}
          {question.type === "mcq" && (
            <div className="space-y-2">
              <Label>Options (click circle to mark correct answer)</Label>
              {question.options.map((option, optIndex) => (
                <div key={optIndex} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({ correctAnswer: String(optIndex) })
                    }
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      String(question.correctAnswer) === String(optIndex)
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-gray-300 hover:border-emerald-400"
                    }`}
                  >
                    {String(question.correctAnswer) === String(optIndex) && (
                      <CheckCircle className="h-4 w-4" />
                    )}
                  </button>
                  <Input
                    value={option}
                    onChange={(e) => onUpdateOption(optIndex, e.target.value)}
                    placeholder={`Option ${optIndex + 1}`}
                    className="flex-1"
                  />
                  {question.options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveOption(optIndex)}
                      className="h-8 w-8 p-0 text-gray-400 hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {question.options.length < 6 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onAddOption}
                  className="text-emerald-600"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Option
                </Button>
              )}
            </div>
          )}

          {/* True/False Options */}
          {question.type === "true_false" && (
            <div>
              <Label>Correct Answer</Label>
              <div className="flex gap-4 mt-2">
                {["True", "False"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onUpdate({ correctAnswer: opt })}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                      question.correctAnswer === opt
                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700"
                        : "border-gray-200 dark:border-gray-600 hover:border-emerald-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        question.correctAnswer === opt
                          ? "border-emerald-500 bg-emerald-500"
                          : "border-gray-300"
                      }`}
                    >
                      {question.correctAnswer === opt && (
                        <CheckCircle className="h-2.5 w-2.5 text-white" />
                      )}
                    </div>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Short Answer */}
          {question.type === "short" && (
            <div>
              <Label>Expected Answer (for grading reference)</Label>
              <Input
                value={
                  typeof question.correctAnswer === "string"
                    ? question.correctAnswer
                    : ""
                }
                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                placeholder="Enter expected answer..."
                className="mt-1"
              />
            </div>
          )}

          {/* Points and Explanation */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Points</Label>
              <Input
                type="number"
                min={1}
                value={question.points}
                onChange={(e) =>
                  onUpdate({ points: parseInt(e.target.value) || 1 })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label>Explanation (optional)</Label>
              <Input
                value={question.explanation || ""}
                onChange={(e) => onUpdate({ explanation: e.target.value })}
                placeholder="Why this is correct..."
                className="mt-1"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
