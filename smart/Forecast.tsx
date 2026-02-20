import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from "recharts";
import { useExpenses } from "@/hooks/useExpenses";
import { forecastNext, calculateMovingAverage } from "@/lib/forecast";
import { MONTHS } from "@/lib/constants";

export default function Forecast() {
  const { data: expenses = [], isLoading } = useExpenses();

  const chartData = useMemo(() => {
    // Group by month
    const monthlyMap = new Map<string, number>();
    expenses.forEach((e) => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + Number(e.amount));
    });

    const sorted = Array.from(monthlyMap.entries()).sort(([a], [b]) => a.localeCompare(b));
    const totals = sorted.map(([, v]) => v);
    const movingAvg = calculateMovingAverage(totals);
    const predictions = forecastNext(totals, 3);

    const historicalData = sorted.map(([key, total], i) => {
      const [year, month] = key.split("-");
      return {
        label: `${MONTHS[parseInt(month)]} ${year.slice(2)}`,
        actual: Math.round(total * 100) / 100,
        trend: Math.round(movingAvg[i] * 100) / 100,
        predicted: null as number | null,
      };
    });

    // Add predictions
    const lastDate = sorted.length > 0 ? sorted[sorted.length - 1][0] : `${new Date().getFullYear()}-${String(new Date().getMonth()).padStart(2, "0")}`;
    const [ly, lm] = lastDate.split("-").map(Number);

    const predictionData = predictions.map((val, i) => {
      const d = new Date(ly, lm + i + 1);
      return {
        label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        actual: null as number | null,
        trend: null as number | null,
        predicted: val,
      };
    });

    // Bridge: last actual point also has predicted value
    if (historicalData.length > 0) {
      historicalData[historicalData.length - 1].predicted = historicalData[historicalData.length - 1].actual;
    }

    return [...historicalData, ...predictionData];
  }, [expenses]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">AI Forecast</h1>
        <p className="text-sm text-muted-foreground">Predicted spending for the next 3 months</p>
      </div>

      {chartData.length < 2 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <p className="text-muted-foreground">Add expenses for at least 2 months to see forecasts.</p>
        </div>
      ) : (
        <>
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold mb-4">Spending Trend & Prediction</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    formatter={(value: number) => `$${value.toFixed(2)}`}
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="actual" stroke="hsl(160, 84%, 39%)" fill="url(#colorActual)" strokeWidth={2} name="Actual" connectNulls={false} />
                  <Area type="monotone" dataKey="predicted" stroke="hsl(38, 92%, 50%)" fill="url(#colorPredicted)" strokeWidth={2} strokeDasharray="8 4" name="Predicted" connectNulls={false} />
                  <Line type="monotone" dataKey="trend" stroke="hsl(199, 89%, 48%)" strokeWidth={1.5} dot={false} name="Moving Avg" connectNulls={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {chartData.filter((d) => d.predicted !== null && d.actual === null).map((d) => (
              <div key={d.label} className="bg-card border border-warning/20 rounded-xl p-5 shadow-sm">
                <p className="text-sm text-muted-foreground">{d.label}</p>
                <p className="text-2xl font-bold font-mono text-warning">
                  ${d.predicted?.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Predicted spending</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
