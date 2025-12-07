import {
  Percent,
  Calendar,
  Tag,
  Users,
  Copy,
  Check,
  ToggleLeft,
  ToggleRight,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Promotion } from "@/types";

interface PromotionCardProps {
  promotion: Promotion;
  isExpired: boolean;
  usagePercent: number;
  copiedCode: string | null;
  isToggling: boolean;
  onCopyCode: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  formatDate: (date: unknown, fallback: string) => string;
  formatPrice: (amount: number) => string;
}

export function PromotionCard({
  promotion,
  isExpired,
  usagePercent,
  copiedCode,
  isToggling,
  onCopyCode,
  onToggle,
  onEdit,
  onDelete,
  formatDate,
  formatPrice,
}: PromotionCardProps) {
  return (
    <div className={`p-4 border rounded-lg ${isExpired ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {promotion.code && (
              <code className="px-2 py-1 rounded bg-muted font-mono text-sm">
                {promotion.code}
              </code>
            )}
            <Badge variant={promotion.active ? "default" : "secondary"}>
              {promotion.active ? "Active" : "Inactive"}
            </Badge>
            {isExpired && <Badge variant="destructive">Expired</Badge>}
          </div>
          <h4 className="font-medium">{promotion.name}</h4>
          {promotion.description && (
            <p className="text-sm text-muted-foreground line-clamp-1">
              {promotion.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1">
          {promotion.code && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onCopyCode}
              title="Copy code"
              className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
            >
              {copiedCode === promotion.code ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            disabled={isToggling}
            title={promotion.active ? "Deactivate" : "Activate"}
            className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
          >
            {isToggling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : promotion.active ? (
              <ToggleRight className="h-4 w-4 text-emerald-600" />
            ) : (
              <ToggleLeft className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onEdit}
            title="Edit"
            className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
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
            {promotion.discountType === "percentage"
              ? `${promotion.discountValue}% off`
              : formatPrice(promotion.discountValue ?? 0) + " off"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>Until {formatDate(promotion.endDate, "No end")}</span>
        </div>
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-muted-foreground" />
          <span className="capitalize">{promotion.appliesTo}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span>
            {promotion.usedCount}
            {promotion.usageLimit ? ` / ${promotion.usageLimit}` : ""} uses
          </span>
        </div>
      </div>

      {promotion.usageLimit && (
        <div className="mt-3">
          <Progress value={usagePercent} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {usagePercent}% of limit used
          </p>
        </div>
      )}
    </div>
  );
}
