import { Card, CardContent } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

interface RevenueStatsCardProps {
  label: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconBgColor: string;
  iconColor: string;
  trend?: {
    value: number;
    icon: LucideIcon;
  };
}

export function RevenueStatsCard({
  label,
  value,
  subtitle,
  icon: Icon,
  iconBgColor,
  iconColor,
  trend,
}: RevenueStatsCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {value}
            </p>
            {trend ? (
              <div
                className={`flex items-center gap-1 text-sm ${
                  trend.value >= 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                <trend.icon className="h-3 w-3" />
                <span>
                  {trend.value >= 0 ? "+" : ""}
                  {trend.value}%
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <div className={`p-3 ${iconBgColor} rounded-lg`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
