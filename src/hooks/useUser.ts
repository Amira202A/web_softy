import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUser,
  listUsers,
  getUsersByRole,
  updateUser,
  changeUserRole,
  blockUser,
  unblockUser,
  softDeleteUser,
  type UserFilters,
  type UserListOptions,
} from "@/features/users/userService";
import type { UpdateUserInput, UserRole } from "@/types";

// Query keys factory
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (options?: UserListOptions) => [...userKeys.lists(), options] as const,
  byRole: (role: UserRole) => [...userKeys.lists(), "role", role] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

/**
 * Hook to get a single user by ID
 */
export function useUser(userId: string | undefined) {
  return useQuery({
    queryKey: userKeys.detail(userId ?? ""),
    queryFn: () => getUser(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get all users with optional filters
 */
export function useUsers(options?: UserListOptions) {
  return useQuery({
    queryKey: userKeys.list(options),
    queryFn: () => listUsers(options),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to get users by role
 */
export function useUsersByRole(role: UserRole) {
  return useQuery({
    queryKey: userKeys.byRole(role),
    queryFn: () => getUsersByRole(role),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to update a user
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateUserInput }) =>
      updateUser(userId, data),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}

/**
 * Hook to update a user's role
 */
export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      changeUserRole(userId, role),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}

/**
 * Hook to block a user
 */
export function useBlockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => blockUser(userId),
    onSuccess: (_result, userId) => {
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(userId),
      });
      queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}

/**
 * Hook to unblock a user
 */
export function useUnblockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => unblockUser(userId),
    onSuccess: (_result, userId) => {
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(userId),
      });
      queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}

/**
 * Hook to soft delete a user
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => softDeleteUser(userId),
    onSuccess: (_result, userId) => {
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(userId),
      });
      queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}

// Re-export types for convenience
export type { UserFilters, UserListOptions };
