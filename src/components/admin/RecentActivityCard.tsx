import { Link } from "@tanstack/react-router";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { AuditLogEntry } from "@/types";

interface RecentActivityCardProps {
  activities: AuditLogEntry[];
  isLoading: boolean;
  formatDate: (date: unknown, fallback: string) => string;
}

export function RecentActivityCard({
  activities,
  isLoading,
  formatDate,
}: RecentActivityCardProps) {
  const getActivityIcon = (action: string) => {
    if (action.includes("create") || action.includes("register")) {
      return <CheckCircle className="h-4 w-4 text-emerald-500" />;
    }
    if (action.includes("delete") || action.includes("fail")) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
    if (action.includes("update") || action.includes("flag")) {
      return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    }
    return <CheckCircle className="h-4 w-4 text-blue-500" />;
  };

  const getActivityBadgeVariant = (
    action: string
  ): "default" | "destructive" | "outline" | "secondary" => {
    if (action.includes("delete") || action.includes("fail")) {
      return "destructive";
    }
    if (action.includes("flag") || action.includes("warning")) {
      return "secondary";
    }
    return "default";
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Recent Activity</CardTitle>
          <Link to="/admin/audit-log">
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
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-1 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <div className="mt-0.5">{getActivityIcon(log.action)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">
                    {log.action}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {log.actorEmail || log.actorId} •{" "}
                    {formatDate(log.timestamp, "Just now")}
                  </p>
                </div>
                <Badge
                  variant={getActivityBadgeVariant(log.action)}
                  className="text-xs shrink-0"
                >
                  {log.targetType}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
