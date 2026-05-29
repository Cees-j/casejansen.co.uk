import { useNavigate } from "react-router-dom";
import { jobPath } from "@job/paths";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useStore, store } from "@job/lib/store";
import {
  actualMarginPct,
  estMarginPct,
  formatCurrency,
  marginColorClass,
  marginDotClass,
  type Job,
  type JobStatus,
} from "@job/lib/jobs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@job/components/ui/dialog";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Briefcase,
  PoundSterling,
  Target,
  Plus,
} from "lucide-react";

const COLUMNS: JobStatus[] = ["Quoted", "In Progress", "Done", "Invoiced"];

const JOB_TYPES = ["Kitchen", "Furniture", "Signage", "Joinery"];

function Dashboard() {
  const { jobs } = useStore();
  const navigate = useNavigate();
  const [dragId, setDragId] = useState<string | null>(null);
  const [showNewJob, setShowNewJob] = useState(false);

  const stats = useMemo(() => {
    const now = new Date();
    const monthJobs = jobs.filter((j) => {
      const d = new Date(j.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const revenue = monthJobs.reduce((s, j) => s + j.quotedRevenue, 0);
    const avgMargin =
      jobs.length === 0
        ? 0
        : jobs.reduce((s, j) => s + actualMarginPct(j), 0) / jobs.length;
    const losing = jobs.filter((j) => actualMarginPct(j) < 10).length;

    const byType = new Map<string, { sum: number; n: number }>();
    jobs.forEach((j) => {
      const t = byType.get(j.jobType) ?? { sum: 0, n: 0 };
      t.sum += actualMarginPct(j);
      t.n += 1;
      byType.set(j.jobType, t);
    });
    const ranked = [...byType.entries()].map(([type, v]) => ({
      type,
      avg: v.sum / v.n,
    }));
    ranked.sort((a, b) => b.avg - a.avg);
    return {
      monthCount: monthJobs.length,
      revenue,
      avgMargin,
      losing,
      best: ranked[0],
      worst: ranked[ranked.length - 1],
    };
  }, [jobs]);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto">
      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Live profit on every job. Drag cards to update status.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowNewJob(true)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="size-4" />
            New job
          </button>
          <button
            type="button"
            onClick={() => store.reset()}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Reset demo data
          </button>
        </div>
      </header>

      <Dialog open={showNewJob} onOpenChange={setShowNewJob}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New job</DialogTitle>
            <DialogDescription>
              Add a job to your board. It starts in the Quoted column.
            </DialogDescription>
          </DialogHeader>
          {showNewJob && (
            <NewJobForm
              onCancel={() => setShowNewJob(false)}
              onCreated={(id) => {
                setShowNewJob(false);
                toast.success("Job created");
                navigate(jobPath(`/jobs/${id}`));
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <KpiCard icon={Briefcase} label="Jobs this month" value={String(stats.monthCount)} />
        <KpiCard
          icon={PoundSterling}
          label="Revenue this month"
          value={formatCurrency(stats.revenue)}
        />
        <KpiCard
          icon={Target}
          label="Avg margin"
          value={`${stats.avgMargin.toFixed(1)}%`}
          tone={stats.avgMargin >= 20 ? "good" : stats.avgMargin >= 10 ? "warn" : "bad"}
        />
        <KpiCard
          icon={AlertTriangle}
          label="Jobs losing money"
          value={String(stats.losing)}
          tone={stats.losing > 0 ? "bad" : "good"}
        />
        <KpiCard
          icon={TrendingUp}
          label="Best job type"
          value={stats.best ? stats.best.type : "—"}
          sub={stats.best ? `${stats.best.avg.toFixed(0)}% avg` : undefined}
          tone="good"
        />
        <KpiCard
          icon={TrendingDown}
          label="Worst job type"
          value={stats.worst ? stats.worst.type : "—"}
          sub={stats.worst ? `${stats.worst.avg.toFixed(0)}% avg` : undefined}
          tone="bad"
        />
      </section>

      <section>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const colJobs = jobs.filter((j) => j.status === col);
            return (
              <div
                key={col}
                className="rounded-xl bg-card border p-3 min-h-[400px] flex flex-col"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragId) {
                    store.setStatus(dragId, col);
                    setDragId(null);
                  }
                }}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="text-sm font-semibold tracking-tight">{col}</h3>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {colJobs.length}
                  </span>
                </div>
                <div className="space-y-2 flex-1">
                  {colJobs.map((j) => (
                    <JobCard
                      key={j.id}
                      job={j}
                      onDragStart={() => setDragId(j.id)}
                      onClick={() =>
                        navigate(jobPath(`/jobs/${j.id}`))
                      }
                    />
                  ))}
                  {colJobs.length === 0 && (
                    <div className="text-xs text-muted-foreground text-center py-8 border border-dashed rounded-md">
                      Drop jobs here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function NewJobForm({
  onCreated,
  onCancel,
}: {
  onCreated: (id: string) => void;
  onCancel: () => void;
}) {
  const [customer, setCustomer] = useState("");
  const [title, setTitle] = useState("");
  const [jobType, setJobType] = useState(JOB_TYPES[0]);
  const [quotedRevenue, setQuotedRevenue] = useState("");
  const [estLabourHours, setEstLabourHours] = useState("");
  const [estLabourRate, setEstLabourRate] = useState("35");
  const [estMaterialCost, setEstMaterialCost] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.trim() || !title.trim()) return;
    const id = store.addJob({
      customer,
      title,
      jobType,
      quotedRevenue: Number(quotedRevenue) || 0,
      estLabourHours: Number(estLabourHours) || 0,
      estLabourRate: Number(estLabourRate) || 35,
      estMaterialCost: Number(estMaterialCost) || 0,
    });
    onCreated(id);
  };

  return (
    <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field label="Customer" required>
        <input
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          required
          className="w-full border rounded-md px-3 py-2 bg-background text-sm"
          placeholder="e.g. Henderson"
        />
      </Field>
      <Field label="Job title" required>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full border rounded-md px-3 py-2 bg-background text-sm"
          placeholder="e.g. Kitchen island"
        />
      </Field>
      <Field label="Job type">
        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="w-full border rounded-md px-3 py-2 bg-background text-sm"
        >
          {JOB_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Quoted revenue (£)">
        <input
          type="number"
          min={0}
          value={quotedRevenue}
          onChange={(e) => setQuotedRevenue(e.target.value)}
          className="w-full border rounded-md px-3 py-2 bg-background text-sm"
        />
      </Field>
      <Field label="Est. labour hours">
        <input
          type="number"
          min={0}
          step={0.5}
          value={estLabourHours}
          onChange={(e) => setEstLabourHours(e.target.value)}
          className="w-full border rounded-md px-3 py-2 bg-background text-sm"
        />
      </Field>
      <Field label="Labour rate / hr (£)">
        <input
          type="number"
          min={0}
          value={estLabourRate}
          onChange={(e) => setEstLabourRate(e.target.value)}
          className="w-full border rounded-md px-3 py-2 bg-background text-sm"
        />
      </Field>
      <Field label="Est. material cost (£)" className="sm:col-span-2">
        <input
          type="number"
          min={0}
          value={estMaterialCost}
          onChange={(e) => setEstMaterialCost(e.target.value)}
          className="w-full border rounded-md px-3 py-2 bg-background text-sm"
        />
      </Field>
      <DialogFooter className="sm:col-span-2 gap-2 sm:gap-0">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Create job
        </button>
      </DialogFooter>
    </form>
  );
}

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={["space-y-1", className].filter(Boolean).join(" ")}>
      <label className="text-sm text-muted-foreground">
        {label}
        {required && " *"}
      </label>
      {children}
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: typeof Briefcase;
  label: string;
  value: string;
  sub?: string;
  tone?: "good" | "warn" | "bad";
}) {
  const toneColor =
    tone === "good"
      ? "text-success"
      : tone === "warn"
        ? "text-warning"
        : tone === "bad"
          ? "text-destructive"
          : "text-foreground";
  return (
    <div className="rounded-xl bg-card border p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <Icon className={`size-4 ${toneColor}`} />
      </div>
      <div className={`text-xl font-semibold tracking-tight ${toneColor}`}>{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function JobCard({
  job,
  onClick,
  onDragStart,
}: {
  job: Job;
  onClick: () => void;
  onDragStart: () => void;
}) {
  const aPct = actualMarginPct(job);
  const ePct = estMarginPct(job);
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      className="group bg-background hover:border-primary/50 border rounded-lg p-3 cursor-pointer transition-shadow hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground truncate">{job.customer}</div>
          <div className="text-sm font-medium truncate">{job.title}</div>
        </div>
        <span className={`size-2.5 rounded-full mt-1 shrink-0 ${marginDotClass(aPct)}`} />
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{formatCurrency(job.quotedRevenue)}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">est {ePct.toFixed(0)}%</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${marginColorClass(aPct)}`}
          >
            {aPct.toFixed(0)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
