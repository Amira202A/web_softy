import {
  useState,
  useEffect,
  useCallback,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User as FirebaseUser } from "firebase/auth";
import {
  onAuthChange,
  signIn,
  signUp,
  signOut,
  signInWithGoogle,
  resetPassword,
  getUserDocument,
  updateUserProfile,
} from "@/lib/authService";
import type { User, UserRole } from "@/types";
import { queryKeys } from "@/query/queryClient";

// ============================================
// Auth Context
// ============================================

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: Error | null;
  login: (email: string, password: string) => Promise<User>;
  register: (
    email: string,
    password: string,
    displayName: string,
    role?: UserRole
  ) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ============================================
// Auth Provider
// ============================================

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const queryClient = useQueryClient();

  // Listen to Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setFirebaseUser(user);
      setIsInitialized(true);

      if (!user) {
        // Clear user data from cache when logged out
        queryClient.removeQueries({ queryKey: queryKeys.auth.user });
      }
    });

    return unsubscribe;
  }, [queryClient]);

  // Fetch user document from Firestore
  const {
    data: user,
    isLoading: isUserLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.auth.user,
    queryFn: async () => {
      if (!firebaseUser) return null;
      const userDoc = await getUserDocument(firebaseUser.uid);
      return userDoc;
    },
    enabled: isInitialized && !!firebaseUser,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      return signIn(email, password);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.user, user);
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: async ({
      email,
      password,
      displayName,
      role = "student",
    }: {
      email: string;
      password: string;
      displayName: string;
      role?: UserRole;
    }) => {
      return signUp(email, password, displayName, role);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.user, user);
    },
  });

  // Google login mutation
  const googleLoginMutation = useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.user, user);
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
    },
  });

  // Password reset mutation
  const passwordResetMutation = useMutation({
    mutationFn: resetPassword,
  });

  // Profile update mutation
  const profileUpdateMutation = useMutation({
    mutationFn: async (updates: Partial<User>) => {
      if (!user) throw new Error("Not authenticated");
      await updateUserProfile(user.id, updates);
      return updates;
    },
    onSuccess: (updates) => {
      queryClient.setQueryData(queryKeys.auth.user, (old: User | null) =>
        old ? { ...old, ...updates } : null
      );
    },
  });

  // Callbacks
  const login = useCallback(
    async (email: string, password: string) => {
      return loginMutation.mutateAsync({ email, password });
    },
    [loginMutation]
  );

  const register = useCallback(
    async (
      email: string,
      password: string,
      displayName: string,
      role: UserRole = "student"
    ) => {
      return registerMutation.mutateAsync({
        email,
        password,
        displayName,
        role,
      });
    },
    [registerMutation]
  );

  const loginWithGoogle = useCallback(async () => {
    return googleLoginMutation.mutateAsync();
  }, [googleLoginMutation]);

  const logout = useCallback(async () => {
    return logoutMutation.mutateAsync();
  }, [logoutMutation]);

  const requestPasswordReset = useCallback(
    async (email: string) => {
      return passwordResetMutation.mutateAsync(email);
    },
    [passwordResetMutation]
  );

  const updateProfileHandler = useCallback(
    async (updates: Partial<User>) => {
      await profileUpdateMutation.mutateAsync(updates);
    },
    [profileUpdateMutation]
  );

  const refetchUser = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const isLoading = !isInitialized || (!!firebaseUser && isUserLoading);

  const value: AuthContextType = {
    user: user ?? null,
    firebaseUser,
    isLoading,
    isAuthenticated: !!user,
    error: error as Error | null,
    login,
    register,
    loginWithGoogle,
    logout,
    requestPasswordReset,
    updateProfile: updateProfileHandler,
    refetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ============================================
// Hook
// ============================================

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

// ============================================
// Additional Hooks
// ============================================

export function useCurrentUser(): User | null {
  const { user } = useAuth();
  return user;
}

export function useIsAuthenticated(): boolean {
  const { isAuthenticated } = useAuth();
  return isAuthenticated;
}

export function useUserRole(): UserRole | null {
  const { user } = useAuth();
  return user?.role ?? null;
}
