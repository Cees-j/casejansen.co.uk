import { useState, useMemo } from "react";
import { useApp } from "@barber/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@barber/components/ui/card";
import { Input } from "@barber/components/ui/input";
import { Label } from "@barber/components/ui/label";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
} from "recharts";
import { format, startOfMonth, subMonths, isSameMonth, isWithinInterval } from "date-fns";

function ReportsPage() {
  const { members, visits, payments, tiers, getTierById, getMemberById, getBarberById } = useApp();
  const [from, setFrom] = useState(format(subMonths(new Date(), 6), "yyyy-MM-dd"));
  const [to, setTo] = useState(format(new Date(), "yyyy-MM-dd"));

  const range = { start: new Date(from), end: new Date(to) };

  const visitsInRange = useMemo(
    () => visits.filter((v) => isWithinInterval(new Date(v.date), range)),
    [visits, from, to]
  );

  const revenueByTier = tiers.map((t) => {
    const total = members
      .filter((m) => m.tier === t.id && m.status === "active")
      .reduce((s, m) => s + getTierById(m.tier).price, 0);
    return { tier: t.name, revenue: total };
  });

  const visitsPerMonth = Array.from({ length: 12 }).map((_, i) => {
    const month = startOfMonth(subMonths(new Date(), 11 - i));
    const total = visits.filter((v) => isSameMonth(new Date(v.date), month)).length;
    return { month: format(month, "MMM"), visits: total };
  });

  const topMembers = useMemo(() => {
    const map = new Map<string, number>();
    visitsInRange.forEach((v) => map.set(v.memberId, (map.get(v.memberId) ?? 0) + 1));
    return [...map.entries()]
      .map(([id, count]) => ({ member: getMemberById(id), count }))
      .filter((x) => x.member)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [visitsInRange, getMemberById]);

  const barberProductivity = useMemo(() => {
    const ids = [...new Set(visitsInRange.map((v) => v.barberId))];
    return ids.map((id) => ({
      name: getBarberById(id)?.name ?? "-",
      visits: visitsInRange.filter((v) => v.barberId === id).length,
    })).sort((a, b) => b.visits - a.visits);
  }, [visitsInRange, getBarberById]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground">Analytics across your shop</p>
        </div>
        <div className="flex gap-2 items-end">
          <div><Label className="text-xs">From</Label><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
          <div><Label className="text-xs">To</Label><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Revenue by tier</CardTitle><CardDescription>Active MRR</CardDescription></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByTier}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="tier" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="revenue" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Visits per month</CardTitle><CardDescription>Last 12 months</CardDescription></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={visitsPerMonth}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="visits" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Top 10 members</CardTitle><CardDescription>By visit frequency in range</CardDescription></CardHeader>
          <CardContent className="space-y-2">
            {topMembers.length === 0 && <p className="text-sm text-muted-foreground">No visits in selected range.</p>}
            {topMembers.map((x, i) => (
              <div key={x.member!.id} className="flex justify-between text-sm border-b border-border pb-2 last:border-0">
                <span>{i + 1}. {x.member!.firstName} {x.member!.lastName}</span>
                <span className="font-medium">{x.count} visits</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Barber productivity</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground"><tr><th className="text-left py-2">Barber</th><th className="text-right py-2">Visits</th></tr></thead>
              <tbody>
                {barberProductivity.map((b) => (
                  <tr key={b.name} className="border-t border-border"><td className="py-2">{b.name}</td><td className="py-2 text-right font-medium">{b.visits}</td></tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
      <p className="text-xs text-muted-foreground">
        Total payments processed: £{payments.filter(p => p.status === "paid").reduce((s,p)=>s+p.amount,0).toLocaleString()}
      </p>
    </div>
  );
}

export default ReportsPage;
