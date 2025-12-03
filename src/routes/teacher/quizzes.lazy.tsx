import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Eye,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  HelpCircle,
  BookOpen,
  GripVertical,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState, useMemo } from "react";
import { TeacherLayout } from "@/components/layouts/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { useAuth } from "@/hooks/useAuth";
import { useTeacherCourses } from "@/hooks/useCourse";
import { useModulesByCourse } from "@/hooks/useModule";
import {
  useTeacherQuizzes,
  useCreateQuiz,
  useDeleteQuiz,
  useUpdateQuiz,
} from "@/hooks/useQuiz";
import { useToast } from "@/components/ui/toast";
import { questionTypeLabels, type QuestionForm } from "@/components/quiz";
import type { Quiz, Course, Question, QuestionType, Module } from "@/types";

export const Route = createLazyFileRoute("/teacher/quizzes")({
  component: TeacherQuizzesPage,
});

function TeacherQuizzesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");

  // Fetch teacher's courses
  const { data: coursesData, isLoading: isLoadingCourses } = useTeacherCourses(
    user?.id
  );
  const courses = useMemo(
    () => coursesData?.courses || [],
    [coursesData?.courses]
  );
  const courseIds = useMemo(() => courses.map((c: Course) => c.id), [courses]);

  // Create course lookup map
  const courseMap = useMemo(() => {
    const map = new Map<string, Course>();
    courses.forEach((c: Course) => map.set(c.id, c));
    return map;
  }, [courses]);

  // Fetch quizzes for all teacher's courses
  const { data: quizzes = [], isLoading: isLoadingQuizzes } =
    useTeacherQuizzes(courseIds);

  const deleteQuizMutation = useDeleteQuiz();
  const createQuizMutation = useCreateQuiz();

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((quiz: Quiz) => {
      const course = courseMap.get(quiz.courseId);
      const matchesSearch =
        quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course?.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [quizzes, searchQuery, courseMap]);

  const stats = useMemo(
    () => ({
      total: quizzes.length,
      totalQuestions: quizzes.reduce(
        (sum: number, q: Quiz) => sum + (q.questions?.length || 0),
        0
      ),
      coursesWithQuizzes: new Set(quizzes.map((q: Quiz) => q.courseId)).size,
    }),
    [quizzes]
  );

  const handleDeleteQuiz = async (quizId: string, courseId: string) => {
    try {
      await deleteQuizMutation.mutateAsync({ quizId, courseId });
      toast({
        title: "Quiz Deleted",
        description: "The quiz has been deleted successfully",
      });
      setShowDropdown(null);
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete quiz",
        variant: "destructive",
      });
    }
  };

  const handleDuplicateQuiz = async (quiz: Quiz) => {
    try {
      const quizData: Parameters<typeof createQuizMutation.mutateAsync>[0] = {
        moduleId: quiz.moduleId,
        courseId: quiz.courseId,
        title: `${quiz.title} (Copy)`,
        description: quiz.description ?? "",
        passingScore: quiz.passingScore,
        questions: quiz.questions.map((q, i) => ({
          ...q,
          id: `q_${Date.now()}_${i}`,
        })),
        showCorrections: quiz.showCorrections,
        shuffleQuestions: quiz.shuffleQuestions ?? false,
        shuffleOptions: quiz.shuffleOptions ?? false,
      };
      if (quiz.timeLimitSeconds) {
        quizData.timeLimitSeconds = quiz.timeLimitSeconds;
      }
      await createQuizMutation.mutateAsync(quizData);
      toast({
        title: "Quiz Duplicated",
        description: "A copy of the quiz has been created",
      });
      setShowDropdown(null);
    } catch {
      toast({
        title: "Error",
        description: "Failed to duplicate quiz",
        variant: "destructive",
      });
    }
  };

  const isLoading = isLoadingCourses || isLoadingQuizzes;

  if (isLoading) {
    return (
      <TeacherLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold">Quizzes</h1>
            <p className="text-muted-foreground">
              Create and manage quizzes for your courses
            </p>
          </div>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={() => setShowCreateModal(true)}
            disabled={courses.length === 0}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Quiz
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={staggerContainer}
          className="grid gap-4 md:grid-cols-3"
        >
          {[
            {
              label: "Total Quizzes",
              value: stats.total,
              icon: FileText,
              color: "text-blue-600",
              bg: "bg-blue-100 dark:bg-blue-900/30",
            },
            {
              label: "Total Questions",
              value: stats.totalQuestions,
              icon: HelpCircle,
              color: "text-purple-600",
              bg: "bg-purple-100 dark:bg-purple-900/30",
            },
            {
              label: "Courses with Quizzes",
              value: stats.coursesWithQuizzes,
              icon: BookOpen,
              color: "text-emerald-600",
              bg: "bg-emerald-100 dark:bg-emerald-900/30",
            },
          ].map((stat) => (
            <motion.div key={stat.label} variants={staggerItem}>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${stat.bg}`}>
                      <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Search */}
        <motion.div
          variants={fadeSlideUp}
          className="flex flex-col gap-4 md:flex-row md:items-center"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search quizzes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </motion.div>

        {/* No Courses State */}
        {courses.length === 0 ? (
          <motion.div variants={fadeSlideUp}>
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No courses yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Create a course first, then you can add quizzes to it
                </p>
                <Link to="/teacher/courses/new">
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Course
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        ) : quizzes.length === 0 ? (
          /* No Quizzes State */
          <motion.div variants={fadeSlideUp}>
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <HelpCircle className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No quizzes yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Create your first quiz to test your students' knowledge
                </p>
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Quiz
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : filteredQuizzes.length === 0 ? (
          /* No Search Results */
          <motion.div variants={fadeSlideUp}>
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Search className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No quizzes found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Try adjusting your search query
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          /* Quizzes Grid */
          <motion.div
            variants={staggerContainer}
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredQuizzes.map((quiz: Quiz) => {
              const course = courseMap.get(quiz.courseId);
              return (
                <motion.div key={quiz.id} variants={staggerItem}>
                  <QuizCard
                    quiz={quiz}
                    courseTitle={course?.title || "Unknown Course"}
                    showDropdown={showDropdown}
                    setShowDropdown={setShowDropdown}
                    onDelete={() => handleDeleteQuiz(quiz.id, quiz.courseId)}
                    onDuplicate={() => handleDuplicateQuiz(quiz)}
                    onEdit={() => {
                      setEditingQuiz(quiz);
                      setShowDropdown(null);
                    }}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Create Quiz Modal */}
        {showCreateModal && (
          <CreateQuizModal
            courses={courses}
            selectedCourseId={selectedCourseId}
            setSelectedCourseId={setSelectedCourseId}
            onClose={() => {
              setShowCreateModal(false);
              setSelectedCourseId("");
            }}
            onSuccess={() => {
              setShowCreateModal(false);
              setSelectedCourseId("");
              toast({
                title: "Quiz Created",
                description:
                  "Your quiz has been created. Add questions to it now!",
              });
            }}
          />
        )}

        {/* Edit Quiz Modal */}
        {editingQuiz && (
          <EditQuizModal
            quiz={editingQuiz}
            courses={courses}
            onClose={() => setEditingQuiz(null)}
            onSuccess={() => {
              setEditingQuiz(null);
              toast({
                title: "Quiz Updated",
                description: "Your quiz has been updated successfully!",
              });
            }}
          />
        )}
      </motion.div>
    </TeacherLayout>
  );
}

// Quiz Card Component
function QuizCard({
  quiz,
  courseTitle,
  showDropdown,
  setShowDropdown,
  onDelete,
  onDuplicate,
  onEdit,
}: {
  quiz: Quiz;
  courseTitle: string;
  showDropdown: string | null;
  setShowDropdown: (id: string | null) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onEdit: () => void;
}) {
  const questionsCount = quiz.questions?.length || 0;
  const duration = quiz.timeLimitSeconds
    ? Math.ceil(quiz.timeLimitSeconds / 60)
    : 0;

  return (
    <Card className="overflow-visible relative group hover:shadow-lg transition-shadow">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
            <CheckCircle className="h-3 w-3 mr-1" />
            Active
          </Badge>
          <div className="relative">
            <button
              onClick={() =>
                setShowDropdown(showDropdown === quiz.id ? null : quiz.id)
              }
              className="p-1 rounded-md hover:bg-muted"
            >
              <MoreVertical className="h-4 w-4 text-muted-foreground" />
            </button>
            {showDropdown === quiz.id && (
              <div className="absolute right-0 top-8 w-40 bg-card rounded-lg shadow-lg border z-50 py-1">
                <button
                  onClick={onEdit}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" /> Edit
                </button>
                <button
                  onClick={onDuplicate}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                >
                  <Copy className="h-4 w-4" /> Duplicate
                </button>
                <hr className="my-1" />
                <button
                  onClick={onDelete}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2 text-red-600"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="font-semibold mb-1 line-clamp-2">{quiz.title}</h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-1">
          {courseTitle}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <HelpCircle className="h-4 w-4" />
            <span>{questionsCount} questions</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{duration > 0 ? `${duration} min` : "No limit"}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <CheckCircle className="h-4 w-4" />
            <span>{quiz.passingScore}% to pass</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            {quiz.showCorrections ? (
              <>
                <Eye className="h-4 w-4 text-emerald-500" />
                <span>Shows answers</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4" />
                <span>Hidden answers</span>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Create Quiz Modal
function CreateQuizModal({
  courses,
  selectedCourseId,
  setSelectedCourseId,
  onClose,
  onSuccess,
}: {
  courses: Course[];
  selectedCourseId: string;
  setSelectedCourseId: (id: string) => void;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [passingScore, setPassingScore] = useState(70);
  const [timeLimit, setTimeLimit] = useState(0);
  const [showCorrections, setShowCorrections] = useState(true);
  const [questions, setQuestions] = useState<QuestionForm[]>([]);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch modules for selected course
  const { data: modules = [] } = useModulesByCourse(selectedCourseId);

  const createQuizMutation = useCreateQuiz();

  const addQuestion = (type: QuestionType) => {
    const newQuestion: QuestionForm = {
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
    setQuestions([...questions, newQuestion]);
    setExpandedQuestion(newQuestion.id);
  };

  const updateQuestion = (id: string, updates: Partial<QuestionForm>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
    if (expandedQuestion === id) {
      setExpandedQuestion(null);
    }
  };

  const updateOption = (
    questionId: string,
    optionIndex: number,
    value: string
  ) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          const newOptions = [...q.options];
          newOptions[optionIndex] = value;
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  const addOption = (questionId: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.type === "mcq") {
          return { ...q, options: [...q.options, ""] };
        }
        return q;
      })
    );
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options.length > 2) {
          const newOptions = q.options.filter((_, i) => i !== optionIndex);
          // Reset correct answer if it was the removed option
          let newCorrectAnswer = q.correctAnswer;
          if (q.correctAnswer === q.options[optionIndex]) {
            newCorrectAnswer = "";
          }
          return { ...q, options: newOptions, correctAnswer: newCorrectAnswer };
        }
        return q;
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCourseId || !selectedModuleId || !title.trim()) {
      toast({
        title: "Required Fields",
        description: "Please select a course, module, and enter a title",
        variant: "destructive",
      });
      return;
    }

    // Validate questions
    for (const q of questions) {
      if (!q.prompt.trim()) {
        toast({
          title: "Validation Error",
          description: "All questions must have a prompt",
          variant: "destructive",
        });
        return;
      }
      if (q.type === "mcq" && q.options.some((o) => !o.trim())) {
        toast({
          title: "Validation Error",
          description: "All options must be filled in",
          variant: "destructive",
        });
        return;
      }
      if (
        !q.correctAnswer ||
        (Array.isArray(q.correctAnswer) && q.correctAnswer.length === 0)
      ) {
        toast({
          title: "Validation Error",
          description: "All questions must have a correct answer",
          variant: "destructive",
        });
        return;
      }
    }

    try {
      const formattedQuestions: Question[] = questions.map((q, index) => {
        const baseQuestion = {
          id: q.id,
          type: q.type,
          prompt: q.prompt.trim(),
          correctAnswer: q.correctAnswer,
          points: q.points,
          order: index,
        };

        // Only add options for non-short questions
        if (q.type !== "short") {
          Object.assign(baseQuestion, { options: q.options });
        }

        // Only add explanation if provided
        if (q.explanation?.trim()) {
          Object.assign(baseQuestion, { explanation: q.explanation.trim() });
        }

        return baseQuestion as Question;
      });

      const quizData: Parameters<typeof createQuizMutation.mutateAsync>[0] = {
        moduleId: selectedModuleId,
        courseId: selectedCourseId,
        title: title.trim(),
        description: description.trim() || "",
        passingScore,
        questions: formattedQuestions,
        showCorrections,
        shuffleQuestions: false,
        shuffleOptions: false,
      };
      if (timeLimit > 0) {
        quizData.timeLimitSeconds = timeLimit * 60;
      }
      await createQuizMutation.mutateAsync(quizData);
      onSuccess();
    } catch {
      toast({
        title: "Error",
        description: "Failed to create quiz",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-lg shadow-xl w-full max-w-3xl border max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Create New Quiz</h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Basic Info Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Basic Information
              </h3>

              {/* Course Selection */}
              <div>
                <Label htmlFor="course">Course *</Label>
                <select
                  id="course"
                  value={selectedCourseId}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value);
                    setSelectedModuleId("");
                  }}
                  className="w-full mt-1 px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="">Select a course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Module Selection */}
              {selectedCourseId && (
                <div>
                  <Label htmlFor="module">Module *</Label>
                  <select
                    id="module"
                    value={selectedModuleId}
                    onChange={(e) => setSelectedModuleId(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  >
                    <option value="">Select a module</option>
                    {modules.map((module: Module) => (
                      <option key={module.id} value={module.id}>
                        {module.title}
                      </option>
                    ))}
                  </select>
                  {modules.length === 0 && (
                    <p className="text-xs text-amber-600 mt-1">
                      This course has no modules. Please add modules to the
                      course first.
                    </p>
                  )}
                </div>
              )}

              {/* Title */}
              <div>
                <Label htmlFor="title">Quiz Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Chapter 1 Assessment"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of the quiz..."
                  rows={2}
                />
              </div>

              {/* Settings Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="passingScore">Passing Score (%)</Label>
                  <Input
                    id="passingScore"
                    type="number"
                    min={0}
                    max={100}
                    value={passingScore}
                    onChange={(e) => setPassingScore(Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                  <Input
                    id="timeLimit"
                    type="number"
                    min={0}
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(Number(e.target.value))}
                    placeholder="0 = no limit"
                  />
                </div>
              </div>

              {/* Show Corrections */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="showCorrections"
                  checked={showCorrections}
                  onChange={(e) => setShowCorrections(e.target.checked)}
                  className="w-4 h-4 rounded border-input"
                />
                <Label htmlFor="showCorrections" className="cursor-pointer">
                  Show correct answers after submission
                </Label>
              </div>
            </div>

            {/* Questions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                  Questions ({questions.length})
                </h3>
              </div>

              {/* Add Question Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion("mcq")}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Multiple Choice
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion("true_false")}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  True/False
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion("short")}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Short Answer
                </Button>
              </div>

              {/* Questions List */}
              {questions.length === 0 ? (
                <div className="border border-dashed rounded-lg p-8 text-center">
                  <HelpCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    No questions added yet. Click a button above to add your
                    first question.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {questions.map((question, index) => (
                    <div
                      key={question.id}
                      className="border rounded-lg overflow-hidden bg-muted/30"
                    >
                      {/* Question Header */}
                      <div
                        className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50"
                        onClick={() =>
                          setExpandedQuestion(
                            expandedQuestion === question.id
                              ? null
                              : question.id
                          )
                        }
                      >
                        <div className="flex items-center gap-3">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Q{index + 1}.</span>
                          <Badge variant="outline" className="text-xs">
                            {questionTypeLabels[question.type]}
                          </Badge>
                          <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                            {question.prompt || "Untitled question"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {question.points} pt
                            {question.points !== 1 ? "s" : ""}
                          </span>
                          {expandedQuestion === question.id ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </div>
                      </div>

                      {/* Question Editor (Expanded) */}
                      {expandedQuestion === question.id && (
                        <div className="p-4 border-t space-y-4 bg-background">
                          {/* Question Prompt */}
                          <div>
                            <Label>Question *</Label>
                            <Textarea
                              value={question.prompt}
                              onChange={(e) =>
                                updateQuestion(question.id, {
                                  prompt: e.target.value,
                                })
                              }
                              placeholder="Enter your question here..."
                              rows={2}
                            />
                          </div>

                          {/* Options for MCQ */}
                          {question.type === "mcq" && (
                            <div className="space-y-2">
                              <Label>
                                Options (click to set correct answer)
                              </Label>
                              {question.options.map((option, optIndex) => (
                                <div
                                  key={optIndex}
                                  className="flex items-center gap-2"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(question.id, {
                                        correctAnswer: option,
                                      })
                                    }
                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                      question.correctAnswer === option
                                        ? "border-emerald-500 bg-emerald-500 text-white"
                                        : "border-muted-foreground/30"
                                    }`}
                                  >
                                    {question.correctAnswer === option && (
                                      <CheckCircle className="h-4 w-4" />
                                    )}
                                  </button>
                                  <Input
                                    value={option}
                                    onChange={(e) =>
                                      updateOption(
                                        question.id,
                                        optIndex,
                                        e.target.value
                                      )
                                    }
                                    placeholder={`Option ${optIndex + 1}`}
                                    className="flex-1"
                                  />
                                  {question.options.length > 2 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        removeOption(question.id, optIndex)
                                      }
                                      className="shrink-0 text-muted-foreground hover:text-red-600"
                                    >
                                      <XCircle className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => addOption(question.id)}
                                className="text-muted-foreground"
                              >
                                <Plus className="h-4 w-4 mr-1" /> Add Option
                              </Button>
                            </div>
                          )}

                          {/* Options for True/False */}
                          {question.type === "true_false" && (
                            <div className="space-y-2">
                              <Label>Correct Answer</Label>
                              <div className="flex gap-4">
                                {["True", "False"].map((val) => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(question.id, {
                                        correctAnswer: val,
                                      })
                                    }
                                    className={`px-4 py-2 rounded-md border-2 flex items-center gap-2 ${
                                      question.correctAnswer === val
                                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
                                        : "border-muted hover:border-muted-foreground/50"
                                    }`}
                                  >
                                    {question.correctAnswer === val && (
                                      <CheckCircle className="h-4 w-4" />
                                    )}
                                    {val}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Short Answer */}
                          {question.type === "short" && (
                            <div>
                              <Label>Expected Answer *</Label>
                              <Input
                                value={question.correctAnswer as string}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    correctAnswer: e.target.value,
                                  })
                                }
                                placeholder="Enter the expected answer..."
                              />
                              <p className="text-xs text-muted-foreground mt-1">
                                Student answers will be compared to this
                                (case-insensitive)
                              </p>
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
                                  updateQuestion(question.id, {
                                    points: Math.max(1, Number(e.target.value)),
                                  })
                                }
                              />
                            </div>
                            <div>
                              <Label>Explanation (optional)</Label>
                              <Input
                                value={question.explanation}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    explanation: e.target.value,
                                  })
                                }
                                placeholder="Why is this the correct answer?"
                              />
                            </div>
                          </div>

                          {/* Remove Question */}
                          <div className="flex justify-end pt-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeQuestion(question.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="h-4 w-4 mr-1" /> Remove
                              Question
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions - Fixed Footer */}
          <div className="flex justify-end gap-3 p-6 border-t bg-muted/30">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={
                createQuizMutation.isPending ||
                !selectedCourseId ||
                !selectedModuleId ||
                !title.trim()
              }
            >
              {createQuizMutation.isPending ? "Creating..." : "Create Quiz"}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// Edit Quiz Modal
