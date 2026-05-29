import { useSyncExternalStore } from "react";
import type { Job, JobStatus, MaterialEntry, TimeEntry } from "./jobs";

const STORAGE_KEY = "jobmargin.v1";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function seedJobs(): Job[] {
  const now = new Date();
  const d = (daysAgo: number) =>
    new Date(now.getTime() - daysAgo * 86400000).toISOString();

  const mk = (j: Omit<Job, "id" | "createdAt" | "time" | "materials"> & {
    timeHours?: number;
    daysAgo?: number;
  }): Job => {
    const { timeHours = 0, daysAgo = 5, ...rest } = j;
    const time: TimeEntry[] = timeHours
      ? [{ id: uid(), hours: timeHours, date: d(daysAgo - 1), note: "Workshop log" }]
      : [];
    return {
      id: uid(),
      createdAt: d(daysAgo),
      time,
      materials: [],
      ...rest,
    };
  };

  return [
    mk({
      customer: "Henderson",
      title: "Henderson Kitchen Island",
      jobType: "Kitchen",
      status: "In Progress",
      quotedRevenue: 4800,
      estLabourHours: 60,
      estLabourRate: 35,
      estMaterialCost: 1200,
      actualMaterialCost: 1350,
      reworkCost: 0,
      deliveryCost: 80,
      timeHours: 52,
      daysAgo: 14,
    }),
    mk({
      customer: "Murphy",
      title: "Murphy Bookshelf",
      jobType: "Furniture",
      status: "Done",
      quotedRevenue: 1400,
      estLabourHours: 18,
      estLabourRate: 35,
      estMaterialCost: 320,
      actualMaterialCost: 310,
      reworkCost: 0,
      deliveryCost: 40,
      timeHours: 17,
      daysAgo: 22,
    }),
    // LOSS-MAKING
    mk({
      customer: "Grandview Hotel",
      title: "Hotel Illuminated Sign",
      jobType: "Signage",
      status: "In Progress",
      quotedRevenue: 3200,
      estLabourHours: 28,
      estLabourRate: 40,
      estMaterialCost: 950,
      actualMaterialCost: 1480,
      reworkCost: 380,
      deliveryCost: 220,
      timeHours: 46,
      daysAgo: 11,
    }),
    mk({
      customer: "Loom Cafe",
      title: "Cafe Oak Counter",
      jobType: "Joinery",
      status: "Invoiced",
      quotedRevenue: 5200,
      estLabourHours: 70,
      estLabourRate: 35,
      estMaterialCost: 1600,
      actualMaterialCost: 1550,
      reworkCost: 0,
      deliveryCost: 120,
      timeHours: 66,
      daysAgo: 40,
    }),
    mk({
      customer: "Patel",
      title: "Bespoke Wardrobe",
      jobType: "Furniture",
      status: "Quoted",
      quotedRevenue: 3600,
      estLabourHours: 44,
      estLabourRate: 35,
      estMaterialCost: 900,
      actualMaterialCost: 0,
      reworkCost: 0,
      deliveryCost: 0,
      daysAgo: 2,
    }),
    // LOSS-MAKING
    mk({
      customer: "Northside Studios",
      title: "Reception Desk",
      jobType: "Joinery",
      status: "In Progress",
      quotedRevenue: 2800,
      estLabourHours: 32,
      estLabourRate: 35,
      estMaterialCost: 700,
      actualMaterialCost: 980,
      reworkCost: 240,
      deliveryCost: 90,
      timeHours: 44,
      daysAgo: 9,
    }),
    mk({
      customer: "BrightAd Co",
      title: "Acrylic Logo Sign",
      jobType: "Signage",
      status: "Done",
      quotedRevenue: 950,
      estLabourHours: 8,
      estLabourRate: 40,
      estMaterialCost: 220,
      actualMaterialCost: 210,
      reworkCost: 0,
      deliveryCost: 25,
      timeHours: 7,
      daysAgo: 18,
    }),
    mk({
      customer: "Ellis Residence",
      title: "Staircase Joinery",
      jobType: "Joinery",
      status: "In Progress",
      quotedRevenue: 7200,
      estLabourHours: 95,
      estLabourRate: 35,
      estMaterialCost: 2100,
      actualMaterialCost: 2050,
      reworkCost: 0,
      deliveryCost: 180,
      timeHours: 78,
      daysAgo: 20,
    }),
    // LOSS-MAKING
    mk({
      customer: "Vine Antiques",
      title: "Display Cabinet",
      jobType: "Furniture",
      status: "Done",
      quotedRevenue: 1800,
      estLabourHours: 20,
      estLabourRate: 35,
      estMaterialCost: 480,
      actualMaterialCost: 720,
      reworkCost: 320,
      deliveryCost: 110,
      timeHours: 31,
      daysAgo: 27,
    }),
    mk({
      customer: "High Street Retail",
      title: "Shop Fascia Sign Batch",
      jobType: "Signage",
      status: "Invoiced",
      quotedRevenue: 6400,
      estLabourHours: 50,
      estLabourRate: 40,
      estMaterialCost: 1800,
      actualMaterialCost: 1720,
      reworkCost: 0,
      deliveryCost: 260,
      timeHours: 48,
      daysAgo: 35,
    }),
  ];
}

