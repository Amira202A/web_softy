import { createLazyFileRoute, useParams, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle,
  Circle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  FileText,
  X,
  Menu,
  Home,
  BookOpen,
  HelpCircle,
  Settings,
  AlertCircle,
} from "lucide-react";
import { useState, useRef, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useCourse,
  useModulesByCourse,
  useContentsByModule,
  useProgress,
} from "@/hooks";
import type { Module, Content } from "@/types";

export const Route = createLazyFileRoute("/student/courses/$courseId")({
  component: CoursePlayerPage,
});

// Helper to format duration in seconds to mm:ss
function formatDuration(seconds?: number): string {
  if (!seconds) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// Component to fetch and display module contents
function ModuleContents({
  moduleId,
  completedContentIds,
  currentContentId,
  onSelectContent,
}: {
  moduleId: string;
  completedContentIds: string[];
  currentContentId: string | null;
  onSelectContent: (contentId: string) => void;
}) {
  const { data: contents, isLoading } = useContentsByModule(moduleId);

  if (isLoading) {
    return (
      <div className="px-4 py-2 space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (!contents || contents.length === 0) {
    return (
      <div className="px-4 py-3 text-sm text-muted-foreground">
        No content available
      </div>
    );
  }

  return (
    <>
      {contents.map((content: Content) => {
        const isCompleted = completedContentIds.includes(content.id);
        const isCurrent = content.id === currentContentId;

        return (
          <button
            key={content.id}
            onClick={() => onSelectContent(content.id)}
            className={cn(
              "w-full px-4 py-3 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left",
              isCurrent &&
                "bg-indigo-50 dark:bg-indigo-950/30 border-l-2 border-indigo-500"
            )}
          >
            {isCompleted ? (
              <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
            ) : isCurrent ? (
              <Play className="h-4 w-4 text-indigo-500 shrink-0" />
            ) : (
              <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "text-sm line-clamp-1",
                  isCurrent &&
                    "font-medium text-indigo-600 dark:text-indigo-400"
                )}
              >
                {content.title}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                {content.type === "video" && <Play className="h-3 w-3" />}
                {content.type === "pdf" && <FileText className="h-3 w-3" />}
                {content.type === "exercise" && (
                  <BookOpen className="h-3 w-3" />
                )}
                <span>{formatDuration(content.durationSeconds)}</span>
              </div>
            </div>
          </button>
        );
      })}
    </>
  );
}

function CoursePlayerPage() {
  const { courseId } = useParams({
  // DEBUG: CoursePlayerPage mounted - student route
  console.log("CoursePlayerPage mounted - student route, courseId:", courseId);
    from: "/student/courses/$courseId",
  });

  // Fetch course, modules, and progress
  const {
    data: course,
    isLoading: courseLoading,
    error: courseError,
  } = useCourse(courseId);
  const { data: modulesData, isLoading: modulesLoading } =
    useModulesByCourse(courseId);
  const progressHook = useProgress({ courseId });

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(35);
  const [showResources, setShowResources] = useState(false);
  const [selectedContentId, setSelectedContentId] = useState<string | null>(
    null
  );
  const videoRef = useRef<HTMLDivElement>(null);

  const modules = modulesData ?? [];
  const completedContentIds = progressHook.completedContentIds ?? [];
  const currentContentIdFromProgress =
    progressHook.progress?.currentContentId ?? selectedContentId;

  // Find current content title for display
  const currentContentTitle = useMemo(() => {
    // Find the first incomplete content or the current one from progress
    for (const mod of modules) {
      for (const contentId of mod.contentIds ?? []) {
        if (
          contentId === currentContentIdFromProgress ||
          !completedContentIds.includes(contentId)
        ) {
          return `Module: ${mod.title}`;
        }
      }
    }
    return course?.title ?? "Select a lesson";
  }, [
    modules,
    currentContentIdFromProgress,
    completedContentIds,
    course?.title,
  ]);

  // Build lessons list from modules with content
  // We'll need to fetch content for each module
  const modulesWithContent = useMemo(() => {
    return modules.map((mod: Module) => ({
      id: mod.id,
      title: mod.title,
      order: mod.order,
      quizId: mod.quizId,
      contentIds: mod.contentIds ?? [],
    }));
  }, [modules]);

  // Expand first module with incomplete content by default
  useMemo(() => {
    if (modulesWithContent.length > 0 && expandedModules.length === 0) {
      const firstModuleId = modulesWithContent[0]?.id;
      if (firstModuleId) {
        setExpandedModules([firstModuleId]);
      }
    }
  }, [modulesWithContent, expandedModules.length]);

  const toggleModule = useCallback((moduleId: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  }, []);

  // Calculate progress
  const totalContents = useMemo(() => {
    return modulesWithContent.reduce(
      (sum: number, m) => sum + (m.contentIds?.length ?? 0),
      0
    );
  }, [modulesWithContent]);

  const completedCount = completedContentIds.length;
  const progressPercent =
    totalContents > 0 ? Math.round((completedCount / totalContents) * 100) : 0;

  // Loading state
  if (courseLoading || modulesLoading) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <header className="h-14 border-b bg-card flex items-center px-4 shrink-0">
          <Skeleton className="h-6 w-48" />
        </header>
        <div className="flex-1 flex">
          <div className="flex-1 p-6">
            <Skeleton className="aspect-video w-full mb-6" />
            <Skeleton className="h-8 w-64 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="w-80 border-l p-4 space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (courseError || !course) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <AlertCircle className="h-16 w-16 text-destructive" />
        <h1 className="text-xl font-semibold">Course Not Found</h1>
        <p className="text-muted-foreground">
          The course you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/student/courses">
          <Button>
            <Home className="h-4 w-4 mr-2" />
            Back to My Courses
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Navigation */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link to="/student/courses">
            <Button variant="ghost" size="sm">
              <Home className="h-4 w-4 mr-2" />
              My Courses
            </Button>
          </Link>
          <Separator orientation="vertical" className="h-6" />
          <h1 className="font-medium text-sm md:text-base line-clamp-1">
            {course.title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            <span>
              {completedCount}/{totalContents} completed
            </span>
          </div>
          <Progress
            value={progressPercent}
            className="w-24 h-2 hidden sm:block"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Video Player */}
          <div
            ref={videoRef}
            className="relative aspect-video bg-black shrink-0"
          >
            <div className="absolute inset-0 flex items-center justify-center">
              {/* Placeholder for video */}
              <div className="text-white/50 flex flex-col items-center gap-4">
                <BookOpen className="h-16 w-16" />
                <p className="text-lg">{currentContentTitle}</p>
                <p className="text-sm">Video Player Placeholder</p>
              </div>
            </div>

            {/* Video Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent p-4">
              {/* Progress Bar */}
              <div className="mb-4">
                <div
                  className="h-1 bg-white/30 rounded-full cursor-pointer group"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const percent =
                      ((e.clientX - rect.left) / rect.width) * 100;
                    setVideoProgress(percent);
                  }}
                >
                  <div
                    className="h-full bg-indigo-500 rounded-full relative"
                    style={{ width: `${videoProgress}%` }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-white/70 mt-1">
                  <span>3:45</span>
                  <span>10:45</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <SkipBack className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20 h-12 w-12"
                    onClick={() => setIsPlaying(!isPlaying)}
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6" />
                    ) : (
                      <Play className="h-6 w-6" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <SkipForward className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                    onClick={() => setIsMuted(!isMuted)}
                  >
                    {isMuted ? (
                      <VolumeX className="h-5 w-5" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <Settings className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <Maximize className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Lesson Info */}
          <div className="flex-1 overflow-auto p-4 md:p-6">
            <div className="max-w-4xl">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-semibold mb-2">
                    {currentContentTitle}
                  </h2>
                  <p className="text-muted-foreground">{course.description}</p>
                </div>
                <Button
                  variant="outline"
                  className="shrink-0"
                  onClick={() => setShowResources(!showResources)}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Resources
                </Button>
              </div>

              {/* Resources Panel */}
              <AnimatePresence>
                {showResources && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-4"
                  >
                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                      <h3 className="font-medium mb-2">Course Resources</h3>
                      <p className="text-sm text-muted-foreground">
                        Resources for this course will appear here.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 mb-6">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark as Complete
                </Button>
                <Button variant="outline">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Discussion
                </Button>
                <Button variant="outline">
                  <HelpCircle className="h-4 w-4 mr-2" />
                  Q&A
                </Button>
              </div>

              {/* Notes Section */}
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Your Notes</h3>
                <textarea
                  className="w-full h-32 bg-transparent resize-none focus:outline-none text-sm"
                  placeholder="Take notes while watching..."
                />
              </div>
            </div>
          </div>
        </main>

        {/* Sidebar - Course Content */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-l bg-card overflow-hidden shrink-0"
            >
              <div className="h-full flex flex-col">
                <div className="p-4 border-b flex items-center justify-between">
                  <h2 className="font-semibold">Course Content</h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-auto">
                  {modules.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No modules available yet</p>
                    </div>
                  ) : (
                    modules.map((module: Module) => {
                      const moduleContentIds = module.contentIds ?? [];
                      const moduleCompletedCount = moduleContentIds.filter(
                        (id) => completedContentIds.includes(id)
                      ).length;

                      return (
                        <div key={module.id} className="border-b">
                          <button
                            onClick={() => toggleModule(module.id)}
                            className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors text-left"
                          >
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-sm line-clamp-1">
                                {module.title}
                              </h3>
                              <p className="text-xs text-muted-foreground mt-1">
                                {moduleCompletedCount}/{moduleContentIds.length}{" "}
                                completed
                              </p>
                            </div>
                            {expandedModules.includes(module.id) ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                          </button>
                          <AnimatePresence>
                            {expandedModules.includes(module.id) && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                className="overflow-hidden"
                              >
                                <ModuleContents
                                  moduleId={module.id}
                                  completedContentIds={completedContentIds}
                                  currentContentId={
                                    currentContentIdFromProgress
                                  }
                                  onSelectContent={setSelectedContentId}
                                />
                                {module.quizId && (
                                  <Link
                                    to="/student/quiz/$quizId"
                                    params={{ quizId: module.quizId }}
                                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left"
                                  >
                                    <HelpCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm line-clamp-1">
                                        Module Quiz
                                      </p>
                                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                        <span>Take quiz</span>
                                      </div>
                                    </div>
                                  </Link>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Next Lesson Button */}
                <div className="p-4 border-t bg-muted/30">
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                    <SkipForward className="h-4 w-4 mr-2" />
                    Next Lesson
                  </Button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default CoursePlayerPage;
