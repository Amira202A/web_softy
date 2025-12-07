import { Gift, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PromotionCard } from "./PromotionCard";
import type { Promotion } from "@/types";

interface PromotionsListProps {
  promotions: Promotion[];
  isLoading: boolean;
  searchQuery: string;
  copiedCode: string | null;
  isToggling: boolean;
  onCopyCode: (code: string) => void;
  onToggle: (id: string, active: boolean) => void;
  onEdit: (promo: Promotion) => void;
  onDelete: (id: string, name: string) => void;
  onCreateNew: () => void;
  isExpired: (promo: Promotion) => boolean;
  getUsagePercentage: (promo: Promotion) => number;
  formatDate: (date: unknown, fallback: string) => string;
  formatPrice: (amount: number) => string;
}

export function PromotionsList({
  promotions,
  isLoading,
  searchQuery,
  copiedCode,
  isToggling,
  onCopyCode,
  onToggle,
  onEdit,
  onDelete,
  onCreateNew,
  isExpired,
  getUsagePercentage,
  formatDate,
  formatPrice,
}: PromotionsListProps) {
  return (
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
        ) : promotions.length === 0 ? (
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
                onClick={onCreateNew}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Promotion
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {promotions.map((promo) => (
              <PromotionCard
                key={promo.id}
                promotion={promo}
                isExpired={isExpired(promo)}
                usagePercent={getUsagePercentage(promo)}
                copiedCode={copiedCode}
                isToggling={isToggling}
                onCopyCode={() => onCopyCode(promo.code!)}
                onToggle={() => onToggle(promo.id, promo.active)}
                onEdit={() => onEdit(promo)}
                onDelete={() => onDelete(promo.id, promo.name)}
                formatDate={formatDate}
                formatPrice={formatPrice}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