let state: { jobs: Job[] } = (() => {
  if (typeof window === "undefined") return { jobs: seedJobs() };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const s = { jobs: seedJobs() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {}
  return s;
})();

const listeners = new Set<() => void>();
function persist() {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }
}
function emit() {
  persist();
  listeners.forEach((l) => l());
}
function setState(updater: (s: typeof state) => typeof state) {
  state = updater(state);
  emit();
}

export const store = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get() {
    return state;
  },
  addJob(input: {
    customer: string;
    title: string;
    jobType: string;
    status?: JobStatus;
    quotedRevenue: number;
    estLabourHours: number;
    estLabourRate?: number;
    estMaterialCost: number;
  }) {
    const job: Job = {
      id: uid(),
      createdAt: new Date().toISOString(),
      customer: input.customer.trim(),
      title: input.title.trim(),
      jobType: input.jobType.trim(),
      status: input.status ?? "Quoted",
      quotedRevenue: input.quotedRevenue,
      estLabourHours: input.estLabourHours,
      estLabourRate: input.estLabourRate ?? 35,
      estMaterialCost: input.estMaterialCost,
      actualMaterialCost: 0,
      reworkCost: 0,
      deliveryCost: 0,
      time: [],
      materials: [],
    };
    setState((s) => ({ jobs: [job, ...s.jobs] }));
    return job.id;
  },
  updateJob(id: string, patch: Partial<Job>) {
    setState((s) => ({
      jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    }));
  },
  setStatus(id: string, status: JobStatus) {
    this.updateJob(id, { status });
  },
  addTime(id: string, hours: number, note?: string) {
    setState((s) => ({
      jobs: s.jobs.map((j) =>
        j.id === id
          ? {
              ...j,
              time: [
                ...j.time,
                { id: uid(), hours, note, date: new Date().toISOString() },
              ],
            }
          : j,
      ),
    }));
  },
  addMaterial(id: string, m: Omit<MaterialEntry, "id" | "date">) {
    setState((s) => ({
      jobs: s.jobs.map((j) =>
        j.id === id
          ? {
              ...j,
              materials: [
                ...j.materials,
                { id: uid(), date: new Date().toISOString(), ...m },
              ],
            }
          : j,
      ),
    }));
  },
  reset() {
    setState(() => ({ jobs: seedJobs() }));
  },
};

const serverSnap = { jobs: seedJobs() };
export function useStore() {
  return useSyncExternalStore(
    store.subscribe,
    () => state,
    () => serverSnap,
  );
}
