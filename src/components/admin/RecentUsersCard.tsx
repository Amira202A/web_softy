import { Link } from "@tanstack/react-router";
import { Users, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface User {
  id: string;
  displayName?: string;
  email?: string;
  role: string;
}

interface RecentUsersCardProps {
  users: User[];
  isLoading: boolean;
}

export function RecentUsersCard({ users, isLoading }: RecentUsersCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Recent Users</CardTitle>
          <Link to="/admin/users">
            <Button variant="ghost" size="sm">
              View All
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1 flex-1">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-2" />
            <p>No users yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors"
              >
                <div className="h-10 w-10 rounded-full bg-linear-to-br from-rose-500 to-pink-500 flex items-center justify-center text-white font-medium">
                  {u.displayName?.[0]?.toUpperCase() ||
                    u.email?.[0]?.toUpperCase() ||
                    "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground line-clamp-1">
                    {u.displayName || "No name"}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {u.email}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="capitalize text-foreground border-rose-200 dark:border-rose-800"
                >
                  {u.role}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
