import { Link, useNavigate } from "react-router-dom";
import { barberPath } from "@barber/paths";
import { useMemo, useState } from "react";
import { useApp } from "@barber/context/AppContext";
import { useFakeLoading } from "@barber/hooks/useFakeLoading";
import { Card, CardContent } from "@barber/components/ui/card";
import { Skeleton } from "@barber/components/ui/skeleton";
import { Input } from "@barber/components/ui/input";
import { Button } from "@barber/components/ui/button";
import { Checkbox } from "@barber/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@barber/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@barber/components/ui/sheet";
import { TierBadge, StatusBadge } from "@barber/components/TierBadge";
import { InitialsAvatar } from "@barber/components/Avatar";
import type { Member, TierId, MemberStatus } from "@barber/types";
import { Download, UserPlus, Search } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

function MembersPage() {
  const loading = useFakeLoading();
  const { members, barbers, setMemberStatus, changeTier, getBarberById } = useApp();
  const [q, setQ] = useState("");
  const [tier, setTier] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [barberFilter, setBarberFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openMember, setOpenMember] = useState<Member | null>(null);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    return members.filter((m) => {
      if (tier !== "all" && m.tier !== tier) return false;
      if (status !== "all" && m.status !== status) return false;
      if (barberFilter !== "all" && m.preferredBarberId !== barberFilter) return false;
      if (q) {
        const t = q.toLowerCase();
        if (
          !`${m.firstName} ${m.lastName}`.toLowerCase().includes(t) &&
          !m.email.toLowerCase().includes(t) &&
          !m.phone.includes(t)
        )
          return false;
      }
      return true;
    });
  }, [members, q, tier, status, barberFilter]);

  const toggle = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const exportCsv = () => {
    const header = "First,Last,Email,Phone,Tier,Status,Join Date,Remaining Visits";
    const rows = filtered.map(
      (m) =>
        `${m.firstName},${m.lastName},${m.email},${m.phone},${m.tier},${m.status},${m.joinDate},${m.remainingVisits}`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `members-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const bulk = (fn: (id: string) => void, label: string) => {
    selected.forEach(fn);
    toast.success(`${selected.size} member(s) ${label}`);
    setSelected(new Set());
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} of {members.length}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCsv}>
            <Download className="h-4 w-4 mr-2" /> Export CSV
          </Button>
          <Button onClick={() => navigate(barberPath('/members/new'))}>
            <UserPlus className="h-4 w-4 mr-2" /> Add Member
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, phone…"
                className="pl-9"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <Select value={tier} onValueChange={setTier}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All tiers</SelectItem>
                <SelectItem value="bronze">Bronze</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={barberFilter} onValueChange={setBarberFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All barbers</SelectItem>
                {barbers.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selected.size > 0 && (
            <div className="flex items-center gap-2 p-2 bg-accent rounded-md">
              <span className="text-sm font-medium">{selected.size} selected</span>
              <Select onValueChange={(v) => bulk((id) => changeTier(id, v as TierId), `moved to ${v}`)}>
                <SelectTrigger className="w-[160px] h-8"><SelectValue placeholder="Change tier" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bronze">Bronze</SelectItem>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="outline" onClick={() => bulk((id) => setMemberStatus(id, "paused" as MemberStatus), "paused")}>
                Pause
              </Button>
              <Button size="sm" variant="outline" onClick={() => bulk((id) => setMemberStatus(id, "cancelled" as MemberStatus), "cancelled")}>
                Cancel
              </Button>
            </div>
          )}

          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left w-8"></th>
                  <th className="px-3 py-3 text-left">Member</th>
                  <th className="px-3 py-3 text-left">Tier</th>
                  <th className="px-3 py-3 text-left">Status</th>
                  <th className="px-3 py-3 text-left">Barber</th>
                  <th className="px-3 py-3 text-left">Joined</th>
                  <th className="px-3 py-3 text-left">Visits left</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">No members match your filters.</td></tr>
                )}
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => setOpenMember(m)}
                    className="border-b border-border last:border-0 hover:bg-accent/50 cursor-pointer transition"
                  >
                    <td className="px-6 py-3" onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={selected.has(m.id)} onCheckedChange={() => toggle(m.id)} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <InitialsAvatar name={`${m.firstName} ${m.lastName}`} size="sm" />
                        <div>
                          <div className="font-medium">{m.firstName} {m.lastName}</div>
                          <div className="text-xs text-muted-foreground">{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3"><TierBadge tier={m.tier} /></td>
                    <td className="px-3 py-3"><StatusBadge status={m.status} /></td>
                    <td className="px-3 py-3 text-muted-foreground">{getBarberById(m.preferredBarberId)?.name ?? "—"}</td>
                    <td className="px-3 py-3 text-muted-foreground">{format(new Date(m.joinDate), "d MMM yyyy")}</td>
                    <td className="px-3 py-3">{m.remainingVisits === -1 ? "∞" : m.remainingVisits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Sheet open={!!openMember} onOpenChange={(o) => !o && setOpenMember(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {openMember && (
            <>
              <SheetHeader>
                <SheetTitle>{openMember.firstName} {openMember.lastName}</SheetTitle>
                <SheetDescription>{openMember.email}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-6 px-4">
                <div className="flex items-center gap-3">
                  <InitialsAvatar name={`${openMember.firstName} ${openMember.lastName}`} size="lg" />
                  <div className="flex flex-col gap-1">
                    <TierBadge tier={openMember.tier} />
                    <StatusBadge status={openMember.status} />
                  </div>
                </div>
                <div className="text-sm space-y-1">
                  <div><span className="text-muted-foreground">Phone:</span> {openMember.phone}</div>
                  <div><span className="text-muted-foreground">Joined:</span> {format(new Date(openMember.joinDate), "d MMM yyyy")}</div>
                  <div><span className="text-muted-foreground">Visits left:</span> {openMember.remainingVisits === -1 ? "Unlimited" : openMember.remainingVisits}</div>
                </div>
                <Link
                  to={barberPath(`/members/${openMember.id}`)}
                  className="block text-center w-full bg-primary text-primary-foreground rounded-md py-2 text-sm font-medium hover:bg-primary/90"
                >
                  View full profile →
                </Link>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default MembersPage;
