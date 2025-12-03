import { createLazyFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  Upload,
  Plus,
  Trash2,
  GripVertical,
  AlertCircle,
  Loader2,
  HelpCircle,
  Clock,
  CheckCircle,
  Eye,
  XCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { TeacherLayout } from "@/components/layouts/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fadeSlideUp,
  staggerContainer,
  staggerItem,
} from "@/utils/animationVariants";
import {
  useCourse,
  useModulesByCourse,
  useUpdateCourse,
  useCreateModule,
  useUpdateModule,
  useDeleteModule,
} from "@/hooks";
import {
  useQuizzesByCourse,
  useCreateQuiz,
  useDeleteQuiz,
} from "@/hooks/useQuiz";
import type { CourseLevel, Module, Quiz } from "@/types";

export const Route = createLazyFileRoute("/teacher/courses/$courseId/edit")({
  component: EditCoursePage,
});

interface ModuleForm {
  id: string;
  title: string;
  description: string;
  order: number;
  isNew?: boolean;
}

function EditCoursePage() {
  const { courseId } = Route.useParams();
  const navigate = useNavigate();

  // Fetch course and modules data
  const {
    data: course,
    isLoading: courseLoading,
    error: courseError,
  } = useCourse(courseId);
  const { data: modulesData, isLoading: modulesLoading } =
    useModulesByCourse(courseId);
  const updateCourseMutation = useUpdateCourse();
  const createModuleMutation = useCreateModule();
  const updateModuleMutation = useUpdateModule();
  const deleteModuleMutation = useDeleteModule();

  const [activeTab, setActiveTab] = useState<
    "basic" | "curriculum" | "pricing" | "quiz"
  >("basic");
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form state - initialized from fetched data
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState<CourseLevel>("beginner");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [price, setPrice] = useState("");
  const [modules, setModules] = useState<ModuleForm[]>([]);

  // Initialize form when data loads
  useEffect(() => {
    if (course) {
      setTitle(course.title);
      setDescription(course.description);
      setLevel(course.level);
      setCategory(course.category);
      setTags(course.tags ?? []);
      setThumbnailPreview(course.thumbnailUrl ?? "");
      setPrice(course.price?.toString() ?? "0");
    }
  }, [course]);

  useEffect(() => {
    if (modulesData) {
      setModules(
        modulesData.map((mod: Module) => ({
          id: mod.id,
          title: mod.title,
          description: mod.description ?? "",
          order: mod.order,
        }))
      );
    }
  }, [modulesData]);

  const categories = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Languages",
    "History",
    "Geography",
  ];

  const markChanged = () => {
    if (!hasChanges) setHasChanges(true);
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setThumbnailPreview(event.target?.result as string);
        markChanged();
      };
      reader.readAsDataURL(file);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
      markChanged();
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
    markChanged();
  };

  const addModule = () => {
    const newModule: ModuleForm = {
      id: `new-${Date.now()}`,
      title: `Module ${modules.length + 1}`,
      description: "",
      order: modules.length + 1,
      isNew: true,
    };
    setModules([...modules, newModule]);
    markChanged();
  };

  const updateModuleTitle = (moduleId: string, newTitle: string) => {
    setModules(
      modules.map((mod) =>
        mod.id === moduleId ? { ...mod, title: newTitle } : mod
      )
    );
    markChanged();
  };

  const updateModuleDescription = (
    moduleId: string,
    newDescription: string
  ) => {
    setModules(
      modules.map((mod) =>
        mod.id === moduleId ? { ...mod, description: newDescription } : mod
      )
    );
    markChanged();
  };

  const removeModuleLocal = async (moduleId: string) => {
    const moduleToRemove = modules.find((m) => m.id === moduleId);
    if (!moduleToRemove) return;

    // If it's not a new module, delete from database
    if (!moduleToRemove.isNew) {
      try {
        await deleteModuleMutation.mutateAsync({ moduleId, courseId });
      } catch (error) {
        console.error("Failed to delete module:", error);
        return;
      }
    }

    setModules(modules.filter((mod) => mod.id !== moduleId));
    markChanged();
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Update course
      await updateCourseMutation.mutateAsync({
        courseId,
        data: {
          title,
          description,
          level,
          category,
          tags,
          price: parseFloat(price) || 0,
        },
      });

      // Update/create modules
      for (const mod of modules) {
        if (mod.isNew) {
          await createModuleMutation.mutateAsync({
            title: mod.title,
            description: mod.description,
            order: mod.order,
            courseId,
            contentIds: [],
          });
        } else {
          await updateModuleMutation.mutateAsync({
            moduleId: mod.id,
            courseId,
            data: {
              title: mod.title,
              description: mod.description,
              order: mod.order,
            },
          });
        }
      }

      setHasChanges(false);
      navigate({ to: "/teacher/courses" });
    } catch (error) {
      console.error("Failed to save course:", error);
    } finally {
      setIsSaving(false);
    }
  };

  // Loading state
  if (courseLoading || modulesLoading) {
    return (
      <TeacherLayout>
        <div className="p-6 max-w-4xl mx-auto">
          <Skeleton className="h-8 w-48 mb-6" />
          <Card>
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-10 w-1/2" />
            </CardContent>
          </Card>
        </div>
      </TeacherLayout>
    );
  }

  // Error state
  if (courseError || !course) {
    return (
      <TeacherLayout>
        <div className="p-6 flex flex-col items-center justify-center gap-4">
          <AlertCircle className="h-16 w-16 text-destructive" />
          <h1 className="text-xl font-semibold">Course Not Found</h1>
          <p className="text-muted-foreground">
            The course you&apos;re trying to edit doesn&apos;t exist.
          </p>
          <Link to="/teacher/courses">
            <Button>Back to Courses</Button>
          </Link>
        </div>
      </TeacherLayout>
    );
  }

  const tabs = [
    { id: "basic" as const, label: "Basic Info" },
    { id: "curriculum" as const, label: "Curriculum" },
    { id: "quiz" as const, label: "Quizzes" },
    { id: "pricing" as const, label: "Pricing" },
  ];

  return (
    <TeacherLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <Link to="/teacher/courses">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Edit Course</h1>
              <p className="text-muted-foreground">{course.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <Badge variant="secondary" className="mr-2">
                Unsaved changes
              </Badge>
            )}
            <Button
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div variants={fadeSlideUp}>
          <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Tab Content */}
        <motion.div variants={staggerItem}>
          {activeTab === "basic" && (
            <Card>
              <CardContent className="p-6 space-y-6">
                {/* Thumbnail */}
                <div>
                  <Label>Course Thumbnail</Label>
                  <div className="mt-2 flex items-start gap-4">
                    <div className="w-48 h-32 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                      {thumbnailPreview ? (
                        <img
                          src={thumbnailPreview}
                          alt="Thumbnail preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Upload className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailChange}
                        className="hidden"
                        id="thumbnail-upload"
                      />
                      <label htmlFor="thumbnail-upload">
                        <Button variant="outline" size="sm" asChild>
                          <span>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Image
                          </span>
                        </Button>
                      </label>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Recommended: 800x450px (16:9)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <Label htmlFor="title">Course Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      markChanged();
                    }}
                    placeholder="Enter a descriptive title..."
                    className="mt-2"
                  />
                </div>

                {/* Description */}
                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      markChanged();
                    }}
                    placeholder="Describe what students will learn..."
                    rows={4}
                    className="mt-2"
                  />
                </div>

                {/* Level and Category */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="level">Level *</Label>
                    <select
                      id="level"
                      value={level}
                      onChange={(e) => {
                        setLevel(e.target.value as CourseLevel);
                        markChanged();
                      }}
                      className="mt-2 w-full h-10 px-3 py-2 bg-background border rounded-md"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        markChanged();
                      }}
                      className="mt-2 w-full h-10 px-3 py-2 bg-background border rounded-md"
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <Label htmlFor="tags">Tags</Label>
                  <div className="mt-2 flex gap-2">
                    <Input
                      id="tags"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && (e.preventDefault(), addTag())
                      }
                      placeholder="Add a tag..."
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" onClick={addTag}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="cursor-pointer"
                          onClick={() => removeTag(tag)}
                        >
                          {tag} ×
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "curriculum" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold">Course Modules</h2>
                  <p className="text-sm text-muted-foreground">
                    Organize your course into modules. Add content to each
                    module after saving.
                  </p>
                </div>
                <Button
                  onClick={addModule}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Module
                </Button>
              </div>

              {modules.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <div className="text-muted-foreground">
                      <p className="font-medium">No modules yet</p>
                      <p className="text-sm">
                        Click &ldquo;Add Module&rdquo; to create your first
                        module.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {modules
                    .sort((a, b) => a.order - b.order)
                    .map((module, index) => (
                      <motion.div
                        key={module.id}
                        variants={staggerItem}
                        initial="initial"
                        animate="animate"
                      >
                        <Card>
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <GripVertical className="h-5 w-5 cursor-move" />
                                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-sm flex items-center justify-center font-medium">
                                  {index + 1}
                                </span>
                              </div>
                              <div className="flex-1 space-y-3">
                                <Input
                                  value={module.title}
                                  onChange={(e) =>
                                    updateModuleTitle(module.id, e.target.value)
                                  }
                                  placeholder="Module title"
                                  className="font-medium"
                                />
                                <Textarea
                                  value={module.description}
                                  onChange={(e) =>
                                    updateModuleDescription(
                                      module.id,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Module description (optional)"
                                  rows={2}
                                />
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => removeModuleLocal(module.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            {module.isNew && (
                              <div className="mt-2 ml-11">
                                <Badge variant="outline" className="text-xs">
                                  New - will be created on save
                                </Badge>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "pricing" && (
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="max-w-md">
                  <div>
                    <Label htmlFor="price">Price (TND) *</Label>
                    <div className="mt-2 relative">
                      <Input
                        id="price"
                        type="number"
                        value={price}
                        onChange={(e) => {
                          setPrice(e.target.value);
                          markChanged();
                        }}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        className="pl-12"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                        TND
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Set to 0 for a free course.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "quiz" && <QuizTabContent courseId={courseId} />}
        </motion.div>
      </motion.div>
    </TeacherLayout>
  );
}

// Quiz Tab Content Component
function QuizTabContent({ courseId }: { courseId: string }) {
  const { data: quizzes = [], isLoading } = useQuizzesByCourse(courseId);
  const { data: modules = [] } = useModulesByCourse(courseId);
  const createQuizMutation = useCreateQuiz();
  const deleteQuizMutation = useDeleteQuiz();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizDescription, setNewQuizDescription] = useState("");
  const [newQuizModuleId, setNewQuizModuleId] = useState("");
  const [newQuizPassingScore, setNewQuizPassingScore] = useState(70);
  const [newQuizTimeLimit, setNewQuizTimeLimit] = useState(0);
  const [newQuizShowCorrections, setNewQuizShowCorrections] = useState(true);

  const handleCreateQuiz = async () => {
    if (!newQuizTitle.trim() || !newQuizModuleId) return;

    try {
      const quizData: Parameters<typeof createQuizMutation.mutateAsync>[0] = {
        moduleId: newQuizModuleId,
        courseId,
        title: newQuizTitle.trim(),
        description: newQuizDescription.trim() || "",
        passingScore: newQuizPassingScore,
        questions: [],
        showCorrections: newQuizShowCorrections,
        shuffleQuestions: false,
        shuffleOptions: false,
      };
      if (newQuizTimeLimit > 0) {
        quizData.timeLimitSeconds = newQuizTimeLimit * 60;
      }
      await createQuizMutation.mutateAsync(quizData);
      setNewQuizTitle("");
      setNewQuizDescription("");
      setNewQuizModuleId("");
      setNewQuizPassingScore(70);
      setNewQuizTimeLimit(0);
      setNewQuizShowCorrections(true);
      setShowCreateForm(false);
    } catch {
      // Error handled by mutation
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    try {
      await deleteQuizMutation.mutateAsync({ quizId, courseId });
    } catch {
      // Error handled by mutation
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Course Quizzes</h3>
          <p className="text-sm text-muted-foreground">
            Create and manage quizzes for this course
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Quiz
        </Button>
      </div>

      {/* Create Quiz Form */}
      {showCreateForm && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <h4 className="font-medium">Create New Quiz</h4>
            <div className="grid gap-4">
              {/* Module Selection */}
              <div>
                <Label htmlFor="quiz-module">Module *</Label>
                <select
                  id="quiz-module"
                  value={newQuizModuleId}
                  onChange={(e) => setNewQuizModuleId(e.target.value)}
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
                    No modules found. Please add modules in the Curriculum tab
                    first.
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="quiz-title">Quiz Title *</Label>
                <Input
                  id="quiz-title"
                  value={newQuizTitle}
                  onChange={(e) => setNewQuizTitle(e.target.value)}
                  placeholder="e.g., Module 1 Assessment"
                />
              </div>
              <div>
                <Label htmlFor="quiz-desc">Description</Label>
                <Textarea
                  id="quiz-desc"
                  value={newQuizDescription}
                  onChange={(e) => setNewQuizDescription(e.target.value)}
                  placeholder="Brief description of the quiz..."
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quiz-passing">Passing Score (%)</Label>
                  <Input
                    id="quiz-passing"
                    type="number"
                    min={0}
                    max={100}
                    value={newQuizPassingScore}
                    onChange={(e) =>
                      setNewQuizPassingScore(Number(e.target.value))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="quiz-time">Time Limit (minutes)</Label>
                  <Input
                    id="quiz-time"
                    type="number"
                    min={0}
                    value={newQuizTimeLimit}
                    onChange={(e) =>
                      setNewQuizTimeLimit(Number(e.target.value))
                    }
                    placeholder="0 = no limit"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="quiz-corrections"
                  checked={newQuizShowCorrections}
                  onChange={(e) => setNewQuizShowCorrections(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <Label htmlFor="quiz-corrections" className="cursor-pointer">
                  Show correct answers after submission
                </Label>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateQuiz}
                  disabled={
                    !newQuizModuleId ||
                    !newQuizTitle.trim() ||
                    createQuizMutation.isPending
                  }
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {createQuizMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Quiz"
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quizzes List */}
      {quizzes.length === 0 && !showCreateForm ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <HelpCircle className="h-12 w-12 text-gray-300 mb-4" />
            <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No quizzes yet
            </h4>
            <p className="text-gray-500 text-center mb-4">
              Add quizzes to test your students' understanding
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz: Quiz) => (
            <Card key={quiz.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{quiz.title}</h4>
                    {quiz.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {quiz.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <HelpCircle className="h-4 w-4" />
                        {quiz.questions?.length || 0} questions
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {quiz.timeLimitSeconds
                          ? `${Math.ceil(quiz.timeLimitSeconds / 60)} min`
                          : "No limit"}
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        {quiz.passingScore}% to pass
                      </span>
                      <span className="flex items-center gap-1">
                        {quiz.showCorrections ? (
                          <>
                            <Eye className="h-4 w-4 text-emerald-500" />
                            Shows answers
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" />
                            Hidden answers
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to="/teacher/quizzes">
                      <Button variant="outline" size="sm">
                        Edit Questions
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteQuiz(quiz.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
