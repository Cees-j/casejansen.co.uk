import { useMemo, useState } from "react";
import { useApp } from "@barber/context/AppContext";
import { Card, CardContent } from "@barber/components/ui/card";
import { Input } from "@barber/components/ui/input";
import { Button } from "@barber/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@barber/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@barber/components/ui/dialog";
import { Label } from "@barber/components/ui/label";
import { format } from "date-fns";
import { Plus } from "lucide-react";

function VisitsPage() {
  const { visits, members, services, barbers, logVisit, getMemberById, getBarberById, getServiceById } = useApp();
  const [q, setQ] = useState("");
  const [barber, setBarber] = useState("all");
  const [service, setService] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ memberId: members[0]?.id ?? "", barberId: barbers[0].id, serviceId: services[0].id });

  const filtered = useMemo(() => {
    return [...visits]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .filter((v) => {
        if (barber !== "all" && v.barberId !== barber) return false;
        if (service !== "all" && v.serviceId !== service) return false;
        if (q) {
          const m = getMemberById(v.memberId);
          if (!m) return false;
          if (!`${m.firstName} ${m.lastName}`.toLowerCase().includes(q.toLowerCase())) return false;
        }
        return true;
      });
  }, [visits, q, barber, service, getMemberById]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Visits</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} records</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Manual visit</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Log a manual visit</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Member</Label>
                <Select value={form.memberId} onValueChange={(v) => setForm({ ...form, memberId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{members.map((m) => <SelectItem key={m.id} value={m.id}>{m.firstName} {m.lastName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Service</Label>
                <Select value={form.serviceId} onValueChange={(v) => setForm({ ...form, serviceId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{services.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Barber</Label>
                <Select value={form.barberId} onValueChange={(v) => setForm({ ...form, barberId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{barbers.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => { logVisit(form.memberId, form.barberId, form.serviceId); setOpen(false); }}>Log</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Input placeholder="Search member…" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 min-w-[200px]" />
            <Select value={barber} onValueChange={setBarber}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All barbers</SelectItem>
                {barbers.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={service} onValueChange={setService}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All services</SelectItem>
                {services.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-3 py-3 text-left">Member</th>
                  <th className="px-3 py-3 text-left">Service</th>
                  <th className="px-3 py-3 text-left">Barber</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && <tr><td colSpan={4} className="text-center py-12 text-muted-foreground">No visits match.</td></tr>}
                {filtered.slice(0, 200).map((v) => {
                  const m = getMemberById(v.memberId);
                  return (
                    <tr key={v.id} className="border-b border-border last:border-0 hover:bg-accent/50">
                      <td className="px-6 py-3 text-muted-foreground">{format(new Date(v.date), "d MMM yyyy, HH:mm")}</td>
                      <td className="px-3 py-3 font-medium">{m ? `${m.firstName} ${m.lastName}` : "—"}</td>
                      <td className="px-3 py-3">{getServiceById(v.serviceId)?.name}</td>
                      <td className="px-3 py-3 text-muted-foreground">{getBarberById(v.barberId)?.name}</td>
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

export default VisitsPage;
