import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Gift,
  Tag,
  ToggleRight,
  Users,
  TrendingUp,
} from "lucide-react";
import { useState, useMemo } from "react";
import {
  AdminLayout,
  Button,
  Input,
  useToast,
  PromotionStatsCard,
  PromotionsList,
  CreatePromotionDialog,
  DeletePromotionDialog,
} from "@/components";
import {
  usePromotions,
  useCreatePromotion,
  useTogglePromotionStatus,
  useDeletePromotion,
} from "@/hooks/usePromotion";
import { useCourses } from "@/hooks/useCourse";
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

export const Route = createLazyFileRoute("/admin/promotions/")({
  component: AdminPromotionsPage,
});

function AdminPromotionsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [promoToDelete, setPromoToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Create form state
  const [promoName, setPromoName] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoDescription, setPromoDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [appliesTo, setAppliesTo] = useState<PromotionScope>("all");
  const [usageLimit, setUsageLimit] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  const { success, error: showError } = useToast();
  const { data: promotions = [], isLoading } = usePromotions();
  const { data: coursesData } = useCourses({
    filters: { status: "published" },
  });
  const courses = coursesData?.courses ?? [];

  const createPromotion = useCreatePromotion();
  const toggleStatus = useTogglePromotionStatus();
  const deletePromotion = useDeletePromotion();

  const filteredPromotions = useMemo(() => {
    return promotions.filter((promo: Promotion) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        promo.name.toLowerCase().includes(query) ||
        promo.code?.toLowerCase().includes(query) ||
        promo.description?.toLowerCase().includes(query)
      );
    });
  }, [promotions, searchQuery]);

  const activeCount = promotions.filter((p: Promotion) => p.active).length;
  const totalUsage = promotions.reduce(
    (sum: number, p: Promotion) => sum + (p.usedCount || 0),
    0
  );
  const validCount = promotions.filter(
    (p: Promotion) => !isExpired(p) && p.active
  ).length;
  const stats = { total: promotions.length, activeCount, totalUsage, validCount };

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

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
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

        <motion.div variants={staggerItem}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <PromotionStatsCard
              icon={Tag}
              iconBgColor="bg-rose-100 dark:bg-rose-900/30"
              iconColor="text-rose-600"
              value={stats.total}
              label="Total Promotions"
            />
            <PromotionStatsCard
              icon={ToggleRight}
              iconBgColor="bg-emerald-100 dark:bg-emerald-900/30"
              iconColor="text-emerald-600"
              value={stats.activeCount}
              label="Active"
            />
            <PromotionStatsCard
              icon={Users}
              iconBgColor="bg-blue-100 dark:bg-blue-900/30"
              iconColor="text-blue-600"
              value={stats.totalUsage}
              label="Total Uses"
            />
            <PromotionStatsCard
              icon={TrendingUp}
              iconBgColor="bg-amber-100 dark:bg-amber-900/30"
              iconColor="text-amber-600"
              value={stats.validCount}
              label="Currently Valid"
            />
          </div>
        </motion.div>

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

        <motion.div variants={staggerItem}>
          <PromotionsList
            promotions={filteredPromotions}
            isLoading={isLoading}
            searchQuery={searchQuery}
            copiedCode={copiedCode}
            isToggling={toggleStatus.isPending}
            onCopyCode={handleCopyCode}
            onToggle={handleToggle}
            onEdit={(promo) => {
              /* TODO: Implement edit */
            }}
            onDelete={openDeleteDialog}
            onCreateNew={() => setCreateDialogOpen(true)}
            isExpired={isExpired}
            getUsagePercentage={getUsagePercentage}
            formatDate={formatFirestoreDate}
            formatPrice={formatPrice}
          />
        </motion.div>
      </motion.div>

      <CreatePromotionDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        promoName={promoName}
        setPromoName={setPromoName}
        promoCode={promoCode}
        setPromoCode={setPromoCode}
        promoDescription={promoDescription}
        setPromoDescription={setPromoDescription}
        discountType={discountType}
        setDiscountType={setDiscountType}
        discountValue={discountValue}
        setDiscountValue={setDiscountValue}
        appliesTo={appliesTo}
        setAppliesTo={setAppliesTo}
        usageLimit={usageLimit}
        setUsageLimit={setUsageLimit}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        selectedCourseIds={selectedCourseIds}
        setSelectedCourseIds={setSelectedCourseIds}
        courses={courses}
        isCreating={createPromotion.isPending}
        onCreate={handleCreatePromotion}
        onCancel={() => {
          setCreateDialogOpen(false);
          resetCreateForm();
        }}
      />

      <DeletePromotionDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        promotionName={promoToDelete?.name ?? null}
        isDeleting={deletePromotion.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPromoToDelete(null);
        }}
      />
    </AdminLayout>
  );
}
