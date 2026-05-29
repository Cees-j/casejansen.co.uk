import { useApp } from "@barber/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@barber/components/ui/card";
import { InitialsAvatar } from "@barber/components/Avatar";
import { isSameMonth } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";

function BarbersPage() {
  const { barbers, visits } = useApp();
  const thisMonth = new Date();

  const stats = barbers.map((b) => {
    const monthly = visits.filter((v) => v.barberId === b.id && isSameMonth(new Date(v.date), thisMonth)).length;
    const total = visits.filter((v) => v.barberId === b.id).length;
    return { ...b, monthly, total };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Barbers</h1>
        <p className="text-sm text-muted-foreground">{barbers.length} on the team</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((b) => (
          <Card key={b.id}>
            <CardContent className="pt-6 flex items-center gap-4">
              <InitialsAvatar name={b.name} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{b.name}</div>
                <div className="text-xs text-muted-foreground">{b.speciality}</div>
                <div className="text-sm mt-2">
                  <span className="font-medium">{b.monthly}</span>{" "}
                  <span className="text-muted-foreground">visits this month</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Visits this month</CardTitle>
          <CardDescription>By barber</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="monthly" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default BarbersPage;
