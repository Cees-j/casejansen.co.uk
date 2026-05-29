import { Link } from "react-router-dom";
import { barberPath } from "@barber/paths";
import { useApp } from "@barber/context/AppContext";
import { useFakeLoading } from "@barber/hooks/useFakeLoading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@barber/components/ui/card";
import { Skeleton } from "@barber/components/ui/skeleton";
import { InitialsAvatar } from "@barber/components/Avatar";
import { TierBadge, StatusBadge } from "@barber/components/TierBadge";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Users, TrendingDown, PoundSterling, CalendarCheck, AlertTriangle } from "lucide-react";
import { format, startOfMonth, subMonths, isSameMonth, isSameDay } from "date-fns";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: typeof Users;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">{label}</div>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="mt-2 text-2xl font-semibold">{value}</div>
        {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const loading = useFakeLoading();
  const { members, visits, payments, tiers, getTierById, getMemberById, getBarberById } = useApp();

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  const activeMembers = members.filter((m) => m.status === "active");
  const mrr = activeMembers.reduce((sum, m) => sum + getTierById(m.tier).price, 0);
  const cancelledThisMonth = members.filter(
    (m) =>
      m.status === "cancelled" &&
      m.cancelledAt &&
      isSameMonth(new Date(m.cancelledAt), new Date())
  ).length;
  const churn = members.length
    ? ((cancelledThisMonth / members.length) * 100).toFixed(1)
    : "0";
  const today = new Date();
  const todaysVisits = visits
    .filter((v) => isSameDay(new Date(v.date), today))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const tierBreakdown = tiers.map((t) => ({
    name: t.name,
    value: members.filter((m) => m.tier === t.id && m.status === "active").length,
  }));
  const tierColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];

  // Revenue trend last 12 months (from payments)
  const revTrend = Array.from({ length: 12 }).map((_, i) => {
    const month = startOfMonth(subMonths(new Date(), 11 - i));
    const total = payments
      .filter((p) => p.status === "paid" && isSameMonth(new Date(p.date), month))
      .reduce((s, p) => s + p.amount, 0);
    return { month: format(month, "MMM"), revenue: total };
  });

  const recentSignups = [...members]
    .sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime())
    .slice(0, 5);

  const failedPayments = payments.filter((p) => p.status === "failed" && !p.resolved);
  const usedUp = members.filter((m) => m.status === "active" && m.remainingVisits === 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          {format(new Date(), "EEEE, d MMMM yyyy")}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active members" value={String(activeMembers.length)} icon={Users} hint={`${members.length} total`} />
        <StatCard label="MRR" value={`£${mrr.toLocaleString()}`} icon={PoundSterling} hint="Recurring revenue" />
        <StatCard label="Churn this month" value={`${churn}%`} icon={TrendingDown} hint={`${cancelledThisMonth} cancelled`} />
        <StatCard label="Visits today" value={String(todaysVisits.length)} icon={CalendarCheck} hint="Scheduled & logged" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue trend</CardTitle>
            <CardDescription>Last 12 months of paid receipts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tier breakdown</CardTitle>
            <CardDescription>Active members per tier</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={tierBreakdown} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                    {tierBreakdown.map((_, i) => <Cell key={i} fill={tierColors[i]} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2 text-center text-xs">
              {tierBreakdown.map((t, i) => (
                <div key={t.name}>
                  <div className="inline-block h-2 w-2 rounded-full mr-1" style={{ background: tierColors[i] }} />
                  {t.name} · <span className="font-medium">{t.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's schedule</CardTitle>
            <CardDescription>{todaysVisits.length} visits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {todaysVisits.length === 0 && (
              <p className="text-sm text-muted-foreground">No visits scheduled today.</p>
            )}
            {todaysVisits.map((v) => {
              const m = getMemberById(v.memberId);
              const b = getBarberById(v.barberId);
              if (!m) return null;
              return (
                <Link
                  key={v.id}
                  to={barberPath(`/members/${m.id}`)}
                  className="flex items-center gap-3 rounded-md border border-border p-3 hover:bg-accent transition"
                >
                  <div className="text-xs font-mono text-muted-foreground w-12">
                    {format(new Date(v.date), "HH:mm")}
                  </div>
                  <InitialsAvatar name={`${m.firstName} ${m.lastName}`} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {m.firstName} {m.lastName}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      with {b?.name ?? "—"}
                    </div>
                  </div>
                  <TierBadge tier={m.tier} />
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent sign-ups</CardTitle>
            <CardDescription>Latest 5 members</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentSignups.map((m) => (
              <Link
                key={m.id}
                to={barberPath(`/members/${m.id}`)}
                className="flex items-center gap-3 rounded-md p-2 hover:bg-accent transition"
              >
                <InitialsAvatar name={`${m.firstName} ${m.lastName}`} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {m.firstName} {m.lastName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {format(new Date(m.joinDate), "d MMM yyyy")}
                  </div>
                </div>
                <StatusBadge status={m.status} />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Alerts
          </CardTitle>
          <CardDescription>Items that need attention</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-md border border-border p-4">
            <div className="text-sm font-medium">Failed payments</div>
            <div className="text-2xl font-semibold mt-1">{failedPayments.length}</div>
            <Link to={barberPath('/payments')} className="text-xs text-primary hover:underline mt-2 inline-block">
              Review payments →
            </Link>
          </div>
          <div className="rounded-md border border-border p-4">
            <div className="text-sm font-medium">Members at 0 visits</div>
            <div className="text-2xl font-semibold mt-1">{usedUp.length}</div>
            <Link to={barberPath('/members')} className="text-xs text-primary hover:underline mt-2 inline-block">
              View members →
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Dashboard;
