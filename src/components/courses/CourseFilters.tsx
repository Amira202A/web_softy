import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { CourseStatus } from "@/types";

interface CourseFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: CourseStatus | "all";
  onStatusChange: (value: CourseStatus | "all") => void;
}

export function CourseFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
}: CourseFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search courses or teachers..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as CourseStatus | "all")}
        aria-label="Filter by status"
        className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-rose-500"
      >
        <option value="all">All Status</option>
        <option value="published">Published</option>
        <option value="pending">Pending Review</option>
        <option value="draft">Draft</option>
      </select>
    </div>
  );
}
