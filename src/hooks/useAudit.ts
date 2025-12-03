import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listAuditLogs,
  getActorRecentActions,
  logAction,
  type AuditLogFilters,
  type AuditLogListOptions,
} from "@/features/audit/auditService";
import type { UserRole } from "@/types";

// Query keys factory
export const auditKeys = {
  all: ["audit"] as const,
  lists: () => [...auditKeys.all, "list"] as const,
  list: (options?: AuditLogListOptions) =>
    [...auditKeys.lists(), options] as const,
  byActor: (actorId: string) => [...auditKeys.all, "actor", actorId] as const,
};

/**
 * Hook to get audit logs with optional filters
 */
export function useAuditLogs(options?: AuditLogListOptions) {
  return useQuery({
    queryKey: auditKeys.list(options),
    queryFn: () => listAuditLogs(options),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to get recent audit logs for a specific actor
 */
export function useActorAuditLogs(actorId: string | undefined, limit?: number) {
  return useQuery({
    queryKey: auditKeys.byActor(actorId ?? ""),
    queryFn: () => getActorRecentActions(actorId!, limit),
    enabled: !!actorId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to log an audit action
 */
export function useLogAuditAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      actor,
      action,
      target,
      meta,
    }: {
      actor: { id: string; email: string; role: UserRole };
      action: string;
      target: { type: string; id?: string; name?: string };
      meta?: Record<string, unknown>;
    }) => logAction(actor, action, target, meta),
    onSuccess: () => {
      // Invalidate all audit logs
      queryClient.invalidateQueries({
        queryKey: auditKeys.lists(),
      });
    },
  });
}

// Re-export types for convenience
export type { AuditLogFilters, AuditLogListOptions };
