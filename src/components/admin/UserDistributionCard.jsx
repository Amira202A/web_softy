import { Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function UserDistributionCard({
  distribution,
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          User Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {distribution.map((item) => (
          <div key={item.role} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>{item.role}</span>
              <span className="font-medium">
                {item.count} ({item.percentage}%)
              </span>
            </div>
            <Progress value={item.percentage} className="h-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}


UserDistributionCard.prototype = {
  distribution: Array.isArray({
    role: String,
    count: Number,
    percentage: Number,
    color: String,
  }),
};