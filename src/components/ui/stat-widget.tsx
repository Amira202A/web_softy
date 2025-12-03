import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatWidgetProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?:
    | {
        value: number;
        positive?: boolean;
      }
    | undefined;
  icon?: LucideIcon;
  iconClassName?: string;
  className?: string;
}

export function StatWidget({
  title,
  value,
  subtitle,
  change,
  icon: Icon,
  iconClassName,
  className,
}: StatWidgetProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-card text-card-foreground rounded-xl border p-6 shadow-sm",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{title}</p>
          <motion.p
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="text-3xl font-bold"
          >
            {value}
          </motion.p>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
          {change && (
            <div
              className={cn(
                "inline-flex items-center text-xs font-medium",
                change.positive ? "text-green-600" : "text-red-600"
              )}
            >
              <span>{change.positive ? "↑" : "↓"}</span>
              <span className="ml-1">{Math.abs(change.value)}%</span>
              <span className="ml-1 text-muted-foreground">vs last month</span>
            </div>
          )}
        </div>
        {Icon && (
          <div
            className={cn(
              "rounded-lg p-3",
              iconClassName ? iconClassName : "bg-primary/10"
            )}
          >
            <Icon className={cn("h-5 w-5", !iconClassName && "text-primary")} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
