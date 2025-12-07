import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock } from "lucide-react";
import type { CourseStatus } from "@/types";

interface CourseStatusBadgeProps {
  status: CourseStatus;
}

export function CourseStatusBadge({ status }: CourseStatusBadgeProps) {
  switch (status) {
    case "published":
      return (
        <Badge className="bg-green-100 text-green-700">
          <CheckCircle className="h-3 w-3 mr-1" />
          Published
        </Badge>
      );
    case "draft":
      return (
        <Badge className="bg-gray-100 text-gray-700">
          <Clock className="h-3 w-3 mr-1" />
          Draft
        </Badge>
      );
    case "pending":
      return (
        <Badge className="bg-amber-100 text-amber-700">
          <Clock className="h-3 w-3 mr-1" />
          Pending Review
        </Badge>
      );
    default:
      return <Badge className="bg-gray-100 text-gray-700">{status}</Badge>;
  }
}
