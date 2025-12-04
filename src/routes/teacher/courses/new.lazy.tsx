import { createLazyFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  Eye,
  Upload,
  Plus,
  Trash2,
  GripVertical,
  Image,
  X,
  Loader2,
  Video,
  FileText,
  Link as LinkIcon,
  HelpCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { TeacherLayout } from "@/components/layouts/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  fadeSlideUp,
  staggerContainer,
  staggerItem,
} from "@/utils/animationVariants";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/hooks/useAuth";
import { useCreateCourse } from "@/hooks/useCourse";
import { useCreateModule } from "@/hooks/useModule";
import { useCreateContent } from "@/hooks/useContent";
import { useCreateQuiz } from "@/hooks/useQuiz";
import { uploadCourseThumbnail } from "@/lib/storageService";
import type {
  CourseLevel,
  CreateCourseInput,
  CreateQuizInput,
  Question,
} from "@/types";

export const Route = createLazyFileRoute("/teacher/courses/new")({
  component: NewCoursePage,
});

interface ModuleForm {
  id: string;
  title: string;
  lessons: LessonForm[];
}

interface QuestionForm {
  id: string;
  text: string;
  type: "mcq" | "true_false" | "short";
  options: string[];
  correctAnswer: string | number;
  points: number;
}

interface LessonForm {
  id: string;
  title: string;
  type: "video" | "document" | "quiz";
  duration?: number;
  videoUrl?: string;
  documentUrl?: string;
  // Quiz fields
  quizDescription?: string;
  passingScore?: number;
  timeLimitMinutes?: number;
  showCorrections?: boolean;
  questions?: QuestionForm[];
}

function NewCoursePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const createCourseMutation = useCreateCourse();
  const createModuleMutation = useCreateModule();
  const createContentMutation = useCreateContent();
  const createQuizMutation = useCreateQuiz();

  const [activeTab, setActiveTab] = useState<
    "basic" | "curriculum" | "pricing"
  >("basic");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Basic info state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [level, setLevel] = useState<CourseLevel>("beginner");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");

  // Curriculum state
  const [modules, setModules] = useState<ModuleForm[]>([
    { id: "1", title: "", lessons: [] },
  ]);
  const [expandedQuizLessons, setExpandedQuizLessons] = useState<Set<string>>(
    new Set()
  );

  // Pricing state
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");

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

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const addModule = () => {
    setModules([
      ...modules,
      { id: Date.now().toString(), title: "", lessons: [] },
    ]);
  };

  const updateModule = (moduleId: string, title: string) => {
    setModules(modules.map((m) => (m.id === moduleId ? { ...m, title } : m)));
  };

  const removeModule = (moduleId: string) => {
    if (modules.length > 1) {
      setModules(modules.filter((m) => m.id !== moduleId));
    }
  };

  const addLesson = (moduleId: string) => {
    setModules(
      modules.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: [
                ...m.lessons,
                {
                  id: Date.now().toString(),
                  title: "",
                  type: "video" as const,
                },
              ],
            }
          : m
      )
    );
  };

  const updateLesson = (
    moduleId: string,
    lessonId: string,
    updates: Partial<LessonForm>
  ) => {
    setModules(
      modules.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === lessonId ? { ...l, ...updates } : l
              ),
            }
          : m
      )
    );
  };

  const removeLesson = (moduleId: string, lessonId: string) => {
    setModules(
      modules.map((m) =>
        m.id === moduleId
          ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
          : m
      )
    );
  };

  const toggleQuizExpanded = (lessonId: string) => {
    setExpandedQuizLessons((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(lessonId)) {
        newSet.delete(lessonId);
      } else {
        newSet.add(lessonId);
      }
      return newSet;
    });
  };

  const addQuestionToLesson = (moduleId: string, lessonId: string) => {
    const newQuestion: QuestionForm = {
      id: Date.now().toString(),
      text: "",
      type: "mcq",
      options: ["", "", "", ""],
      correctAnswer: 0,
      points: 1,
    };
    setModules(
      modules.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === lessonId
                  ? { ...l, questions: [...(l.questions || []), newQuestion] }
                  : l
              ),
            }
          : m
      )
    );
  };

  const updateQuestionInLesson = (
    moduleId: string,
    lessonId: string,
    questionId: string,
    updates: Partial<QuestionForm>
  ) => {
    setModules(
      modules.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === lessonId
                  ? {
                      ...l,
                      questions: (l.questions || []).map((q) =>
                        q.id === questionId ? { ...q, ...updates } : q
                      ),
                    }
                  : l
              ),
            }
          : m
      )
    );
  };

  const removeQuestionFromLesson = (
    moduleId: string,
    lessonId: string,
    questionId: string
  ) => {
    setModules(
      modules.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === lessonId
                  ? {
                      ...l,
                      questions: (l.questions || []).filter(
                        (q) => q.id !== questionId
                      ),
                    }
                  : l
              ),
            }
          : m
      )
    );
  };

  const handleSubmit = async (asDraft = false) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to create a course",
        variant: "destructive",
      });
      return;
    }

    if (!title.trim()) {
      toast({
        title: "Title Required",
        description: "Please enter a course title",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload thumbnail if provided
      let thumbnailUrl = "";
      if (thumbnailFile) {
        // We'll use a temporary ID for the upload path
        const tempId = Date.now().toString();
        const uploadResult = await uploadCourseThumbnail(thumbnailFile, tempId);
        thumbnailUrl = uploadResult.downloadUrl;
      }

      // Prepare course data
      const courseData: CreateCourseInput = {
        title: title.trim(),
        description: description.trim() || shortDescription.trim(),
        level,
        category,
        type: "paid" as const,
        price: parseFloat(price) || 0,
        status: asDraft ? "draft" : "pending",
        teacherId: user.id,
        teacherName: user.displayName || user.email || "Unknown Teacher",
        thumbnailUrl,
        moduleIds: [],
        tags,
      };

      // Create the course
      const courseId = await createCourseMutation.mutateAsync(courseData);

      // Create modules for the course with their lessons
      const validModules = modules.filter((m) => m.title.trim());
      for (let i = 0; i < validModules.length; i++) {
        const module = validModules[i];

        // Create the module and get its ID
        const moduleId = await createModuleMutation.mutateAsync({
          courseId,
          title: module.title,
          description: "",
          order: i,
          contentIds: [],
        });

        // Create lessons (content) for this module
        const validLessons = module.lessons.filter((l) => l.title.trim());
        for (let j = 0; j < validLessons.length; j++) {
          const lesson = validLessons[j];

          if (lesson.type === "quiz") {
            // Create quiz for this lesson
            const questions: Question[] = (lesson.questions || [])
              .filter((q) => q.text.trim())
              .map((q, qIndex) => {
                const baseQuestion = {
                  id: `q_${Date.now()}_${qIndex}`,
                  type: q.type as Question["type"],
                  prompt: q.text,
                  correctAnswer:
                    q.type === "mcq"
                      ? q.options[q.correctAnswer as number] || ""
                      : q.type === "true_false"
                        ? String(q.correctAnswer)
                        : String(q.correctAnswer),
                  points: q.points || 1,
                  order: qIndex,
                };

                // Only add options for mcq questions
                if (q.type === "mcq") {
                  return {
                    ...baseQuestion,
                    options: q.options.filter((o) => o.trim()),
                  };
                }
                return baseQuestion;
              });

            if (questions.length > 0) {
              const quizData: CreateQuizInput = {
                moduleId,
                courseId,
                title: lesson.title,
                description: lesson.quizDescription || "",
                passingScore: lesson.passingScore || 70,
                ...(lesson.timeLimitMinutes && lesson.timeLimitMinutes > 0
                  ? { timeLimitSeconds: lesson.timeLimitMinutes * 60 }
                  : {}),
                questions,
                showCorrections: lesson.showCorrections ?? true,
              };

              await createQuizMutation.mutateAsync(quizData);
            }
          } else {
            // Create video or document (pdf) content
            const contentType = lesson.type === "document" ? "pdf" : "video";
            const contentData: Parameters<
              typeof createContentMutation.mutateAsync
            >[0] = {
              moduleId,
              title: lesson.title,
              type: contentType,
              order: j,
              storagePath: lesson.videoUrl || lesson.documentUrl || "",
            };

            // Only add optional properties if they have values
            const url = lesson.videoUrl || lesson.documentUrl;
            if (url) {
              contentData.downloadUrl = url;
            }
            if (lesson.duration && lesson.duration > 0) {
              contentData.durationSeconds = lesson.duration * 60;
            }

            await createContentMutation.mutateAsync(contentData);
          }
        }
      }

      toast({
        title: asDraft ? "Draft Saved" : "Submitted for Review",
        description: asDraft
          ? "Your course draft has been saved successfully"
          : "Your course has been submitted for review and will be published once approved",
      });

      navigate({ to: "/teacher/courses" });
    } catch (error) {
      console.error("Error creating course:", error);
      toast({
        title: "Error",
        description: "Failed to create course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs = [
    { id: "basic" as const, label: "Basic Info" },
    { id: "curriculum" as const, label: "Curriculum" },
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
                Back to Courses
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Create New Course</h1>
              <p className="text-muted-foreground">
                Add a new course to your catalog
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleSubmit(true)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Draft
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting || !title.trim()}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Eye className="h-4 w-4 mr-2" />
              )}
              Publish for Review
            </Button>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div variants={staggerItem}>
          <div className="border-b border-border">
            <nav className="flex gap-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 relative font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? "text-emerald-600"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600"
                    />
                  )}
                </button>
              ))}
            </nav>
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
                  <div className="mt-2 flex items-start gap-6">
                    <div className="w-48 h-32 bg-muted rounded-lg overflow-hidden flex items-center justify-center border-2 border-dashed border-border">
                      {thumbnailPreview ? (
                        <img
                          src={thumbnailPreview}
                          alt="Thumbnail preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center text-muted-foreground">
                          <Image className="h-8 w-8 mx-auto mb-2" />
                          <span className="text-sm">No image</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailChange}
                        className="hidden"
                        id="thumbnail-upload"
                      />
                      <label htmlFor="thumbnail-upload">
                        <Button variant="outline" asChild>
                          <span>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Image
                          </span>
                        </Button>
                      </label>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Recommended: 1280x720px, JPG or PNG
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
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a descriptive title for your course"
                    className="mt-2"
                  />
                </div>

                {/* Short Description */}
                <div>
                  <Label htmlFor="shortDesc">Short Description</Label>
                  <Input
                    id="shortDesc"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="A brief summary (displayed in course cards)"
                    className="mt-2"
                    maxLength={150}
                  />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {shortDescription.length}/150 characters
                  </p>
                </div>

                {/* Full Description */}
                <div>
                  <Label htmlFor="description">Full Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide a detailed description of what students will learn"
                    className="mt-2 min-h-[150px]"
                  />
                </div>

                {/* Category & Level */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="level">Difficulty Level</Label>
                    <select
                      id="level"
                      value={level}
                      onChange={(e) => setLevel(e.target.value as CourseLevel)}
                      className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <Label>Tags</Label>
                  <div className="mt-2 flex gap-2">
                    <Input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      placeholder="Add a tag"
                      onKeyPress={(e) =>
                        e.key === "Enter" && (e.preventDefault(), addTag())
                      }
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" onClick={addTag}>
                      Add
                    </Button>
                  </div>
                  {tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="flex items-center gap-1"
                        >
                          {tag}
                          <button onClick={() => removeTag(tag)}>
                            <X className="h-3 w-3" />
                          </button>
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
              {modules.map((module, moduleIndex) => (
                <Card key={module.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <GripVertical className="h-5 w-5 cursor-move" />
                        <span className="font-medium">
                          Module {moduleIndex + 1}
                        </span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <Input
                          value={module.title}
                          onChange={(e) =>
                            updateModule(module.id, e.target.value)
                          }
                          placeholder="Module title"
                        />

                        {/* Lessons */}
                        <div className="space-y-2 pl-6">
                          {module.lessons.map((lesson, lessonIndex) => (
                            <div
                              key={lesson.id}
                              className="space-y-3 p-4 bg-muted/50 rounded-lg border border-border"
                            >
                              <div className="flex items-center gap-3">
                                <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                                <div className="flex-1 flex items-center gap-2">
                                  <select
                                    value={lesson.type}
                                    onChange={(e) =>
                                      updateLesson(module.id, lesson.id, {
                                        type: e.target
                                          .value as LessonForm["type"],
                                      })
                                    }
                                    className="rounded-md border border-input bg-background px-2 py-1.5 text-sm"
                                  >
                                    <option value="video">Video</option>
                                    <option value="document">Document</option>
                                    <option value="quiz">Quiz</option>
                                  </select>
                                  <Input
                                    value={lesson.title}
                                    onChange={(e) =>
                                      updateLesson(module.id, lesson.id, {
                                        title: e.target.value,
                                      })
                                    }
                                    placeholder={`Lesson ${lessonIndex + 1} title`}
                                    className="flex-1"
                                  />
                                  {lesson.type === "video" && (
                                    <Input
                                      type="number"
                                      value={lesson.duration || ""}
                                      onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        if (val)
                                          updateLesson(module.id, lesson.id, {
                                            duration: val,
                                          });
                                      }}
                                      placeholder="Minutes"
                                      className="w-24"
                                    />
                                  )}
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    removeLesson(module.id, lesson.id)
                                  }
                                  className="text-muted-foreground hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>

                              {/* Video URL Input */}
                              {lesson.type === "video" && (
                                <div className="ml-7 space-y-2">
                                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Video className="h-3 w-3" />
                                    Video URL (YouTube, Vimeo, or direct link)
                                  </Label>
                                  <div className="flex gap-2">
                                    <div className="relative flex-1">
                                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input
                                        value={lesson.videoUrl || ""}
                                        onChange={(e) =>
                                          updateLesson(module.id, lesson.id, {
                                            videoUrl: e.target.value,
                                          })
                                        }
                                        placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                                        className="pl-10"
                                      />
                                    </div>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="shrink-0"
                                    >
                                      <Upload className="h-4 w-4 mr-1" />
                                      Upload
                                    </Button>
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Paste a YouTube, Vimeo URL, or upload your
                                    own video file
                                  </p>
                                </div>
                              )}

                              {/* Document URL Input */}
                              {lesson.type === "document" && (
                                <div className="ml-7 space-y-2">
                                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                                    <FileText className="h-3 w-3" />
                                    Document URL or Upload
                                  </Label>
                                  <div className="flex gap-2">
                                    <div className="relative flex-1">
                                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input
                                        value={lesson.documentUrl || ""}
                                        onChange={(e) =>
                                          updateLesson(module.id, lesson.id, {
                                            documentUrl: e.target.value,
                                          })
                                        }
                                        placeholder="https://docs.google.com/... or direct PDF link"
                                        className="pl-10"
                                      />
                                    </div>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="shrink-0"
                                    >
                                      <Upload className="h-4 w-4 mr-1" />
                                      Upload PDF
                                    </Button>
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Paste a Google Docs, PDF link, or upload a
                                    document file (PDF, DOCX)
                                  </p>
                                </div>
                              )}

                              {/* Quiz Editor */}
                              {lesson.type === "quiz" && (
                                <div className="ml-7 space-y-3">
                                  <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleQuizExpanded(lesson.id)
                                      }
                                      className="w-full flex items-center justify-between text-left"
                                    >
                                      <div className="flex items-center gap-2">
                                        <HelpCircle className="h-4 w-4 text-emerald-600" />
                                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                                          Quiz Settings & Questions (
                                          {(lesson.questions || []).length}{" "}
                                          questions)
                                        </span>
                                      </div>
                                      {expandedQuizLessons.has(lesson.id) ? (
                                        <ChevronUp className="h-4 w-4 text-emerald-600" />
                                      ) : (
                                        <ChevronDown className="h-4 w-4 text-emerald-600" />
                                      )}
                                    </button>

                                    {expandedQuizLessons.has(lesson.id) && (
                                      <div className="mt-4 space-y-4">
                                        <div>
                                          <Label className="text-sm text-emerald-700 dark:text-emerald-400">
                                            Quiz Description
                                          </Label>
                                          <Textarea
                                            value={lesson.quizDescription || ""}
                                            onChange={(e) =>
                                              updateLesson(
                                                module.id,
                                                lesson.id,
                                                {
                                                  quizDescription:
                                                    e.target.value,
                                                }
                                              )
                                            }
                                            placeholder="Instructions for students..."
                                            className="mt-1 bg-white dark:bg-slate-800"
                                            rows={2}
                                          />
                                        </div>

                                        <div className="grid grid-cols-3 gap-3">
                                          <div>
                                            <Label className="text-sm text-emerald-700 dark:text-emerald-400">
                                              Passing Score (%)
                                            </Label>
                                            <Input
                                              type="number"
                                              min="0"
                                              max="100"
                                              value={lesson.passingScore || 70}
                                              onChange={(e) =>
                                                updateLesson(
                                                  module.id,
                                                  lesson.id,
                                                  {
                                                    passingScore:
                                                      parseInt(
                                                        e.target.value
                                                      ) || 70,
                                                  }
                                                )
                                              }
                                              className="mt-1 bg-white dark:bg-slate-800"
                                            />
                                          </div>
                                          <div>
                                            <Label className="text-sm text-emerald-700 dark:text-emerald-400">
                                              Time Limit (min)
                                            </Label>
                                            <Input
                                              type="number"
                                              min="0"
                                              value={
                                                lesson.timeLimitMinutes || ""
                                              }
                                              onChange={(e) => {
                                                const val = parseInt(
                                                  e.target.value
                                                );
                                                updateLesson(
                                                  module.id,
                                                  lesson.id,
                                                  {
                                                    timeLimitMinutes:
                                                      val > 0 ? val : 0,
                                                  }
                                                );
                                              }}
                                              placeholder="No limit"
                                              className="mt-1 bg-white dark:bg-slate-800"
                                            />
                                          </div>
                                          <div className="flex items-end">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                              <input
                                                type="checkbox"
                                                checked={
                                                  lesson.showCorrections ||
                                                  false
                                                }
                                                onChange={(e) =>
                                                  updateLesson(
                                                    module.id,
                                                    lesson.id,
                                                    {
                                                      showCorrections:
                                                        e.target.checked,
                                                    }
                                                  )
                                                }
                                                className="rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                                              />
                                              <span className="text-sm text-emerald-700 dark:text-emerald-400">
                                                Show corrections
                                              </span>
                                            </label>
                                          </div>
                                        </div>

                                        <div className="border-t border-emerald-200 dark:border-emerald-700 pt-4">
                                          <div className="flex items-center justify-between mb-3">
                                            <h4 className="font-medium text-emerald-700 dark:text-emerald-400">
                                              Questions
                                            </h4>
                                            <Button
                                              type="button"
                                              size="sm"
                                              onClick={() =>
                                                addQuestionToLesson(
                                                  module.id,
                                                  lesson.id
                                                )
                                              }
                                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                            >
                                              <Plus className="h-3 w-3 mr-1" />
                                              Add Question
                                            </Button>
                                          </div>

                                          {(lesson.questions || []).length ===
                                          0 ? (
                                            <p className="text-sm text-emerald-600 dark:text-emerald-500 italic">
                                              No questions yet. Click "Add
                                              Question" to start.
                                            </p>
                                          ) : (
                                            <div className="space-y-3">
                                              {(lesson.questions || []).map(
                                                (question, qIndex) => (
                                                  <div
                                                    key={question.id}
                                                    className="p-3 bg-white dark:bg-slate-800 rounded-lg border border-emerald-200 dark:border-emerald-700"
                                                  >
                                                    <div className="flex items-start justify-between mb-3">
                                                      <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                                                        Question {qIndex + 1}
                                                      </span>
                                                      <div className="flex items-center gap-2">
                                                        <select
                                                          value={question.type}
                                                          onChange={(e) => {
                                                            const newType = e
                                                              .target
                                                              .value as QuestionForm["type"];
                                                            let updates: Partial<QuestionForm> =
                                                              { type: newType };
                                                            if (
                                                              newType ===
                                                              "true_false"
                                                            ) {
                                                              updates.options =
                                                                [
                                                                  "True",
                                                                  "False",
                                                                ];
                                                              updates.correctAnswer = 0;
                                                            } else if (
                                                              newType === "mcq"
                                                            ) {
                                                              updates.options =
                                                                [
                                                                  "",
                                                                  "",
                                                                  "",
                                                                  "",
                                                                ];
                                                              updates.correctAnswer = 0;
                                                            } else {
                                                              updates.options =
                                                                [];
                                                              updates.correctAnswer =
                                                                "";
                                                            }
                                                            updateQuestionInLesson(
                                                              module.id,
                                                              lesson.id,
                                                              question.id,
                                                              updates
                                                            );
                                                          }}
                                                          className="text-xs rounded border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1"
                                                        >
                                                          <option value="mcq">
                                                            Multiple Choice
                                                          </option>
                                                          <option value="true_false">
                                                            True/False
                                                          </option>
                                                          <option value="short">
                                                            Short Answer
                                                          </option>
                                                        </select>
                                                        <Button
                                                          type="button"
                                                          variant="ghost"
                                                          size="sm"
                                                          onClick={() =>
                                                            removeQuestionFromLesson(
                                                              module.id,
                                                              lesson.id,
                                                              question.id
                                                            )
                                                          }
                                                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                          <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                      </div>
                                                    </div>

                                                    <Input
                                                      value={question.text}
                                                      onChange={(e) =>
                                                        updateQuestionInLesson(
                                                          module.id,
                                                          lesson.id,
                                                          question.id,
                                                          {
                                                            text: e.target
                                                              .value,
                                                          }
                                                        )
                                                      }
                                                      placeholder="Enter your question..."
                                                      className="mb-3"
                                                    />

                                                    {question.type ===
                                                      "mcq" && (
                                                      <div className="space-y-2">
                                                        {question.options.map(
                                                          (
                                                            option,
                                                            optIndex
                                                          ) => (
                                                            <div
                                                              key={optIndex}
                                                              className="flex items-center gap-2"
                                                            >
                                                              <button
                                                                type="button"
                                                                onClick={() =>
                                                                  updateQuestionInLesson(
                                                                    module.id,
                                                                    lesson.id,
                                                                    question.id,
                                                                    {
                                                                      correctAnswer:
                                                                        optIndex,
                                                                    }
                                                                  )
                                                                }
                                                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                                                  question.correctAnswer ===
                                                                  optIndex
                                                                    ? "border-emerald-500 bg-emerald-500 text-white"
                                                                    : "border-gray-300 hover:border-emerald-400"
                                                                }`}
                                                              >
                                                                {question.correctAnswer ===
                                                                  optIndex && (
                                                                  <CheckCircle className="h-3 w-3" />
                                                                )}
                                                              </button>
                                                              <Input
                                                                value={option}
                                                                onChange={(
                                                                  e
                                                                ) => {
                                                                  const newOptions =
                                                                    [
                                                                      ...question.options,
                                                                    ];
                                                                  newOptions[
                                                                    optIndex
                                                                  ] =
                                                                    e.target.value;
                                                                  updateQuestionInLesson(
                                                                    module.id,
                                                                    lesson.id,
                                                                    question.id,
                                                                    {
                                                                      options:
                                                                        newOptions,
                                                                    }
                                                                  );
                                                                }}
                                                                placeholder={`Option ${optIndex + 1}`}
                                                                className="flex-1"
                                                              />
                                                              {question.options
                                                                .length > 2 && (
                                                                <Button
                                                                  type="button"
                                                                  variant="ghost"
                                                                  size="sm"
                                                                  onClick={() => {
                                                                    const newOptions =
                                                                      question.options.filter(
                                                                        (
                                                                          _,
                                                                          i
                                                                        ) =>
                                                                          i !==
                                                                          optIndex
                                                                      );
                                                                    const newCorrect =
                                                                      typeof question.correctAnswer ===
                                                                      "number"
                                                                        ? question.correctAnswer >=
                                                                          optIndex
                                                                          ? Math.max(
                                                                              0,
                                                                              question.correctAnswer -
                                                                                1
                                                                            )
                                                                          : question.correctAnswer
                                                                        : question.correctAnswer;
                                                                    updateQuestionInLesson(
                                                                      module.id,
                                                                      lesson.id,
                                                                      question.id,
                                                                      {
                                                                        options:
                                                                          newOptions,
                                                                        correctAnswer:
                                                                          newCorrect,
                                                                      }
                                                                    );
                                                                  }}
                                                                  className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                                                                >
                                                                  <X className="h-3 w-3" />
                                                                </Button>
                                                              )}
                                                            </div>
                                                          )
                                                        )}
                                                        {question.options
                                                          .length < 6 && (
                                                          <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() =>
                                                              updateQuestionInLesson(
                                                                module.id,
                                                                lesson.id,
                                                                question.id,
                                                                {
                                                                  options: [
                                                                    ...question.options,
                                                                    "",
                                                                  ],
                                                                }
                                                              )
                                                            }
                                                            className="text-xs text-emerald-600 hover:text-emerald-700"
                                                          >
                                                            <Plus className="h-3 w-3 mr-1" />
                                                            Add Option
                                                          </Button>
                                                        )}
                                                      </div>
                                                    )}

                                                    {question.type ===
                                                      "true_false" && (
                                                      <div className="flex gap-4">
                                                        {["True", "False"].map(
                                                          (opt, optIndex) => (
                                                            <button
                                                              key={opt}
                                                              type="button"
                                                              onClick={() =>
                                                                updateQuestionInLesson(
                                                                  module.id,
                                                                  lesson.id,
                                                                  question.id,
                                                                  {
                                                                    correctAnswer:
                                                                      optIndex,
                                                                  }
                                                                )
                                                              }
                                                              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                                                                question.correctAnswer ===
                                                                optIndex
                                                                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700"
                                                                  : "border-gray-200 dark:border-gray-600 hover:border-emerald-300"
                                                              }`}
                                                            >
                                                              <div
                                                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                                                  question.correctAnswer ===
                                                                  optIndex
                                                                    ? "border-emerald-500 bg-emerald-500"
                                                                    : "border-gray-300"
                                                                }`}
                                                              >
                                                                {question.correctAnswer ===
                                                                  optIndex && (
                                                                  <CheckCircle className="h-2.5 w-2.5 text-white" />
                                                                )}
                                                              </div>
                                                              {opt}
                                                            </button>
                                                          )
                                                        )}
                                                      </div>
                                                    )}

                                                    {question.type ===
                                                      "short" && (
                                                      <div>
                                                        <Label className="text-xs text-gray-500">
                                                          Expected Answer
                                                        </Label>
                                                        <Input
                                                          value={
                                                            typeof question.correctAnswer ===
                                                            "string"
                                                              ? question.correctAnswer
                                                              : ""
                                                          }
                                                          onChange={(e) =>
                                                            updateQuestionInLesson(
                                                              module.id,
                                                              lesson.id,
                                                              question.id,
                                                              {
                                                                correctAnswer:
                                                                  e.target
                                                                    .value,
                                                              }
                                                            )
                                                          }
                                                          placeholder="Enter expected answer..."
                                                          className="mt-1"
                                                        />
                                                      </div>
                                                    )}

                                                    <div className="mt-3 flex items-center gap-2">
                                                      <Label className="text-xs text-gray-500">
                                                        Points:
                                                      </Label>
                                                      <Input
                                                        type="number"
                                                        min="1"
                                                        value={question.points}
                                                        onChange={(e) =>
                                                          updateQuestionInLesson(
                                                            module.id,
                                                            lesson.id,
                                                            question.id,
                                                            {
                                                              points:
                                                                parseInt(
                                                                  e.target.value
                                                                ) || 1,
                                                            }
                                                          )
                                                        }
                                                        className="w-20 h-7 text-sm"
                                                      />
                                                    </div>
                                                  </div>
                                                )
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => addLesson(module.id)}
                            className="text-emerald-600 hover:text-emerald-700"
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Lesson
                          </Button>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeModule(module.id)}
                        disabled={modules.length === 1}
                        className="text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                variant="outline"
                onClick={addModule}
                className="w-full border-dashed"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Module
              </Button>
            </div>
          )}

          {activeTab === "pricing" && (
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="price">Price (TND) *</Label>
                    <div className="mt-2 relative">
                      <Input
                        id="price"
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        className="pl-12"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        TND
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Enter 0 for free courses
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="originalPrice">Original Price (TND)</Label>
                    <div className="mt-2 relative">
                      <Input
                        id="originalPrice"
                        type="number"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(e.target.value)}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        className="pl-12"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        TND
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Optional: Show as crossed-out price
                    </p>
                  </div>
                </div>

                {price &&
                  originalPrice &&
                  parseFloat(originalPrice) > parseFloat(price) && (
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                        <Badge className="bg-emerald-600">
                          {Math.round(
                            (1 -
                              parseFloat(price) / parseFloat(originalPrice)) *
                              100
                          )}
                          % OFF
                        </Badge>
                        <span className="text-sm">
                          Students will see a{" "}
                          {Math.round(
                            (1 -
                              parseFloat(price) / parseFloat(originalPrice)) *
                              100
                          )}
                          % discount
                        </span>
                      </div>
                    </div>
                  )}

                <div className="border-t pt-6">
                  <h3 className="font-medium mb-4">Pricing Tips</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">•</span>
                      Consider your target audience and their budget
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">•</span>
                      Research similar courses in your category
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">•</span>
                      Free courses can help build your reputation
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">•</span>
                      You can change pricing at any time
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </motion.div>
    </TeacherLayout>
  );
}
