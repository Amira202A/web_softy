import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Percent,
  Tag,
  Calendar,
  Users,
  Trash2,
  Edit,
  Copy,
  ToggleLeft,
  ToggleRight,
  Gift,
  TrendingUp,
  Loader2,
  AlertTriangle,
  Check,
} from "lucide-react";
import { useState } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  usePromotions,
  useCreatePromotion,
  useUpdatePromotion,
  useTogglePromotionStatus,
  useDeletePromotion,
} from "@/hooks/usePromotion";
import { useCourses } from "@/hooks/useCourse";
import { useToast } from "@/components/ui/toast";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { formatFirestoreDate } from "@/utils/date";
import { formatPrice } from "@/utils/formatters";
import type {
  Promotion,
  DiscountType,
  PromotionScope,
  CreatePromotionInput,
} from "@/types";

export const Route = createLazyFileRoute("/admin/promotions")({
  component: AdminPromotionsPage,
});

function AdminPromotionsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  // Create promotion dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [promoName, setPromoName] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoDescription, setPromoDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [appliesTo, setAppliesTo] = useState<PromotionScope>("all");
  const [usageLimit, setUsageLimit] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [promoToDelete, setPromoToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(
    null
  );
  const [editPromoName, setEditPromoName] = useState("");
  const [editPromoCode, setEditPromoCode] = useState("");
  const [editPromoDescription, setEditPromoDescription] = useState("");
  const [editDiscountType, setEditDiscountType] =
    useState<DiscountType>("percentage");
  const [editDiscountValue, setEditDiscountValue] = useState("");
  const [editAppliesTo, setEditAppliesTo] = useState<PromotionScope>("all");
  const [editUsageLimit, setEditUsageLimit] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [editSelectedCourseIds, setEditSelectedCourseIds] = useState<string[]>(
    []
  );

  // Course selection for "specific" scope
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  // Copy feedback state
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { success, error: showError } = useToast();

  const { data: promotions = [], isLoading } = usePromotions();
  const { data: coursesData } = useCourses({
    filters: { status: "published" },
  });
  const courses = coursesData?.courses ?? [];
  const createPromotion = useCreatePromotion();
  const updatePromotion = useUpdatePromotion();
  const toggleStatus = useTogglePromotionStatus();
  const deletePromotion = useDeletePromotion();

  // Filter promotions
  const filteredPromotions = promotions.filter((promo: Promotion) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      promo.name.toLowerCase().includes(query) ||
      promo.code?.toLowerCase().includes(query) ||
      promo.description?.toLowerCase().includes(query)
    );
  });

  // Stats
  const activeCount = promotions.filter((p: Promotion) => p.active).length;
  const totalUsage = promotions.reduce(
    (sum: number, p: Promotion) => sum + (p.usedCount || 0),
    0
  );

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    success("Code copied to clipboard!");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleToggle = (promotionId: string, currentActive: boolean) => {
    toggleStatus.mutate(
      { promotionId, active: !currentActive },
      {
        onSuccess: () => {
          success(
            currentActive ? "Promotion deactivated" : "Promotion activated"
          );
        },
        onError: () => {
          showError("Failed to update promotion status");
        },
      }
    );
  };

  const openDeleteDialog = (promoId: string, promoName: string) => {
    setPromoToDelete({ id: promoId, name: promoName });
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!promoToDelete) return;
    deletePromotion.mutate(promoToDelete.id, {
      onSuccess: () => {
        success("Promotion deleted successfully");
        setDeleteDialogOpen(false);
        setPromoToDelete(null);
      },
      onError: () => {
        showError("Failed to delete promotion");
      },
    });
  };

  const resetCreateForm = () => {
    setPromoName("");
    setPromoCode("");
    setPromoDescription("");
    setDiscountType("percentage");
    setDiscountValue("");
    setAppliesTo("all");
    setUsageLimit("");
    setStartDate("");
    setEndDate("");
    setSelectedCourseIds([]);
  };

  // Helper to format date for input
  const formatDateForInput = (date: unknown): string => {
    if (!date) return "";
    let d: Date;
    const ts = date as { seconds?: number; toDate?: () => Date };
    if (date instanceof Date) {
      d = date;
    } else if (ts.toDate && typeof ts.toDate === "function") {
      d = ts.toDate();
    } else if (ts.seconds) {
      d = new Date(ts.seconds * 1000);
    } else {
      return "";
    }
    return d.toISOString().split("T")[0];
  };

  const handleOpenEdit = (promo: Promotion) => {
    setEditingPromotion(promo);
    setEditPromoName(promo.name);
    setEditPromoCode(promo.code || "");
    setEditPromoDescription(promo.description || "");
    setEditDiscountType(promo.discountType);
    setEditDiscountValue(promo.discountValue?.toString() || "");
    setEditAppliesTo(promo.appliesTo);
    setEditUsageLimit(promo.usageLimit?.toString() || "");
    setEditStartDate(formatDateForInput(promo.startDate));
    setEditEndDate(formatDateForInput(promo.endDate));
    setEditSelectedCourseIds(promo.courseIds || []);
    setEditDialogOpen(true);
  };

  const handleUpdatePromotion = async () => {
    if (!editingPromotion) return;

    if (!editPromoName.trim()) {
      showError("Please enter a promotion name");
      return;
    }
    if (!editDiscountValue || parseFloat(editDiscountValue) <= 0) {
      showError("Please enter a valid discount value");
      return;
    }
    if (!editStartDate || !editEndDate) {
      showError("Please select start and end dates");
      return;
    }
    if (new Date(editEndDate) < new Date(editStartDate)) {
      showError("End date must be after start date");
      return;
    }
    if (editAppliesTo === "specific" && editSelectedCourseIds.length === 0) {
      showError("Please select at least one course");
      return;
    }

    const data: Record<string, unknown> = {
      name: editPromoName.trim(),
      discountType: editDiscountType,
      discountValue: parseFloat(editDiscountValue),
      appliesTo: editAppliesTo,
      startDate: new Date(editStartDate),
      endDate: new Date(editEndDate),
    };

    const trimmedCode = editPromoCode.trim().toUpperCase();
    if (trimmedCode) data.code = trimmedCode;

    const trimmedDescription = editPromoDescription.trim();
    if (trimmedDescription) data.description = trimmedDescription;

    if (editUsageLimit) data.usageLimit = parseInt(editUsageLimit);

    if (editAppliesTo === "specific") {
      data.courseIds = editSelectedCourseIds;
    }

    updatePromotion.mutate(
      {
        promotionId: editingPromotion.id,
        data: data as import("@/types").UpdatePromotionInput,
      },
      {
        onSuccess: () => {
          success("Promotion updated successfully!");
          setEditDialogOpen(false);
          setEditingPromotion(null);
        },
        onError: (err) => {
          showError(
            err instanceof Error ? err.message : "Failed to update promotion"
          );
        },
      }
    );
  };

  const handleCreatePromotion = async () => {
    if (!promoName.trim()) {
      showError("Please enter a promotion name");
      return;
    }
    if (!discountValue || parseFloat(discountValue) <= 0) {
      showError("Please enter a valid discount value");
      return;
    }
    if (!startDate || !endDate) {
      showError("Please select start and end dates");
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      showError("End date must be after start date");
      return;
    }

    const data: Record<string, unknown> = {
      name: promoName.trim(),
      discountType,
      discountValue: parseFloat(discountValue),
      appliesTo,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      active: true,
    };

    // Only add optional properties if they have values
    const trimmedCode = promoCode.trim().toUpperCase();
    if (trimmedCode) data.code = trimmedCode;

    const trimmedDescription = promoDescription.trim();
    if (trimmedDescription) data.description = trimmedDescription;

    if (usageLimit) data.usageLimit = parseInt(usageLimit);

    if (appliesTo === "specific") {
      if (selectedCourseIds.length === 0) {
        showError("Please select at least one course");
        return;
      }
      data.courseIds = selectedCourseIds;
    }

    createPromotion.mutate(
      { data: data as CreatePromotionInput },
      {
        onSuccess: () => {
          success("Promotion created successfully!");
          setCreateDialogOpen(false);
          resetCreateForm();
        },
        onError: (err) => {
          showError(
            err instanceof Error ? err.message : "Failed to create promotion"
          );
        },
      }
    );
  };

  const isExpired = (promo: Promotion) => {
    if (!promo.endDate) return false;
    let endDate: Date;
    const ts = promo.endDate as { seconds?: number; toDate?: () => Date };
    if (promo.endDate instanceof Date) {
      endDate = promo.endDate;
    } else if (ts.toDate && typeof ts.toDate === "function") {
      endDate = ts.toDate();
    } else if (ts.seconds) {
      endDate = new Date(ts.seconds * 1000);
    } else {
      return false;
    }
    return endDate < new Date();
  };

  const getUsagePercentage = (promo: Promotion) => {
    if (!promo.usageLimit) return 0;
    return Math.round((promo.usedCount / promo.usageLimit) * 100);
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
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Gift className="h-6 w-6 text-rose-500" />
              Promotions
            </h1>
            <p className="text-muted-foreground">
              Manage discount codes and promotional offers
            </p>
          </div>
          <Button
            className="bg-rose-600 hover:bg-rose-700 text-white"
            onClick={() => setCreateDialogOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Promotion
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div variants={staggerItem}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg">
                    <Tag className="h-5 w-5 text-rose-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {promotions.length}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Total Promotions
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                    <ToggleRight className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {activeCount}
                    </p>
                    <p className="text-sm text-muted-foreground">Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {totalUsage}
                    </p>
                    <p className="text-sm text-muted-foreground">Total Uses</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {
                        promotions.filter(
                          (p: Promotion) => !isExpired(p) && p.active
                        ).length
                      }
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Currently Valid
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div variants={staggerItem}>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search promotions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </motion.div>

        {/* Promotions List */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">All Promotions</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-6 w-16" />
                      </div>
                      <Skeleton className="h-4 w-3/4" />
                      <div className="flex gap-4">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredPromotions.length === 0 ? (
                <div className="text-center py-12">
                  <Gift className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    {searchQuery ? "No promotions found" : "No promotions yet"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? "Try a different search term"
                      : "Create your first promotional code to get started"}
                  </p>
                  {!searchQuery && (
                    <Button
                      className="bg-rose-600 hover:bg-rose-700 text-white"
                      onClick={() => setCreateDialogOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Promotion
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredPromotions.map((promo: Promotion) => {
                    const expired = isExpired(promo);
                    const usagePercent = getUsagePercentage(promo);

                    return (
                      <div
                        key={promo.id}
                        className={`p-4 border rounded-lg ${
                          expired ? "opacity-60" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              {promo.code && (
                                <code className="px-2 py-1 rounded bg-muted font-mono text-sm">
                                  {promo.code}
                                </code>
                              )}
                              <Badge
                                variant={promo.active ? "default" : "secondary"}
                              >
                                {promo.active ? "Active" : "Inactive"}
                              </Badge>
                              {expired && (
                                <Badge variant="destructive">Expired</Badge>
                              )}
                            </div>
                            <h4 className="font-medium">{promo.name}</h4>
                            {promo.description && (
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {promo.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            {promo.code && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleCopyCode(promo.code!)}
                                title="Copy code"
                                className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
                              >
                                {copiedCode === promo.code ? (
                                  <Check className="h-4 w-4 text-emerald-500" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleToggle(promo.id, promo.active)
                              }
                              disabled={toggleStatus.isPending}
                              title={promo.active ? "Deactivate" : "Activate"}
                              className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
                            >
                              {toggleStatus.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : promo.active ? (
                                <ToggleRight className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <ToggleLeft className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEdit(promo)}
                              title="Edit"
                              className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                openDeleteDialog(promo.id, promo.name)
                              }
                              title="Delete"
                              className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Percent className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {promo.discountType === "percentage"
                                ? `${promo.discountValue}% off`
                                : formatPrice(promo.discountValue ?? 0) +
                                  " off"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>
                              Until{" "}
                              {formatFirestoreDate(promo.endDate, "No end")}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4 text-muted-foreground" />
                            <span className="capitalize">
                              {promo.appliesTo}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {promo.usedCount}
                              {promo.usageLimit
                                ? ` / ${promo.usageLimit}`
                                : ""}{" "}
                              uses
                            </span>
                          </div>
                        </div>

                        {promo.usageLimit && (
                          <div className="mt-3">
                            <Progress value={usagePercent} className="h-2" />
                            <p className="text-xs text-muted-foreground mt-1">
                              {usagePercent}% of limit used
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Create Promotion Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30 mb-4">
              <Gift className="h-6 w-6 text-rose-600 dark:text-rose-400" />
            </div>
            <DialogTitle className="text-xl">Create New Promotion</DialogTitle>
            <DialogDescription>
              Set up a new discount code or promotional offer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="promoName">Promotion Name *</Label>
                <Input
                  id="promoName"
                  placeholder="e.g., Summer Sale"
                  value={promoName}
                  onChange={(e) => setPromoName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="promoCode">Discount Code</Label>
                <Input
                  id="promoCode"
                  placeholder="e.g., SUMMER20"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="uppercase"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="promoDescription">Description</Label>
              <Textarea
                id="promoDescription"
                placeholder="Brief description of the promotion..."
                value={promoDescription}
                onChange={(e) => setPromoDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discountType">Discount Type *</Label>
                <select
                  id="discountType"
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as DiscountType)
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (TND)</option>
                  <option value="free">Free</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountValue">
                  {discountType === "percentage"
                    ? "Percentage *"
                    : "Amount (TND) *"}
                </Label>
                <Input
                  id="discountValue"
                  type="number"
                  placeholder={
                    discountType === "percentage" ? "e.g., 20" : "e.g., 50"
                  }
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  min="0"
                  max={discountType === "percentage" ? "100" : undefined}
                  disabled={discountType === "free"}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="appliesTo">Applies To</Label>
                <select
                  id="appliesTo"
                  value={appliesTo}
                  onChange={(e) =>
                    setAppliesTo(e.target.value as PromotionScope)
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="all">All Courses</option>
                  <option value="paid">Paid Courses Only</option>
                  <option value="specific">Specific Courses</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="usageLimit">Usage Limit</Label>
                <Input
                  id="usageLimit"
                  type="number"
                  placeholder="Unlimited"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  min="1"
                />
              </div>
            </div>
            {appliesTo === "specific" && (
              <div className="space-y-2">
                <Label>Select Courses</Label>
                <div className="border rounded-lg p-3 max-h-40 overflow-y-auto space-y-2">
                  {courses.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No published courses available
                    </p>
                  ) : (
                    courses.map((course) => (
                      <label
                        key={course.id}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCourseIds.includes(course.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedCourseIds([
                                ...selectedCourseIds,
                                course.id,
                              ]);
                            } else {
                              setSelectedCourseIds(
                                selectedCourseIds.filter(
                                  (id) => id !== course.id
                                )
                              );
                            }
                          }}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm">{course.title}</span>
                      </label>
                    ))
                  )}
                </div>
                {selectedCourseIds.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {selectedCourseIds.length} course(s) selected
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-3 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setCreateDialogOpen(false);
                resetCreateForm();
              }}
              disabled={createPromotion.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreatePromotion}
              disabled={createPromotion.isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {createPromotion.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Promotion
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-left">
            <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle className="text-xl">Delete Promotion</DialogTitle>
            <DialogDescription className="text-base mt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                "{promoToDelete?.name}"
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 gap-3 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setPromoToDelete(null);
              }}
              disabled={deletePromotion.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deletePromotion.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deletePromotion.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Promotion
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Promotion Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Promotion
            </DialogTitle>
            <DialogDescription>
              Update the promotion details below.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Promotion Name */}
            <div className="space-y-2">
              <Label htmlFor="editPromoName">Promotion Name *</Label>
              <Input
                id="editPromoName"
                value={editPromoName}
                onChange={(e) => setEditPromoName(e.target.value)}
                placeholder="e.g., Summer Sale 2024"
              />
            </div>

            {/* Promo Code */}
            <div className="space-y-2">
              <Label htmlFor="editPromoCode">Promo Code (Optional)</Label>
              <Input
                id="editPromoCode"
                value={editPromoCode}
                onChange={(e) => setEditPromoCode(e.target.value.toUpperCase())}
                placeholder="e.g., SUMMER2024"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="editPromoDescription">
                Description (Optional)
              </Label>
              <Textarea
                id="editPromoDescription"
                value={editPromoDescription}
                onChange={(e) => setEditPromoDescription(e.target.value)}
                placeholder="Describe the promotion..."
                rows={2}
              />
            </div>

            {/* Discount Type & Value */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editDiscountType">Discount Type *</Label>
                <Select
                  value={editDiscountType}
                  onValueChange={(v) => setEditDiscountType(v as DiscountType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount (TND)</SelectItem>
                    <SelectItem value="free">Free</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {editDiscountType !== "free" && (
                <div className="space-y-2">
                  <Label htmlFor="editDiscountValue">
                    {editDiscountType === "percentage"
                      ? "Percentage"
                      : "Amount (TND)"}{" "}
                    *
                  </Label>
                  <Input
                    id="editDiscountValue"
                    type="number"
                    min="0"
                    max={editDiscountType === "percentage" ? "100" : undefined}
                    value={editDiscountValue}
                    onChange={(e) => setEditDiscountValue(e.target.value)}
                    placeholder={
                      editDiscountType === "percentage"
                        ? "e.g., 20"
                        : "e.g., 50"
                    }
                  />
                </div>
              )}
            </div>

            {/* Applies To */}
            <div className="space-y-2">
              <Label htmlFor="editAppliesTo">Applies To *</Label>
              <Select
                value={editAppliesTo}
                onValueChange={(v) => setEditAppliesTo(v as PromotionScope)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  <SelectItem value="paid">Paid Courses Only</SelectItem>
                  <SelectItem value="specific">Specific Courses</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Course Selection for Specific Scope */}
            {editAppliesTo === "specific" && (
              <div className="space-y-2">
                <Label>Select Courses *</Label>
                <div className="border rounded-md p-3 max-h-40 overflow-y-auto space-y-2">
                  {courses && courses.length > 0 ? (
                    courses.map((course) => (
                      <label
                        key={course.id}
                        className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-1 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={editSelectedCourseIds.includes(course.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditSelectedCourseIds([
                                ...editSelectedCourseIds,
                                course.id,
                              ]);
                            } else {
                              setEditSelectedCourseIds(
                                editSelectedCourseIds.filter(
                                  (id) => id !== course.id
                                )
                              );
                            }
                          }}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm">{course.title}</span>
                      </label>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No published courses available
                    </p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {editSelectedCourseIds.length} course(s) selected
                </p>
              </div>
            )}

            {/* Usage Limit */}
            <div className="space-y-2">
              <Label htmlFor="editUsageLimit">Usage Limit (Optional)</Label>
              <Input
                id="editUsageLimit"
                type="number"
                min="0"
                value={editUsageLimit}
                onChange={(e) => setEditUsageLimit(e.target.value)}
                placeholder="Leave empty for unlimited"
              />
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editStartDate">Start Date *</Label>
                <Input
                  id="editStartDate"
                  type="date"
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editEndDate">End Date *</Label>
                <Input
                  id="editEndDate"
                  type="date"
                  value={editEndDate}
                  onChange={(e) => setEditEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={updatePromotion.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdatePromotion}
              disabled={updatePromotion.isPending}
            >
              {updatePromotion.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Promotion"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
