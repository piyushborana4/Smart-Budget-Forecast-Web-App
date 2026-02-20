export const EXPENSE_CATEGORIES = [
  { value: "food", label: "Food & Dining", icon: "🍔" },
  { value: "travel", label: "Travel", icon: "✈️" },
  { value: "bills", label: "Bills & Utilities", icon: "📄" },
  { value: "shopping", label: "Shopping", icon: "🛍️" },
  { value: "entertainment", label: "Entertainment", icon: "🎬" },
  { value: "health", label: "Health", icon: "💊" },
  { value: "education", label: "Education", icon: "📚" },
  { value: "other", label: "Other", icon: "📦" },
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  food: "hsl(38, 92%, 50%)",
  travel: "hsl(199, 89%, 48%)",
  bills: "hsl(280, 65%, 60%)",
  shopping: "hsl(330, 80%, 55%)",
  entertainment: "hsl(160, 84%, 39%)",
  health: "hsl(0, 72%, 51%)",
  education: "hsl(220, 70%, 55%)",
  other: "hsl(220, 10%, 50%)",
};

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