function EditQuizModal({
  quiz,
  courses,
  onClose,
  onSuccess,
}: {
  quiz: Quiz;
  courses: Course[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState(quiz.title);
  const [description, setDescription] = useState(quiz.description || "");
  const [courseId, setCourseId] = useState(quiz.courseId);
  const [moduleId, setModuleId] = useState(quiz.moduleId);
  const [passingScore, setPassingScore] = useState(quiz.passingScore);
  const [timeLimit, setTimeLimit] = useState(
    quiz.timeLimitSeconds ? Math.ceil(quiz.timeLimitSeconds / 60) : 0
  );
  const [showCorrections, setShowCorrections] = useState(quiz.showCorrections);
  const [questions, setQuestions] = useState<QuestionForm[]>(
    quiz.questions.map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      options: q.options || [],
      correctAnswer: q.correctAnswer,
      points: q.points,
      explanation: q.explanation || "",
    }))
  );
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch modules for selected course
  const { data: modules = [] } = useModulesByCourse(courseId);

  const updateQuizMutation = useUpdateQuiz();

  const addQuestion = (type: QuestionType) => {
    const newQuestion: QuestionForm = {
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
    setQuestions([...questions, newQuestion]);
    setExpandedQuestion(newQuestion.id);
  };

  const updateQuestion = (id: string, updates: Partial<QuestionForm>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
    if (expandedQuestion === id) {
      setExpandedQuestion(null);
    }
  };

  const updateOption = (
    questionId: string,
    optionIndex: number,
    value: string
  ) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          const newOptions = [...q.options];
          newOptions[optionIndex] = value;
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  const addOption = (questionId: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.type === "mcq") {
          return { ...q, options: [...q.options, ""] };
        }
        return q;
      })
    );
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options.length > 2) {
          const newOptions = q.options.filter((_, i) => i !== optionIndex);
          let newCorrectAnswer = q.correctAnswer;
          if (q.correctAnswer === q.options[optionIndex]) {
            newCorrectAnswer = "";
          }
          return { ...q, options: newOptions, correctAnswer: newCorrectAnswer };
        }
        return q;
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!courseId || !moduleId || !title.trim()) {
      toast({
        title: "Required Fields",
        description: "Please select a course, module, and enter a title",
        variant: "destructive",
      });
      return;
    }

    // Validate questions
    for (const q of questions) {
      if (!q.prompt.trim()) {
        toast({
          title: "Validation Error",
          description: "All questions must have a prompt",
          variant: "destructive",
        });
        return;
      }
      if (q.type === "mcq" && q.options.some((o) => !o.trim())) {
        toast({
          title: "Validation Error",
          description: "All options must be filled in",
          variant: "destructive",
        });
        return;
      }
      if (
        !q.correctAnswer ||
        (Array.isArray(q.correctAnswer) && q.correctAnswer.length === 0)
      ) {
        toast({
          title: "Validation Error",
          description: "All questions must have a correct answer",
          variant: "destructive",
        });
        return;
      }
    }

    try {
      const formattedQuestions: Question[] = questions.map((q, index) => {
        const baseQuestion = {
          id: q.id,
          type: q.type,
          prompt: q.prompt.trim(),
          correctAnswer: q.correctAnswer,
          points: q.points,
          order: index,
        };

        if (q.type !== "short") {
          Object.assign(baseQuestion, { options: q.options });
        }

        if (q.explanation?.trim()) {
          Object.assign(baseQuestion, { explanation: q.explanation.trim() });
        }

        return baseQuestion as Question;
      });

      const updateData: Parameters<typeof updateQuizMutation.mutateAsync>[0] = {
        quizId: quiz.id,
        courseId: quiz.courseId,
        data: {
          title: title.trim(),
          description: description.trim() || "",
          courseId,
          moduleId,
          passingScore,
          questions: formattedQuestions,
          showCorrections,
        },
      };

      if (timeLimit > 0) {
        updateData.data.timeLimitSeconds = timeLimit * 60;
      }

      await updateQuizMutation.mutateAsync(updateData);
      onSuccess();
    } catch {
      toast({
        title: "Error",
        description: "Failed to update quiz",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-lg shadow-xl w-full max-w-3xl border max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Edit Quiz</h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Basic Info Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Basic Information
              </h3>

              {/* Course Selection */}
              <div>
                <Label htmlFor="edit-course">Course *</Label>
                <select
                  id="edit-course"
                  value={courseId}
                  onChange={(e) => {
                    setCourseId(e.target.value);
                    setModuleId("");
                  }}
                  className="w-full mt-1 px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="">Select a course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Module Selection */}
              {courseId && (
                <div>
                  <Label htmlFor="edit-module">Module *</Label>
                  <select
                    id="edit-module"
                    value={moduleId}
                    onChange={(e) => setModuleId(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  >
                    <option value="">Select a module</option>
                    {modules.map((module: Module) => (
                      <option key={module.id} value={module.id}>
                        {module.title}
                      </option>
                    ))}
                  </select>
                  {modules.length === 0 && (
                    <p className="text-xs text-amber-600 mt-1">
                      This course has no modules. Please add modules to the
                      course first.
                    </p>
                  )}
                </div>
              )}

              {/* Title */}
              <div>
                <Label htmlFor="edit-title">Quiz Title *</Label>
                <Input
                  id="edit-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Chapter 1 Assessment"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of the quiz..."
                  rows={2}
                />
              </div>

              {/* Settings Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-passingScore">Passing Score (%)</Label>
                  <Input
                    id="edit-passingScore"
                    type="number"
                    min={0}
                    max={100}
                    value={passingScore}
                    onChange={(e) => setPassingScore(Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-timeLimit">Time Limit (minutes)</Label>
                  <Input
                    id="edit-timeLimit"
                    type="number"
                    min={0}
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(Number(e.target.value))}
                    placeholder="0 = no limit"
                  />
                </div>
              </div>

              {/* Show Corrections */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-showCorrections"
                  checked={showCorrections}
                  onChange={(e) => setShowCorrections(e.target.checked)}
                  className="w-4 h-4 rounded border-input"
                />
                <Label
                  htmlFor="edit-showCorrections"
                  className="cursor-pointer"
                >
                  Show correct answers after submission
                </Label>
              </div>
            </div>

            {/* Questions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                  Questions ({questions.length})
                </h3>
              </div>

              {/* Add Question Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion("mcq")}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Multiple Choice
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion("true_false")}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  True/False
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion("short")}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Short Answer
                </Button>
              </div>

              {/* Questions List */}
              {questions.length === 0 ? (
                <div className="border border-dashed rounded-lg p-8 text-center">
                  <HelpCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    No questions added yet. Click a button above to add your
                    first question.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {questions.map((question, index) => (
                    <div
                      key={question.id}
                      className="border rounded-lg overflow-hidden bg-muted/30"
                    >
                      {/* Question Header */}
                      <div
                        className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50"
                        onClick={() =>
                          setExpandedQuestion(
                            expandedQuestion === question.id
                              ? null
                              : question.id
                          )
                        }
                      >
                        <div className="flex items-center gap-3">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Q{index + 1}.</span>
                          <Badge variant="outline" className="text-xs">
                            {questionTypeLabels[question.type]}
                          </Badge>
                          <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                            {question.prompt || "Untitled question"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {question.points} pt
                            {question.points !== 1 ? "s" : ""}
                          </span>
                          {expandedQuestion === question.id ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </div>
                      </div>

                      {/* Question Editor (Expanded) */}
                      {expandedQuestion === question.id && (
                        <div className="p-4 border-t space-y-4 bg-background">
                          {/* Question Prompt */}
                          <div>
                            <Label>Question *</Label>
                            <Textarea
                              value={question.prompt}
                              onChange={(e) =>
                                updateQuestion(question.id, {
                                  prompt: e.target.value,
                                })
                              }
                              placeholder="Enter your question here..."
                              rows={2}
                            />
                          </div>

                          {/* Options for MCQ */}
                          {question.type === "mcq" && (
                            <div className="space-y-2">
                              <Label>
                                Options (click to set correct answer)
                              </Label>
                              {question.options.map((option, optIndex) => (
                                <div
                                  key={optIndex}
                                  className="flex items-center gap-2"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(question.id, {
                                        correctAnswer: option,
                                      })
                                    }
                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                      question.correctAnswer === option
                                        ? "border-emerald-500 bg-emerald-500 text-white"
                                        : "border-muted-foreground/30"
                                    }`}
                                  >
                                    {question.correctAnswer === option && (
                                      <CheckCircle className="h-4 w-4" />
                                    )}
                                  </button>
                                  <Input
                                    value={option}
                                    onChange={(e) =>
                                      updateOption(
                                        question.id,
                                        optIndex,
                                        e.target.value
                                      )
                                    }
                                    placeholder={`Option ${optIndex + 1}`}
                                    className="flex-1"
                                  />
                                  {question.options.length > 2 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        removeOption(question.id, optIndex)
                                      }
                                      className="shrink-0 text-muted-foreground hover:text-red-600"
                                    >
                                      <XCircle className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => addOption(question.id)}
                                className="text-muted-foreground"
                              >
                                <Plus className="h-4 w-4 mr-1" /> Add Option
                              </Button>
                            </div>
                          )}

                          {/* Options for True/False */}
                          {question.type === "true_false" && (
                            <div className="space-y-2">
                              <Label>Correct Answer</Label>
                              <div className="flex gap-4">
                                {["True", "False"].map((val) => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(question.id, {
                                        correctAnswer: val,
                                      })
                                    }
                                    className={`px-4 py-2 rounded-md border-2 flex items-center gap-2 ${
                                      question.correctAnswer === val
                                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
                                        : "border-muted hover:border-muted-foreground/50"
                                    }`}
                                  >
                                    {question.correctAnswer === val && (
                                      <CheckCircle className="h-4 w-4" />
                                    )}
                                    {val}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Short Answer */}
                          {question.type === "short" && (
                            <div>
                              <Label>Expected Answer *</Label>
                              <Input
                                value={question.correctAnswer as string}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    correctAnswer: e.target.value,
                                  })
                                }
                                placeholder="Enter the expected answer..."
                              />
                              <p className="text-xs text-muted-foreground mt-1">
                                Student answers will be compared to this
                                (case-insensitive)
                              </p>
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
                                  updateQuestion(question.id, {
                                    points: Math.max(1, Number(e.target.value)),
                                  })
                                }
                              />
                            </div>
                            <div>
                              <Label>Explanation (optional)</Label>
                              <Input
                                value={question.explanation}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    explanation: e.target.value,
                                  })
                                }
                                placeholder="Why is this the correct answer?"
                              />
                            </div>
                          </div>

                          {/* Remove Question */}
                          <div className="flex justify-end pt-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeQuestion(question.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="h-4 w-4 mr-1" /> Remove
                              Question
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions - Fixed Footer */}
          <div className="flex justify-end gap-3 p-6 border-t bg-muted/30">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={
                updateQuizMutation.isPending ||
                !courseId ||
                !moduleId ||
                !title.trim()
              }
            >
              {updateQuizMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
