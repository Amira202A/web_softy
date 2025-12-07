import { TrendingUp, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/utils/currency";

export function TopCoursesCard({ courses }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Top Courses by Enrollment
        </CardTitle>
      </CardHeader>
      <CardContent>
        {courses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No published courses yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((course, index) => (
              <div
                key={course.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-semibold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{course.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(course.price)} •{" "}
                    {course.rating > 0
                      ? `${course.rating.toFixed(1)} ★`
                      : "No ratings"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{course.enrollments}</p>
                  <p className="text-xs text-muted-foreground">enrollments</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

TopCoursesCard.prototype = {
  courses: Array.isArray({
    id: String,
    name: String, 
    enrollments: Number,
    rating: Number,
    price: Number,
  }),
};