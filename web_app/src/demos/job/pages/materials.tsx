import { useState } from "react";
import { useStore, store } from "@job/lib/store";
import { formatCurrency } from "@job/lib/jobs";
import { toast } from "sonner";
import { Upload } from "lucide-react";

function Materials() {
  const { jobs } = useStore();
  const [jobId, setJobId] = useState(jobs[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [supplier, setSupplier] = useState("");
  const [cost, setCost] = useState("");
  const [receipt, setReceipt] = useState<string | undefined>();

  const handleFile = (f: File | undefined) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setReceipt(reader.result as string);
    reader.readAsDataURL(f);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobId || !description || !cost) return;
    store.addMaterial(jobId, {
      description,
      supplier,
      cost: Number(cost),
      receiptDataUrl: receipt,
    });
    toast.success("Material added");
    setDescription("");
    setSupplier("");
    setCost("");
    setReceipt(undefined);
  };

  const recent = jobs
    .flatMap((j) => j.materials.map((m) => ({ ...m, jobTitle: j.title })))
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 10);

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Materials</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Log purchases and assign them to a job.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={submit} className="rounded-xl border bg-card p-5 space-y-4">
          <h2 className="font-semibold">Add purchase</h2>
          <div className="space-y-1">
            <label className="text-sm">Job</label>
            <select
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              className="w-full border rounded-md px-3 py-2 bg-background"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full border rounded-md px-3 py-2 bg-background"
              placeholder="Oak boards, hinges, etc."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm">Supplier</label>
              <input
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full border rounded-md px-3 py-2 bg-background"
                placeholder="Timber Co"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm">Cost (£)</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                required
                className="w-full border rounded-md px-3 py-2 bg-background"
                placeholder="0"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm">Receipt</label>
            <label className="flex items-center gap-2 border rounded-md px-3 py-2 cursor-pointer hover:bg-secondary text-sm">
              <Upload className="size-4" />
              <span>{receipt ? "Receipt attached ✓" : "Upload image"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
            {receipt && (
              <img src={receipt} alt="receipt" className="mt-2 max-h-40 rounded border" />
            )}
          </div>
          <button className="w-full bg-primary text-primary-foreground rounded-md py-2.5 font-medium">
            Add material
          </button>
        </form>

        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold mb-3">Recent purchases</h2>
          {recent.length === 0 && (
            <div className="text-sm text-muted-foreground">Nothing logged yet.</div>
          )}
          <ul className="divide-y">
            {recent.map((m) => (
              <li key={m.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <div className="font-medium truncate">{m.description}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {m.jobTitle} · {m.supplier || "—"}
                  </div>
                </div>
                <div className="font-semibold">{formatCurrency(m.cost)}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Materials;
