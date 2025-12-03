import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Search,
  MoreVertical,
  Users,
  UserPlus,
  Shield,
  GraduationCap,
  BookOpen,
  Ban,
  CheckCircle,
  Mail,
  Eye,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { signUp } from "@/lib/authService";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import {
  useUsers,
  useBlockUser,
  useUnblockUser,
  useUpdateUserRole,
} from "@/hooks";
import { useToast } from "@/components/ui/toast";
import type { UserRole } from "@/types";

export const Route = createLazyFileRoute("/admin/users")({
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "blocked"
  >("all");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

  // Create user dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("student");
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // Delete user dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActionMenuOpen(null);
      }
    };
    if (actionMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [actionMenuOpen]);

  // Fetch users from Firebase
  const { data: usersData, isLoading, refetch } = useUsers();
  const blockUserMutation = useBlockUser();
  const unblockUserMutation = useUnblockUser();
  const updateRoleMutation = useUpdateUserRole();
  const { success, error } = useToast();

  const users = usersData?.users ?? [];

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        (user.displayName?.toLowerCase() ?? "").includes(
          searchQuery.toLowerCase()
        ) ||
        (user.email?.toLowerCase() ?? "").includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "blocked" ? user.blocked : !user.blocked);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  // Calculate stats
  const stats = useMemo(
    () => ({
      total: users.length,
      students: users.filter((u) => u.role === "student").length,
      teachers: users.filter((u) => u.role === "teacher").length,
      admins: users.filter((u) => u.role === "admin").length,
    }),
    [users]
  );

  const handleBlockUser = async (userId: string) => {
    try {
      await blockUserMutation.mutateAsync(userId);
      success("User blocked successfully");
      setActionMenuOpen(null);
    } catch {
      error("Failed to block user");
    }
  };

  const handleUnblockUser = async (userId: string) => {
    try {
      await unblockUserMutation.mutateAsync(userId);
      success("User unblocked successfully");
      setActionMenuOpen(null);
    } catch {
      error("Failed to unblock user");
    }
  };

  const handleCreateUser = async () => {
    if (!newUserEmail || !newUserName || !newUserPassword) {
      error("Please fill in all fields");
      return;
    }
    if (newUserPassword.length < 6) {
      error("Password must be at least 6 characters");
      return;
    }
    setIsCreatingUser(true);
    try {
      await signUp(newUserEmail, newUserPassword, newUserName, newUserRole);
      success(`User ${newUserName} created successfully`);
      setCreateDialogOpen(false);
      resetCreateForm();
      refetch();
    } catch (err) {
      error(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setIsCreatingUser(false);
    }
  };

  const resetCreateForm = () => {
    setNewUserEmail("");
    setNewUserName("");
    setNewUserPassword("");
    setNewUserRole("student");
  };

  const handleViewProfile = (userId: string) => {
    navigate({ to: "/admin/users", search: { userId } });
    setActionMenuOpen(null);
  };

  const handleSendEmail = (userEmail: string) => {
    window.location.href = `mailto:${userEmail}`;
    setActionMenuOpen(null);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await blockUserMutation.mutateAsync(userToDelete.id);
      success(`User ${userToDelete.name} has been blocked`);
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch {
      error("Failed to block user");
    }
  };

  const handleChangeRole = async (userId: string, newRole: UserRole) => {
    try {
      await updateRoleMutation.mutateAsync({ userId, role: newRole });
      success(`User role updated to ${newRole}`);
      setActionMenuOpen(null);
    } catch {
      error("Failed to update user role");
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "student":
        return GraduationCap;
      case "teacher":
        return BookOpen;
      case "admin":
        return Shield;
    }
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case "student":
        return "bg-blue-100 text-blue-700";
      case "teacher":
        return "bg-emerald-100 text-emerald-700";
      case "admin":
        return "bg-rose-100 text-rose-700";
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              User Management
            </h1>
            <p className="text-gray-600">
              Manage platform users and their permissions
            </p>
          </div>
          <Button
            className="bg-rose-600 hover:bg-rose-700 text-white"
            onClick={() => setCreateDialogOpen(true)}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Users className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.total}
                  </p>
                  <p className="text-sm text-gray-500">Total Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <GraduationCap className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.students}
                  </p>
                  <p className="text-sm text-gray-500">Students</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <BookOpen className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.teachers}
                  </p>
                  <p className="text-sm text-gray-500">Teachers</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-100 rounded-lg">
                  <Shield className="h-5 w-5 text-rose-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.admins}
                  </p>
                  <p className="text-sm text-gray-500">Admins</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div variants={staggerItem} className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | "all")}
            className="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="admin">Admins</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "blocked")
            }
            className="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </motion.div>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 p-4 bg-rose-50 rounded-lg"
          >
            <span className="text-sm font-medium text-rose-700">
              {selectedUsers.length} user(s) selected
            </span>
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4 mr-1" />
              Email
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-amber-600 border-amber-300 hover:bg-amber-50"
            >
              <Ban className="h-4 w-4 mr-1" />
              Suspend
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedUsers([])}
            >
              Clear selection
            </Button>
          </motion.div>
        )}

        {/* Users Table */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8">
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-16" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-8 text-center">
                  <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No users found
                  </h3>
                  <p className="text-gray-500">
                    {searchQuery ||
                    roleFilter !== "all" ||
                    statusFilter !== "all"
                      ? "Try adjusting your filters"
                      : "No users have registered yet"}
                  </p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-4 text-left">
                        <input
                          type="checkbox"
                          checked={
                            selectedUsers.length === filteredUsers.length &&
                            filteredUsers.length > 0
                          }
                          onChange={() => {
                            if (selectedUsers.length === filteredUsers.length) {
                              setSelectedUsers([]);
                            } else {
                              setSelectedUsers(filteredUsers.map((u) => u.id));
                            }
                          }}
                          className="rounded border-gray-300"
                        />
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        User
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Role
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Status
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Joined
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Last Active
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => {
                      const RoleIcon = getRoleIcon(user.role);
                      return (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="p-4">
                            <input
                              type="checkbox"
                              checked={selectedUsers.includes(user.id)}
                              onChange={() => toggleUserSelection(user.id)}
                              className="rounded border-gray-300"
                            />
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarImage src={user.avatarUrl ?? ""} />
                                <AvatarFallback
                                  className={getRoleBadgeColor(user.role)}
                                >
                                  {(user.displayName ?? user.email ?? "?")
                                    .charAt(0)
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-gray-900">
                                  {user.displayName ?? "No name"}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge className={getRoleBadgeColor(user.role)}>
                              <RoleIcon className="h-3 w-3 mr-1" />
                              {user.role.charAt(0).toUpperCase() +
                                user.role.slice(1)}
                            </Badge>
                          </td>
                          <td className="p-4">
                            {!user.blocked ? (
                              <Badge className="bg-green-100 text-green-700">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Active
                              </Badge>
                            ) : (
                              <Badge className="bg-red-100 text-red-700">
                                <Ban className="h-3 w-3 mr-1" />
                                Blocked
                              </Badge>
                            )}
                          </td>
                          <td className="p-4 text-sm text-gray-500">
                            {user.createdAt &&
                            typeof user.createdAt === "object" &&
                            "toDate" in user.createdAt
                              ? (user.createdAt as { toDate: () => Date })
                                  .toDate()
                                  .toLocaleDateString()
                              : user.createdAt instanceof Date
                                ? user.createdAt.toLocaleDateString()
                                : "-"}
                          </td>
                          <td className="p-4 text-sm text-gray-500">
                            {user.updatedAt &&
                            typeof user.updatedAt === "object" &&
                            "toDate" in user.updatedAt
                              ? (user.updatedAt as { toDate: () => Date })
                                  .toDate()
                                  .toLocaleDateString()
                              : user.updatedAt instanceof Date
                                ? user.updatedAt.toLocaleDateString()
                                : "-"}
                          </td>
                          <td className="p-4">
                            <div
                              className="relative"
                              ref={actionMenuOpen === user.id ? menuRef : null}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Actions for ${user.displayName || user.email}`}
                                aria-expanded={actionMenuOpen === user.id}
                                aria-haspopup="menu"
                                className="hover:bg-rose-50 hover:text-rose-600"
                                onClick={() =>
                                  setActionMenuOpen(
                                    actionMenuOpen === user.id ? null : user.id
                                  )
                                }
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                              {actionMenuOpen === user.id && (
                                <div
                                  role="menu"
                                  aria-label="User actions"
                                  className="absolute right-0 top-full mt-1 w-52 bg-popover text-popover-foreground rounded-xl shadow-xl border border-border z-50 py-1.5 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2"
                                >
                                  <button
                                    role="menuitem"
                                    onClick={() => handleViewProfile(user.id)}
                                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-accent flex items-center gap-3 text-popover-foreground transition-colors"
                                  >
                                    <Eye className="h-4 w-4 text-rose-500" />
                                    View Profile
                                  </button>
                                  <button
                                    role="menuitem"
                                    onClick={() =>
                                      handleSendEmail(user.email ?? "")
                                    }
                                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-accent flex items-center gap-3 text-popover-foreground transition-colors"
                                  >
                                    <Mail className="h-4 w-4 text-blue-500" />
                                    Send Email
                                  </button>
                                  <div className="border-t border-border my-1.5 mx-2" />
                                  <p className="px-4 py-1.5 text-xs text-muted-foreground font-medium">
                                    Change Role
                                  </p>
                                  {user.role !== "student" && (
                                    <button
                                      role="menuitem"
                                      onClick={() =>
                                        handleChangeRole(user.id, "student")
                                      }
                                      disabled={updateRoleMutation.isPending}
                                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center gap-3 text-blue-600 dark:text-blue-400 transition-colors disabled:opacity-50"
                                    >
                                      <GraduationCap className="h-4 w-4" />
                                      Make Student
                                    </button>
                                  )}
                                  {user.role !== "teacher" && (
                                    <button
                                      role="menuitem"
                                      onClick={() =>
                                        handleChangeRole(user.id, "teacher")
                                      }
                                      disabled={updateRoleMutation.isPending}
                                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-emerald-50 dark:hover:bg-emerald-900/20 flex items-center gap-3 text-emerald-600 dark:text-emerald-400 transition-colors disabled:opacity-50"
                                    >
                                      <BookOpen className="h-4 w-4" />
                                      Make Teacher
                                    </button>
                                  )}
                                  {user.role !== "admin" && (
                                    <button
                                      role="menuitem"
                                      onClick={() =>
                                        handleChangeRole(user.id, "admin")
                                      }
                                      disabled={updateRoleMutation.isPending}
                                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-3 text-rose-600 dark:text-rose-400 transition-colors disabled:opacity-50"
                                    >
                                      <Shield className="h-4 w-4" />
                                      Make Admin
                                    </button>
                                  )}
                                  <div className="border-t border-border my-1.5 mx-2" />
                                  {!user.blocked ? (
                                    <button
                                      role="menuitem"
                                      onClick={() => handleBlockUser(user.id)}
                                      disabled={blockUserMutation.isPending}
                                      className="w-full px-4 py-2.5 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                      {blockUserMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Ban className="h-4 w-4" />
                                      )}
                                      Block User
                                    </button>
                                  ) : (
                                    <button
                                      role="menuitem"
                                      onClick={() => handleUnblockUser(user.id)}
                                      disabled={unblockUserMutation.isPending}
                                      className="w-full px-4 py-2.5 text-left text-sm text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                      {unblockUserMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <CheckCircle className="h-4 w-4" />
                                      )}
                                      Unblock User
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Create User Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30 mb-4">
              <UserPlus className="h-6 w-6 text-rose-600 dark:text-rose-400" />
            </div>
            <DialogTitle className="text-xl">Create New User</DialogTitle>
            <DialogDescription>
              Add a new user to the platform. They will receive an email
              verification.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newUserName">Full Name</Label>
              <Input
                id="newUserName"
                placeholder="Enter full name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newUserEmail">Email</Label>
              <Input
                id="newUserEmail"
                type="email"
                placeholder="Enter email address"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newUserPassword">Password</Label>
              <Input
                id="newUserPassword"
                type="password"
                placeholder="Enter password (min 6 characters)"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newUserRole">Role</Label>
              <select
                id="newUserRole"
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <DialogFooter className="gap-3 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setCreateDialogOpen(false);
                resetCreateForm();
              }}
              disabled={isCreatingUser}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateUser}
              disabled={isCreatingUser}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {isCreatingUser ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Create User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete/Block User Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-left">
            <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle className="text-xl">Block User</DialogTitle>
            <DialogDescription className="text-base mt-2">
              Are you sure you want to block{" "}
              <span className="font-semibold text-foreground">
                "{userToDelete?.name}"
              </span>
              ? They will no longer be able to access the platform.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 gap-3 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setUserToDelete(null);
              }}
              disabled={blockUserMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={blockUserMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {blockUserMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Blocking...
                </>
              ) : (
                <>
                  <Ban className="h-4 w-4 mr-2" />
                  Block User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
