import { useApp } from "@barber/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@barber/components/ui/card";
import { Button } from "@barber/components/ui/button";
import { StatusBadge } from "@barber/components/TierBadge";
import { format, isSameMonth, subMonths } from "date-fns";

function PaymentsPage() {
  const { payments, getMemberById, resolvePayment } = useApp();
  const sorted = [...payments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const months = Array.from({ length: 3 }).map((_, i) => {
    const d = subMonths(new Date(), i);
    const total = payments
      .filter((p) => p.status === "paid" && isSameMonth(new Date(p.date), d))
      .reduce((s, p) => s + p.amount, 0);
    return { label: format(d, "MMMM yyyy"), total };
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>

      <div className="grid sm:grid-cols-3 gap-4">
        {months.map((m) => (
          <Card key={m.label}>
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground">{m.label}</div>
              <div className="text-2xl font-semibold mt-1">£{m.total.toLocaleString()}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All payments</CardTitle>
          <CardDescription>{sorted.length} total</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-3 py-3 text-left">Member</th>
                  <th className="px-3 py-3 text-left">Amount</th>
                  <th className="px-3 py-3 text-left">Status</th>
                  <th className="px-3 py-3 text-right pr-6">Action</th>
                </tr>
              </thead>
              <tbody>
                {sorted.slice(0, 200).map((p) => {
                  const m = getMemberById(p.memberId);
                  const isFailed = p.status === "failed" && !p.resolved;
                  return (
                    <tr key={p.id} className={`border-b border-border last:border-0 ${isFailed ? "bg-destructive/5" : ""}`}>
                      <td className="px-6 py-3 text-muted-foreground">{format(new Date(p.date), "d MMM yyyy")}</td>
                      <td className="px-3 py-3 font-medium">{m ? `${m.firstName} ${m.lastName}` : "-"}</td>
                      <td className="px-3 py-3">£{p.amount}</td>
                      <td className="px-3 py-3"><StatusBadge status={p.status} /></td>
                      <td className="px-3 py-3 text-right pr-6">
                        {isFailed && (
                          <Button size="sm" variant="outline" onClick={() => resolvePayment(p.id)}>
                            Mark resolved
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PaymentsPage;
