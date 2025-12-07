import { Plus, Gift, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DiscountType, PromotionScope } from "@/types";

interface Course {
  id: string;
  title: string;
}

interface CreatePromotionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promoName: string;
  setPromoName: (value: string) => void;
  promoCode: string;
  setPromoCode: (value: string) => void;
  promoDescription: string;
  setPromoDescription: (value: string) => void;
  discountType: DiscountType;
  setDiscountType: (value: DiscountType) => void;
  discountValue: string;
  setDiscountValue: (value: string) => void;
  appliesTo: PromotionScope;
  setAppliesTo: (value: PromotionScope) => void;
  usageLimit: string;
  setUsageLimit: (value: string) => void;
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
  selectedCourseIds: string[];
  setSelectedCourseIds: (ids: string[]) => void;
  courses: Course[];
  isCreating: boolean;
  onCreate: () => void;
  onCancel: () => void;
}

export function CreatePromotionDialog({
  open,
  onOpenChange,
  promoName,
  setPromoName,
  promoCode,
  setPromoCode,
  promoDescription,
  setPromoDescription,
  discountType,
  setDiscountType,
  discountValue,
  setDiscountValue,
  appliesTo,
  setAppliesTo,
  usageLimit,
  setUsageLimit,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  selectedCourseIds,
  setSelectedCourseIds,
  courses,
  isCreating,
  onCreate,
  onCancel,
}: CreatePromotionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
                onChange={(e) => setAppliesTo(e.target.value as PromotionScope)}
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
                              selectedCourseIds.filter((id) => id !== course.id)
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
          <Button variant="outline" onClick={onCancel} disabled={isCreating}>
            Cancel
          </Button>
          <Button
            onClick={onCreate}
            disabled={isCreating}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {isCreating ? (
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
  );
}
