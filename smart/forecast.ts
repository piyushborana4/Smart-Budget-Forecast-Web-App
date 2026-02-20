export interface MonthlyData {
  month: string;
  year: number;
  total: number;
}

export function calculateMovingAverage(data: number[], window: number = 3): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - window + 1);
    const slice = data.slice(start, i + 1);
    result.push(slice.reduce((a, b) => a + b, 0) / slice.length);
  }
  return result;
}

export function linearRegression(data: number[]): { slope: number; intercept: number } {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: data[0] || 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += data[i];
    sumXY += i * data[i];
    sumX2 += i * i;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export function forecastNext(data: number[], periods: number = 3): number[] {
  if (data.length < 2) {
    const avg = data[0] || 0;
    return Array(periods).fill(avg);
  }

  const { slope, intercept } = linearRegression(data);
  const n = data.length;
  const predictions: number[] = [];

  for (let i = 0; i < periods; i++) {
    const predicted = Math.max(0, intercept + slope * (n + i));
    predictions.push(Math.round(predicted * 100) / 100);
  }

  return predictions;
}

export interface RiskAlert {
  type: "danger" | "warning" | "safe";
  title: string;
  message: string;
}

export function analyzeRisks(monthlyTotals: number[], income: number = 0): RiskAlert[] {
  const alerts: RiskAlert[] = [];
  if (monthlyTotals.length < 2) {
    alerts.push({ type: "safe", title: "Getting Started", message: "Add more expenses to see risk analysis." });
    return alerts;
  }

  const latest = monthlyTotals[monthlyTotals.length - 1];
  const previous = monthlyTotals[monthlyTotals.length - 2];
  const avg = monthlyTotals.reduce((a, b) => a + b, 0) / monthlyTotals.length;

  // Spending trend
  const change = ((latest - previous) / previous) * 100;
  if (change > 30) {
    alerts.push({ type: "danger", title: "High Spending Detected", message: `Spending increased ${change.toFixed(0)}% vs last month.` });
  } else if (change > 15) {
    alerts.push({ type: "warning", title: "Spending Rising", message: `Spending up ${change.toFixed(0)}% from last month.` });
  } else if (change < -10) {
    alerts.push({ type: "safe", title: "Spending Decreasing", message: `Great! Spending down ${Math.abs(change).toFixed(0)}%.` });
  }

  // Above average
  if (latest > avg * 1.2) {
    alerts.push({ type: "warning", title: "Above Average", message: `Current spending is ${((latest / avg - 1) * 100).toFixed(0)}% above your average.` });
  }

  // Forecast trend
  const forecast = forecastNext(monthlyTotals, 1);
  if (forecast[0] > latest * 1.15) {
    alerts.push({ type: "warning", title: "Savings Decreasing", message: "Forecast shows continued spending increase." });
  }

  if (alerts.length === 0) {
    alerts.push({ type: "safe", title: "On Track", message: "Your spending patterns look healthy." });
  }

  return alerts;
}
