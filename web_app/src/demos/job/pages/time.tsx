import { useState } from "react";
import { useStore, store } from "@job/lib/store";
import { actualLabourHours } from "@job/lib/jobs";
import { Plus } from "lucide-react";
import { toast } from "sonner";

function TimeLog() {
  const { jobs } = useStore();
  const active = jobs.filter((j) => j.status === "In Progress" || j.status === "Quoted");
  const [jobId, setJobId] = useState<string>(active[0]?.id ?? jobs[0]?.id ?? "");
  const [note, setNote] = useState("");

  const add = (hours: number) => {
    if (!jobId) return;
    store.addTime(jobId, hours, note || undefined);
    setNote("");
    toast.success(`Logged ${hours}h`);
  };

  const job = jobs.find((j) => j.id === jobId);

  return (
    <div className="p-6 md:p-8 max-w-xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Log time</h1>
        <p className="text-muted-foreground text-sm mt-1">Quick taps for the workshop floor.</p>
      </header>

      <div className="space-y-2">
        <label className="text-sm font-medium">Job</label>
        <select
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="w-full border rounded-md px-3 py-3 bg-background text-base"
        >
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.customer}
            </option>
          ))}
        </select>
      </div>

      {job && (
        <div className="rounded-xl bg-card border p-4">
          <div className="text-xs text-muted-foreground">Hours logged so far</div>
          <div className="text-3xl font-semibold">{actualLabourHours(job).toFixed(1)}h</div>
          <div className="text-xs text-muted-foreground mt-1">
            of {job.estLabourHours}h estimated
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">Note (optional)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What did you work on?"
          className="w-full border rounded-md px-3 py-3 bg-background"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => add(1)}
          className="rounded-xl bg-primary text-primary-foreground py-6 text-xl font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <Plus className="size-5" /> 1 hour
        </button>
        <button
          onClick={() => add(0.5)}
          className="rounded-xl bg-secondary text-secondary-foreground py-6 text-xl font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <Plus className="size-5" /> 30 min
        </button>
      </div>

      {job && job.time.length > 0 && (
        <div className="rounded-xl bg-card border p-4">
          <h3 className="text-sm font-semibold mb-2">Recent entries</h3>
          <ul className="divide-y text-sm">
            {job.time.slice(-5).reverse().map((t) => (
              <li key={t.id} className="py-2 flex justify-between">
                <span>{new Date(t.date).toLocaleString()}</span>
                <span className="font-medium">{t.hours}h</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default TimeLog;
