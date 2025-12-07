import { CheckCircle, FileText, BookOpen, Play, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useContentsByModule } from "@/hooks";
import type { Content } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

function formatDuration(seconds?: number): string {
  if (!seconds) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function ModuleContents({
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
