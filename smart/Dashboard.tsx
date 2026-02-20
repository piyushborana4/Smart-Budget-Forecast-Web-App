import { useMemo } from "react";
import { DollarSign, TrendingDown, TrendingUp, CreditCard } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useExpenses } from "@/hooks/useExpenses";
import { StatCard } from "@/components/StatCard";
import { AddExpenseDialog } from "@/components/AddExpenseDialog";
import { ExpenseList } from "@/components/ExpenseList";
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from "@/lib/constants";

export default function Dashboard() {
  const { data: expenses = [], isLoading } = useExpenses();

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = expenses.filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const lastMonth = expenses.filter((e) => {
      const d = new Date(e.date);
      const lm = new Date(now.getFullYear(), now.getMonth() - 1);
      return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear();
    });

    const totalSpent = expenses.reduce((s, e) => s + Number(e.amount), 0);
    const monthlySpent = thisMonth.reduce((s, e) => s + Number(e.amount), 0);
    const lastMonthSpent = lastMonth.reduce((s, e) => s + Number(e.amount), 0);
    const trend = lastMonthSpent > 0 ? ((monthlySpent - lastMonthSpent) / lastMonthSpent) * 100 : 0;

    // Category breakdown for pie chart
    const categoryMap = new Map<string, number>();
    thisMonth.forEach((e) => {
      categoryMap.set(e.category, (categoryMap.get(e.category) || 0) + Number(e.amount));
    });
    const pieData = Array.from(categoryMap.entries()).map(([name, value]) => ({
      name: EXPENSE_CATEGORIES.find((c) => c.value === name)?.label || name,
      value,
      color: CATEGORY_COLORS[name] || CATEGORY_COLORS.other,
    }));

    return { totalSpent, monthlySpent, lastMonthSpent, trend, pieData, transactionCount: thisMonth.length };
  }, [expenses]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Your financial overview</p>
        </div>
        <AddExpenseDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Spent"
          value={`$${stats.totalSpent.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
          subtitle="All time"
          icon={DollarSign}
          variant="default"
        />
        <StatCard
          title="This Month"
          value={`$${stats.monthlySpent.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
          trend={stats.lastMonthSpent > 0 ? { value: stats.trend, label: "vs last month" } : undefined}
          icon={CreditCard}
          variant="primary"
        />
        <StatCard
          title="Last Month"
          value={`$${stats.lastMonthSpent.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
          icon={TrendingDown}
          variant="default"
        />
        <StatCard
          title="Transactions"
          value={String(stats.transactionCount)}
          subtitle="This month"
          icon={TrendingUp}
          variant="default"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie chart */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Spending by Category</h3>
          {stats.pieData.length > 0 ? (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                    {stats.pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `$${value.toFixed(2)}`}
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-2">
                {stats.pieData.map((d) => (
                  <span key={d.name} className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-8 text-center">No data this month</p>
          )}
        </div>

        {/* Recent expenses */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Recent Expenses</h3>
          <ExpenseList expenses={expenses.slice(0, 8)} />
        </div>
      </div>
    </div>
  );
}
