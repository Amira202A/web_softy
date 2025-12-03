import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ClipboardList,
  User,
  BookOpen,
  CreditCard,
  Shield,
  Settings,
  Search,
  LogIn,
  LogOut,
  UserPlus,
  Trash2,
  Edit,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useState } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuditLogs } from "@/hooks/useAudit";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { formatFirestoreDate } from "@/utils/date";
import { getInitials } from "@/utils/formatters";
import type { AuditLogEntry } from "@/types";

export const Route = createLazyFileRoute("/admin/audit-log")({
  component: AdminAuditLogPage,
});

const getActionIcon = (action: string) => {
  const lowerAction = action.toLowerCase();
  if (lowerAction.includes("login")) return LogIn;
  if (lowerAction.includes("logout")) return LogOut;
  if (lowerAction.includes("create") || lowerAction.includes("register"))
    return UserPlus;
  if (lowerAction.includes("delete") || lowerAction.includes("remove"))
    return Trash2;
  if (lowerAction.includes("update") || lowerAction.includes("edit"))
    return Edit;
  if (lowerAction.includes("approve") || lowerAction.includes("success"))
    return CheckCircle;
  if (lowerAction.includes("reject") || lowerAction.includes("fail"))
    return XCircle;
  if (lowerAction.includes("payment") || lowerAction.includes("purchase"))
    return CreditCard;
  return ClipboardList;
};

const getActionColor = (action: string) => {
  const lowerAction = action.toLowerCase();
  if (lowerAction.includes("delete") || lowerAction.includes("reject"))
    return "text-red-600 bg-red-100 dark:bg-red-900/30";
  if (lowerAction.includes("create") || lowerAction.includes("approve"))
    return "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30";
  if (lowerAction.includes("update") || lowerAction.includes("edit"))
    return "text-blue-600 bg-blue-100 dark:bg-blue-900/30";
  if (lowerAction.includes("login") || lowerAction.includes("logout"))
    return "text-purple-600 bg-purple-100 dark:bg-purple-900/30";
  if (lowerAction.includes("payment"))
    return "text-amber-600 bg-amber-100 dark:bg-amber-900/30";
  return "text-gray-600 bg-gray-100 dark:bg-gray-900/30";
};

const getTargetIcon = (targetType: string) => {
  const lowerType = targetType.toLowerCase();
  if (lowerType.includes("user")) return User;
  if (lowerType.includes("course")) return BookOpen;
  if (lowerType.includes("payment")) return CreditCard;
  if (lowerType.includes("setting")) return Settings;
  if (lowerType.includes("promotion")) return AlertCircle;
  return Shield;
};

function AdminAuditLogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const {
    data: auditData,
    isLoading,
    refetch,
  } = useAuditLogs({ pageSize: 100 });
  const entries = auditData?.entries ?? [];

  // Filter entries
  const filteredEntries = entries.filter((entry: AuditLogEntry) => {
    const matchesSearch =
      searchQuery === "" ||
      entry.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.actorEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.targetName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.targetType?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType =
      !selectedType || entry.targetType?.toLowerCase() === selectedType;

    return matchesSearch && matchesType;
  });

  // Get unique target types for filter
  const targetTypes = [
    ...new Set(entries.map((e: AuditLogEntry) => e.targetType)),
  ];

  // Group entries by date
  const groupedEntries = filteredEntries.reduce(
    (groups: Record<string, AuditLogEntry[]>, entry: AuditLogEntry) => {
      const date = formatFirestoreDate(entry.timestamp, "Unknown");
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(entry);
      return groups;
    },
    {}
  );

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardList className="h-6 w-6" />
              Audit Log
            </h1>
            <p className="text-muted-foreground">
              Track all system activities and changes
            </p>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div variants={staggerItem}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-indigo-600">
                  {entries.length}
                </p>
                <p className="text-xs text-muted-foreground">Total Entries</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-emerald-600">
                  {
                    entries.filter((e: AuditLogEntry) =>
                      e.action.toLowerCase().includes("create")
                    ).length
                  }
                </p>
                <p className="text-xs text-muted-foreground">Creates</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {
                    entries.filter((e: AuditLogEntry) =>
                      e.action.toLowerCase().includes("update")
                    ).length
                  }
                </p>
                <p className="text-xs text-muted-foreground">Updates</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-red-600">
                  {
                    entries.filter((e: AuditLogEntry) =>
                      e.action.toLowerCase().includes("delete")
                    ).length
                  }
                </p>
                <p className="text-xs text-muted-foreground">Deletes</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          variants={staggerItem}
          className="flex flex-col md:flex-row gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by action, user, or target..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedType === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType(null)}
            >
              All
            </Button>
            {targetTypes.slice(0, 5).map((type) => (
              <Button
                key={type}
                variant={
                  selectedType === type?.toLowerCase() ? "default" : "outline"
                }
                size="sm"
                onClick={() =>
                  setSelectedType(
                    selectedType === type?.toLowerCase()
                      ? null
                      : (type?.toLowerCase() ?? null)
                  )
                }
              >
                {type}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Audit Log Entries */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-6">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredEntries.length === 0 ? (
                <div className="text-center py-12">
                  <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    No audit entries found
                  </h3>
                  <p className="text-muted-foreground">
                    {searchQuery || selectedType
                      ? "Try adjusting your filters"
                      : "No activity has been logged yet"}
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {Object.entries(groupedEntries).map(([date, dateEntries]) => (
                    <div key={date}>
                      <h3 className="text-sm font-medium text-muted-foreground mb-4">
                        {date}
                      </h3>
                      <div className="space-y-4">
                        {dateEntries.map((entry: AuditLogEntry) => {
                          const ActionIcon = getActionIcon(entry.action);
                          const TargetIcon = getTargetIcon(entry.targetType);
                          const actionColor = getActionColor(entry.action);

                          return (
                            <div
                              key={entry.id}
                              className="flex gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                            >
                              {/* Actor Avatar */}
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-sm">
                                  {getInitials(entry.actorEmail || "?")}
                                </AvatarFallback>
                              </Avatar>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm">
                                    {entry.actorEmail || entry.actorId}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className="text-xs capitalize"
                                  >
                                    {entry.actorRole}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <div className={`p-1 rounded ${actionColor}`}>
                                    <ActionIcon className="h-3 w-3" />
                                  </div>
                                  <span className="font-medium">
                                    {entry.action}
                                  </span>
                                  {entry.targetName && (
                                    <>
                                      <span className="text-muted-foreground">
                                        on
                                      </span>
                                      <span className="font-medium">
                                        {entry.targetName}
                                      </span>
                                    </>
                                  )}
                                </div>
                                {entry.targetId && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    ID: {entry.targetId}
                                  </p>
                                )}
                              </div>

                              {/* Meta Info */}
                              <div className="flex flex-col items-end gap-2 shrink-0">
                                <Badge variant="secondary" className="text-xs">
                                  <TargetIcon className="h-3 w-3 mr-1" />
                                  {entry.targetType}
                                </Badge>
                                {entry.ipAddress && (
                                  <span className="text-xs text-muted-foreground">
                                    {entry.ipAddress}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AdminLayout>
  );
}
