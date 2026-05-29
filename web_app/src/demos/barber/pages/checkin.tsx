import { Link, useNavigate } from "react-router-dom";
import { barberPath } from "@barber/paths";
import { useState } from "react";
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
import { TierBadge } from "@barber/components/TierBadge";
import { InitialsAvatar } from "@barber/components/Avatar";
import { AlertCircle, Search, UserPlus } from "lucide-react";
import { format } from "date-fns";

function CheckIn() {
  const { members, visits, services, barbers, logVisit, getTierById } = useApp();
  const [q, setQ] = useState("");
  const [serviceId, setServiceId] = useState(services[0].id);
  const [barberId, setBarberId] = useState(barbers[0].id);
  const navigate = useNavigate();

  const matches = q.trim().length === 0
    ? []
    : members.filter((m) =>
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q.toLowerCase()) ||
        m.phone.includes(q)
      ).slice(0, 5);

  const exact = matches.length === 1 ? matches[0] : null;
  const lastVisit = exact
    ? visits.filter((v) => v.memberId === exact.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Check-in</h1>
        <p className="text-sm text-muted-foreground">Search a member to log their visit.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              autoFocus
              placeholder="Member name or phone…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-12 h-14 text-lg"
            />
          </div>
        </CardContent>
      </Card>

      {q.trim().length > 0 && matches.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-center space-y-3">
            <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground" />
            <div>
              <div className="font-medium">No member found for "{q}"</div>
              <p className="text-sm text-muted-foreground">Try another name or add this person as a new member.</p>
            </div>
            <Button onClick={() => navigate(barberPath('/members/new'))}>
              <UserPlus className="h-4 w-4 mr-2" /> Add new member
            </Button>
          </CardContent>
        </Card>
      )}

      {matches.length > 1 && (
        <Card>
          <CardContent className="pt-6 space-y-2">
            {matches.map((m) => (
              <button
                key={m.id}
                onClick={() => setQ(`${m.firstName} ${m.lastName}`)}
                className="w-full flex items-center gap-3 p-3 rounded-md hover:bg-accent text-left"
              >
                <InitialsAvatar name={`${m.firstName} ${m.lastName}`} size="sm" />
                <div className="flex-1">
                  <div className="font-medium">{m.firstName} {m.lastName}</div>
                  <div className="text-xs text-muted-foreground">{m.phone}</div>
                </div>
                <TierBadge tier={m.tier} />
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      {exact && (
        <Card>
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center gap-4">
              <InitialsAvatar name={`${exact.firstName} ${exact.lastName}`} size="xl" />
              <div className="flex-1">
                <Link to={barberPath(`/members/${exact.id}`)} className="text-xl font-semibold hover:underline">
                  {exact.firstName} {exact.lastName}
                </Link>
                <div className="text-sm text-muted-foreground">{exact.phone}</div>
                <div className="flex gap-2 mt-2">
                  <TierBadge tier={exact.tier} />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Visits remaining</div>
                <div className="text-xl font-semibold mt-1">
                  {exact.remainingVisits === -1 ? "Unlimited" : exact.remainingVisits}
                </div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Allowance</div>
                <div className="text-xl font-semibold mt-1">
                  {getTierById(exact.tier).visitAllowance ?? "∞"}
                </div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Last visit</div>
                <div className="text-sm font-medium mt-1">
                  {lastVisit ? format(new Date(lastVisit.date), "d MMM yyyy") : "-"}
                </div>
              </div>
            </div>

            {exact.remainingVisits === 0 && (
              <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                No visits remaining this cycle. Consider upgrading their tier.
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <Select value={serviceId} onValueChange={setServiceId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {services.map((s) => <SelectItem key={s.id} value={s.id}>{s.name} · £{s.price}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={barberId} onValueChange={setBarberId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {barbers.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <Button
              size="lg"
              className="w-full h-14 text-base"
              disabled={exact.remainingVisits === 0}
              onClick={() => {
                logVisit(exact.id, barberId, serviceId);
                setQ("");
              }}
            >
              Log visit
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default CheckIn;
