import { AlertTriangle, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RiskAlert } from "@/lib/forecast";

const config = {
  danger: {
    icon: AlertTriangle,
    bg: "bg-destructive/10 border-destructive/30",
    iconColor: "text-destructive",
  },
  warning: {
    icon: AlertCircle,
    bg: "bg-warning/10 border-warning/30",
    iconColor: "text-warning",
  },
  safe: {
    icon: CheckCircle,
    bg: "bg-success/10 border-success/30",
    iconColor: "text-success",
  },
};

export function RiskCard({ alert }: { alert: RiskAlert }) {
  const { icon: Icon, bg, iconColor } = config[alert.type];

  return (
    <div className={cn("flex items-start gap-3 p-4 rounded-xl border animate-fade-in", bg)}>
      <Icon className={cn("h-5 w-5 mt-0.5 shrink-0", iconColor)} />
      <div>
        <p className="font-medium text-sm">{alert.title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
      </div>
    </div>
  );
}
