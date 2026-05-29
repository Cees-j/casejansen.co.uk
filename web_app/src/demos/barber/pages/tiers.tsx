import { useState } from "react";
import { useApp } from "@barber/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@barber/components/ui/card";
import { Button } from "@barber/components/ui/button";
import { Input } from "@barber/components/ui/input";
import { Label } from "@barber/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@barber/components/ui/dialog";
import { Check } from "lucide-react";
import type { Tier, TierId } from "@barber/types";

function TiersPage() {
  const { tiers, members, updateTier } = useApp();
  const [editing, setEditing] = useState<Tier | null>(null);

  const totals = tiers.map((t) => {
    const count = members.filter((m) => m.tier === t.id && m.status === "active").length;
    return { tier: t, count, mrr: count * t.price };
  });
  const projectedMrr = totals.reduce((s, x) => s + x.mrr, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tiers</h1>
          <p className="text-sm text-muted-foreground">Membership pricing & features</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Projected MRR</div>
          <div className="text-2xl font-semibold">£{projectedMrr.toLocaleString()}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {totals.map(({ tier, count, mrr }) => (
          <Card key={tier.id} className="relative">
            <CardHeader>
              <CardTitle className="capitalize text-lg">{tier.name}</CardTitle>
              <CardDescription>£{tier.price}/month</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <div className="text-sm pt-3 border-t border-border">
                <div className="flex justify-between"><span className="text-muted-foreground">Members</span><span className="font-medium">{count}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">MRR</span><span className="font-medium">£{mrr.toLocaleString()}</span></div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => setEditing(tier)}>Edit tier</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editing?.name}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>Monthly price (£)</Label>
                <Input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
              </div>
              <div><Label>Visit allowance (-1 for unlimited)</Label>
                <Input
                  type="number"
                  value={editing.visitAllowance ?? -1}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setEditing({ ...editing, visitAllowance: n === -1 ? null : n });
                  }}
                />
              </div>
              <div><Label>Retail discount (%)</Label>
                <Input type="number" value={editing.retailDiscount} onChange={(e) => setEditing({ ...editing, retailDiscount: Number(e.target.value) })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={() => {
              if (editing) updateTier(editing.id as TierId, editing);
              setEditing(null);
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default TiersPage;
