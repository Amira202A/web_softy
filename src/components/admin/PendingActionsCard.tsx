import { Link } from "@tanstack/react-router";
import { Shield, BookOpen, CheckCircle, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface Course {
  id: string;
  title: string;
  teacherName?: string;
  status: string;
}

interface PendingActionsCardProps {
  courses: Course[];
  pendingCount: number;
  isLoading: boolean;
}

export function PendingActionsCard({
  courses,
  pendingCount,
  isLoading,
}: PendingActionsCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-amber-500" />
            Pending Actions
          </CardTitle>
          <Badge variant="secondary">{pendingCount}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : pendingCount === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle className="h-10 w-10 mx-auto mb-2 text-emerald-500" />
            <p>All caught up!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {courses.slice(0, 5).map((course) => (
              <div
                key={course.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/30">
                  <BookOpen className="h-4 w-4 text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm line-clamp-1">
                    {course.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    by {course.teacherName || "Unknown"}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs shrink-0">
                  Draft
                </Badge>
              </div>
            ))}
            <Link to="/admin/courses">
              <Button variant="ghost" size="sm" className="w-full mt-2">
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
