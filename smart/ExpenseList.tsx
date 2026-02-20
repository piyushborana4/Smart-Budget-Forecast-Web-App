import { Trash2 } from "lucide-react";
import { Expense, useDeleteExpense } from "@/hooks/useExpenses";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";

interface ExpenseListProps {
  expenses: Expense[];
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  const deleteExpense = useDeleteExpense();

  const getCategoryInfo = (value: string) =>
    EXPENSE_CATEGORIES.find((c) => c.value === value) || { label: value, icon: "📦" };

  const handleDelete = async (id: string) => {
    try {
      await deleteExpense.mutateAsync(id);
      toast.success("Expense deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No expenses yet. Add your first one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {expenses.map((expense) => {
        const cat = getCategoryInfo(expense.category);
        return (
          <div
            key={expense.id}
            className="flex items-center justify-between p-3 rounded-lg bg-card border border-border hover:border-primary/20 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{cat.icon}</span>
              <div>
                <p className="text-sm font-medium">{cat.label}</p>
                {expense.description && (
                  <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                    {expense.description}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-bold font-mono text-destructive">
                  -${Number(expense.amount).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">{expense.date}</p>
              </div>
              <button
                onClick={() => handleDelete(expense.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
