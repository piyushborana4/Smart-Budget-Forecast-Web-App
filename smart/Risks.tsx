import { useMemo } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import { analyzeRisks } from "@/lib/forecast";
import { RiskCard } from "@/components/RiskCard";
import { ShieldAlert } from "lucide-react";

export default function Risks() {
  const { data: expenses = [], isLoading } = useExpenses();

  const risks = useMemo(() => {
    const monthlyMap = new Map<string, number>();
    expenses.forEach((e) => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + Number(e.amount));
    });
    const sorted = Array.from(monthlyMap.entries()).sort(([a], [b]) => a.localeCompare(b));
    return analyzeRisks(sorted.map(([, v]) => v));
  }, [expenses]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-lg bg-warning/10">
          <ShieldAlert className="h-5 w-5 text-warning" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Risk Analysis</h1>
          <p className="text-sm text-muted-foreground">AI-powered spending alerts</p>
        </div>
      </div>

      <div className="space-y-3">
        {risks.map((alert, i) => (
          <RiskCard key={i} alert={alert} />
        ))}
      </div>
    </div>
  );
}
