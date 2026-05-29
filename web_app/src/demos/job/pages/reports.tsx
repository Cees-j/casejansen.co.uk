// @ts-nocheck
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "@job/lib/store";
import {
  actualMarginPct,
  actualProfit,
  actualTotalCost,
  estMarginPct,
  estTotalCost,
  formatCurrency,
} from "@job/lib/jobs";

function Reports() {
  const { jobs } = useStore();

  const marginData = useMemo(
    () =>
      jobs.map((j) => ({
        name: j.title.length > 14 ? j.title.slice(0, 14) + "…" : j.title,
        estimated: +estMarginPct(j).toFixed(1),
        actual: +actualMarginPct(j).toFixed(1),
      })),
    [jobs],
  );

  const byType = useMemo(() => {
    const m = new Map<string, { sum: number; n: number; profit: number }>();
    jobs.forEach((j) => {
      const c = m.get(j.jobType) ?? { sum: 0, n: 0, profit: 0 };
      c.sum += actualMarginPct(j);
      c.n += 1;
      c.profit += actualProfit(j);
      m.set(j.jobType, c);
    });
    return [...m.entries()]
      .map(([type, v]) => ({ type, margin: +(v.sum / v.n).toFixed(1), profit: v.profit }))
      .sort((a, b) => b.margin - a.margin);
  }, [jobs]);

  const worstCustomers = useMemo(() => {
    const m = new Map<string, number>();
    jobs.forEach((j) => {
      m.set(j.customer, (m.get(j.customer) ?? 0) + actualProfit(j));
    });
    return [...m.entries()]
      .map(([customer, profit]) => ({ customer, profit }))
      .sort((a, b) => a.profit - b.profit)
      .slice(0, 5);
  }, [jobs]);

  const overruns = useMemo(
    () =>
      jobs
        .map((j) => ({
          name: j.title.length > 18 ? j.title.slice(0, 18) + "…" : j.title,
          overrun: +(actualTotalCost(j) - estTotalCost(j)).toFixed(0),
        }))
        .sort((a, b) => b.overrun - a.overrun)
        .slice(0, 6),
    [jobs],
  );

  const monthly = useMemo(() => {
    const buckets = new Map<string, { profit: number; loss: number }>();
    jobs.forEach((j) => {
      const d = new Date(j.createdAt);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const b = buckets.get(k) ?? { profit: 0, loss: 0 };
      const p = actualProfit(j);
      if (p >= 0) b.profit += p;
      else b.loss += Math.abs(p);
      buckets.set(k, b);
    });
    return [...buckets.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => ({ month, ...v, leakage: v.loss }));
  }, [jobs]);

  return (
    <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Reports</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Where the money actually went.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartPanel title="Estimated vs actual margin by job">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={marginData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} unit="%" />
              <Tooltip />
              <Legend />
              <Bar dataKey="estimated" fill="var(--color-chart-4)" />
              <Bar dataKey="actual" fill="var(--color-chart-1)" />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Most profitable job types (avg margin %)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byType}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="type" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} unit="%" />
              <Tooltip />
              <Bar dataKey="margin">
                {byType.map((d, i) => (
                  <Cell
                    key={i}
                    fill={
                      d.margin >= 25
                        ? "var(--color-success)"
                        : d.margin >= 10
                          ? "var(--color-warning)"
                          : "var(--color-destructive)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Jobs with highest overruns (£)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={overruns} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="overrun" fill="var(--color-chart-3)" />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Monthly profit leakage">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
              <Line type="monotone" dataKey="profit" stroke="var(--color-success)" strokeWidth={2} />
              <Line type="monotone" dataKey="leakage" stroke="var(--color-destructive)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold mb-3">Least profitable customers</h2>
        <ul className="divide-y">
          {worstCustomers.map((c) => (
            <li key={c.customer} className="py-2 flex justify-between text-sm">
              <span>{c.customer}</span>
              <span
                className={
                  c.profit < 0 ? "text-destructive font-semibold" : "text-foreground"
                }
              >
                {formatCurrency(c.profit)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h3 className="font-semibold mb-3">{title}</h3>
      {children}
    </div>
  );
}

export default Reports;
