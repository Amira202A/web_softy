import { BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function CourseOverviewCard({
  totalCourses,
  publishedCourses,
}) {
  const publishedRate =
    totalCourses > 0 ? Math.round((publishedCourses / totalCourses) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Course Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <p className="text-3xl font-bold">{totalCourses}</p>
            <p className="text-sm text-muted-foreground">Total Courses</p>
          </div>
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <p className="text-3xl font-bold">{publishedCourses}</p>
            <p className="text-sm text-muted-foreground">Published</p>
          </div>
        </div>
        <div className="pt-2">
          <div className="flex justify-between text-sm mb-2">
            <span>Published Rate</span>
            <span className="font-medium">{publishedRate}%</span>
          </div>
          <Progress value={publishedRate} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}


CourseOverviewCard.prototype = {
  totalCourses: Number,
  publishedCourses: Number,
};