import { useApp } from "@barber/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@barber/components/ui/card";
import { Input } from "@barber/components/ui/input";
import { Label } from "@barber/components/ui/label";
import { Switch } from "@barber/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@barber/components/ui/select";
import { Button } from "@barber/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

function SettingsPage() {
  const { settings, updateSettings } = useApp();
  const [draft, setDraft] = useState(settings);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <Card>
        <CardHeader><CardTitle className="text-base">Shop</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Shop name</Label>
            <Input value={draft.shopName} onChange={(e) => setDraft({ ...draft, shopName: e.target.value })} />
          </div>
          <div><Label>Address</Label>
            <Input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
          </div>
          <div><Label>Billing cycle</Label>
            <Select value={draft.billingCycle} onValueChange={(v) => setDraft({ ...draft, billingCycle: v as "monthly" | "annual" })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="annual">Annual</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {[
            { k: "notifyFailedPayments" as const, label: "Failed payments" },
            { k: "notifyExpiring" as const, label: "Expiring memberships" },
            { k: "notifySignups" as const, label: "New sign-ups" },
          ].map((row) => (
            <div key={row.k} className="flex items-center justify-between">
              <Label>{row.label}</Label>
              <Switch checked={draft[row.k]} onCheckedChange={(v) => setDraft({ ...draft, [row.k]: v })} />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => { updateSettings(draft); toast.success("Settings saved"); }}>Save changes</Button>
      </div>
    </div>
  );
}

export default SettingsPage;
