import { Card, CardContent } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  subtitle,
  icon: Icon,
  iconColor,
  iconBgColor,
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {value}
            </p>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <div className={`p-3 ${iconBgColor} rounded-lg`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

MetricCard.prototype = {
  label: String,
  value: [String, Number],
  subtitle: String,
  icon: Function,
  iconColor: String,
  iconBgColor: String,
};