import { Link, useParams } from "react-router-dom";
import { jobPath } from "@job/paths";
import { useStore, store } from "@job/lib/store";
import {
  actualLabourHours,
  actualMarginPct,
  actualMaterialTotal,
  actualProfit,
  actualTotalCost,
  estMarginPct,
  estTotalCost,
  formatCurrency,
  marginColorClass,
} from "@job/lib/jobs";
import { ArrowLeft, AlertTriangle } from "lucide-react";

function JobDetail() {
  const { jobId = "" } = useParams<{ jobId: string }>();
  const { jobs } = useStore();
  const job = jobs.find((j) => j.id === jobId);

  if (!job) {
    return (
      <div className="p-8">
        <p>Job not found.</p>
        <Link to={jobPath('/')} className="text-primary underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const ePct = estMarginPct(job);
  const aPct = actualMarginPct(job);
  const showWarn = ePct - aPct >= 15;

  const update = (patch: Partial<typeof job>) => store.updateJob(job.id, patch);

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to={jobPath('/')} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Back
        </Link>
        <select
          value={job.status}
          onChange={(e) => store.setStatus(job.id, e.target.value as typeof job.status)}
          className="text-sm border rounded-md px-3 py-1.5 bg-background"
        >
          {["Quoted", "In Progress", "Done", "Invoiced"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <header className="flex items-start justify-between gap-6 flex-wrap">
        <div>
          <div className="text-sm text-muted-foreground">{job.customer} · {job.jobType}</div>
          <h1 className="text-3xl font-semibold tracking-tight">{job.title}</h1>
        </div>
        <div
          className={`rounded-xl px-6 py-4 text-center min-w-[140px] ${marginColorClass(aPct)}`}
        >
          <div className="text-xs uppercase tracking-wider opacity-80">Live margin</div>
          <div className="text-4xl font-bold">{aPct.toFixed(1)}%</div>
          <div className="text-xs opacity-80 mt-1">{formatCurrency(actualProfit(job))}</div>
        </div>
      </header>

      {showWarn && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 text-destructive px-4 py-3 flex items-center gap-3">
          <AlertTriangle className="size-5 shrink-0" />
          <div className="text-sm">
            <strong>Warning:</strong> this job is becoming unprofitable — margin dropped{" "}
            {(ePct - aPct).toFixed(0)} pts below estimate.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Quote">
          <NumField label="Quoted revenue" value={job.quotedRevenue} onChange={(v) => update({ quotedRevenue: v })} prefix="£" />
          <NumField label="Estimated labour hours" value={job.estLabourHours} onChange={(v) => update({ estLabourHours: v })} />
          <NumField label="Labour rate / hr" value={job.estLabourRate} onChange={(v) => update({ estLabourRate: v })} prefix="£" />
          <NumField label="Estimated material cost" value={job.estMaterialCost} onChange={(v) => update({ estMaterialCost: v })} prefix="£" />
          <Stat label="Estimated total cost" value={formatCurrency(estTotalCost(job))} />
          <Stat label="Estimated margin" value={`${ePct.toFixed(1)}%`} />
        </Panel>

        <Panel title="Actual tracking">
          <Stat label="Actual labour hours" value={actualLabourHours(job).toFixed(1)} />
          <Stat label="Actual material spend" value={formatCurrency(actualMaterialTotal(job))} />
          <NumField label="Rework cost" value={job.reworkCost} onChange={(v) => update({ reworkCost: v })} prefix="£" />
          <NumField label="Delivery / extra cost" value={job.deliveryCost} onChange={(v) => update({ deliveryCost: v })} prefix="£" />
          <Stat label="Actual total cost" value={formatCurrency(actualTotalCost(job))} strong />
          <Stat label="Actual profit" value={formatCurrency(actualProfit(job))} strong />
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title={`Time entries (${job.time.length})`}>
          {job.time.length === 0 && <div className="text-sm text-muted-foreground">No hours logged yet.</div>}
          <ul className="divide-y">
            {job.time.map((t) => (
              <li key={t.id} className="py-2 flex justify-between text-sm">
                <span>{new Date(t.date).toLocaleDateString()}</span>
                <span className="text-muted-foreground">{t.note ?? "—"}</span>
                <span className="font-medium">{t.hours}h</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={`Materials (${job.materials.length})`}>
          {job.materials.length === 0 && <div className="text-sm text-muted-foreground">No materials logged yet.</div>}
          <ul className="divide-y">
            {job.materials.map((m) => (
              <li key={m.id} className="py-2 flex justify-between text-sm gap-3">
                <span className="truncate">{m.description}</span>
                <span className="text-muted-foreground truncate">{m.supplier}</span>
                <span className="font-medium">{formatCurrency(m.cost)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold tracking-tight mb-4">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
  prefix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1">
        {prefix && <span className="text-muted-foreground">{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
          className="w-28 text-right border rounded-md px-2 py-1 bg-background"
        />
      </div>
    </label>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-semibold" : ""}>{value}</span>
    </div>
  );
}

export default JobDetail;
