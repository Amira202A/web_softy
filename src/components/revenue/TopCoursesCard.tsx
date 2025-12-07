import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, DollarSign } from "lucide-react";
import { formatPrice } from "@/utils/currency";

interface CourseRevenue {
  id: string;
  title: string;
  teacher: string;
  revenue: number;
  enrollments: number;
}

interface TopCoursesCardProps {
  courses: CourseRevenue[];
}

export function TopCoursesCard({ courses }: TopCoursesCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Top Earning Courses
        </CardTitle>
      </CardHeader>
      <CardContent>
        {courses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No revenue data yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((course, index) => (
              <div
                key={course.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-semibold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{course.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {course.teacher} • {course.enrollments} enrollments
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-emerald-600">
                    {formatPrice(course.revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
