import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface PromotionStatsCardProps {
  icon: LucideIcon;
  iconBgColor: string;
  iconColor: string;
  value: number;
  label: string;
}

export function PromotionStatsCard({
  icon: Icon,
  iconBgColor,
  iconColor,
  value,
  label,
}: PromotionStatsCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${iconBgColor} rounded-lg`}>
            <Icon className={`h-5 w-5 ${iconColor}`} />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
