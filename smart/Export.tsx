import { useExpenses } from "@/hooks/useExpenses";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

export default function Export() {
  const { data: expenses = [] } = useExpenses();

  const downloadCSV = () => {
    if (expenses.length === 0) {
      toast.error("No expenses to export");
      return;
    }

    const getCategoryLabel = (val: string) =>
      EXPENSE_CATEGORIES.find((c) => c.value === val)?.label || val;

    const rows = [
      ["Date", "Category", "Amount", "Description"],
      ...expenses.map((e) => [
        e.date,
        getCategoryLabel(e.category),
        Number(e.amount).toFixed(2),
        e.description || "",
      ]),
    ];

    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smart-budget-export-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV downloaded!");
  };

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

  return (
    <div className="space-y-6 max-w-2xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Export Data</h1>
        <p className="text-sm text-muted-foreground">Download your expense report</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="h-8 w-8 text-primary" />
          <div>
            <h3 className="font-semibold">CSV Export</h3>
            <p className="text-sm text-muted-foreground">
              {expenses.length} transactions · ${total.toFixed(2)} total
            </p>
          </div>
        </div>
        <Button onClick={downloadCSV} className="gap-2">
          <Download className="h-4 w-4" />
          Download CSV
        </Button>
      </div>
    </div>
  );
}
