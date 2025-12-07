import { Link } from "@tanstack/react-router";
import { TrendingUp, Users, BookOpen, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function QuickActionsCard() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-rose-500" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/admin/users">
            <Button
              variant="outline"
              className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
            >
              <Users className="h-6 w-6" />
              <span>Manage Users</span>
            </Button>
          </Link>
          <Link to="/admin/courses">
            <Button
              variant="outline"
              className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
            >
              <BookOpen className="h-6 w-6" />
              <span>Manage Courses</span>
            </Button>
          </Link>
          <Link to="/admin/payments">
            <Button
              variant="outline"
              className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
            >
              <DollarSign className="h-6 w-6" />
              <span>View Payments</span>
            </Button>
          </Link>
          <Link to="/admin/analytics">
            <Button
              variant="outline"
              className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
            >
              <TrendingUp className="h-6 w-6" />
              <span>Analytics</span>
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
