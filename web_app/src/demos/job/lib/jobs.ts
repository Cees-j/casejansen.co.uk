export type JobStatus = "Quoted" | "In Progress" | "Done" | "Invoiced";

export interface MaterialEntry {
  id: string;
  description: string;
  supplier: string;
  cost: number;
  date: string;
  receiptDataUrl?: string;
}

export interface TimeEntry {
  id: string;
  hours: number;
  note?: string;
  date: string;
}

export interface Job {
  id: string;
  customer: string;
  title: string;
  jobType: string;
  status: JobStatus;
  quotedRevenue: number;
  estLabourHours: number;
  estLabourRate: number;
  estMaterialCost: number;
  actualMaterialCost: number; // base (legacy demo offset)
  reworkCost: number;
  deliveryCost: number;
  createdAt: string;
  time: TimeEntry[];
  materials: MaterialEntry[];
}

export function estTotalCost(j: Job) {
  return j.estLabourHours * j.estLabourRate + j.estMaterialCost;
}
export function estMarginPct(j: Job) {
  if (!j.quotedRevenue) return 0;
  return ((j.quotedRevenue - estTotalCost(j)) / j.quotedRevenue) * 100;
}
export function actualLabourHours(j: Job) {
  return j.time.reduce((s, t) => s + t.hours, 0);
}
export function actualMaterialTotal(j: Job) {
  return j.actualMaterialCost + j.materials.reduce((s, m) => s + m.cost, 0);
}
export function actualTotalCost(j: Job) {
  return (
    actualLabourHours(j) * j.estLabourRate +
    actualMaterialTotal(j) +
    j.reworkCost +
    j.deliveryCost
  );
}
export function actualProfit(j: Job) {
  return j.quotedRevenue - actualTotalCost(j);
}
export function actualMarginPct(j: Job) {
  if (!j.quotedRevenue) return 0;
  return (actualProfit(j) / j.quotedRevenue) * 100;
}
export function marginTier(pct: number): "good" | "warn" | "bad" {
  if (pct >= 25) return "good";
  if (pct >= 10) return "warn";
  return "bad";
}
export function marginColorClass(pct: number) {
  const t = marginTier(pct);
  return t === "good"
    ? "bg-success text-success-foreground"
    : t === "warn"
      ? "bg-warning text-warning-foreground"
      : "bg-destructive text-destructive-foreground";
}
export function marginDotClass(pct: number) {
  const t = marginTier(pct);
  return t === "good" ? "bg-success" : t === "warn" ? "bg-warning" : "bg-destructive";
}

export function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);
}
