import { Link, useNavigate, useParams } from "react-router-dom";
import { barberPath } from "@barber/paths";
import { useState } from "react";
import { useApp } from "@barber/context/AppContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@barber/components/ui/card";
import { Button } from "@barber/components/ui/button";
import { Input } from "@barber/components/ui/input";
import { Label } from "@barber/components/ui/label";
import { Textarea } from "@barber/components/ui/textarea";
import { Progress } from "@barber/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@barber/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@barber/components/ui/alert-dialog";
import { TierBadge, StatusBadge } from "@barber/components/TierBadge";
import { InitialsAvatar } from "@barber/components/Avatar";
import type { TierId, MemberStatus } from "@barber/types";
import { format, isSameMonth } from "date-fns";
import { ArrowLeft } from "lucide-react";

function MemberProfile() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getMemberById,
    getBarberById,
    getServiceById,
    getTierById,
    visits,
    payments,
    updateMember,
    setMemberStatus,
    changeTier,
  } = useApp();

  const member = getMemberById(id);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(member);
  const [notes, setNotes] = useState(member?.notes ?? "");

  if (!member) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Member not found.</p>
        <Link to={barberPath('/members')} className="text-primary text-sm mt-2 inline-block">← Back to members</Link>
      </div>
    );
  }

  const tier = getTierById(member.tier);
  const memberVisits = visits.filter((v) => v.memberId === member.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const memberPayments = payments.filter((p) => p.memberId === member.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const visitsThisMonth = memberVisits.filter((v) =>
    isSameMonth(new Date(v.date), new Date())
  ).length;
  const allowance = tier.visitAllowance;
  const used =
    allowance === null ? 0 : Math.min(visitsThisMonth, allowance);
  const progressPct = allowance ? (used / allowance) * 100 : 100;

  const saveEdits = () => {
    if (draft) updateMember(member.id, draft);
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(barberPath('/members'))}
        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
      >
        <ArrowLeft className="h-4 w-4" /> Back to members
      </button>

      <div className="flex items-start gap-4 flex-wrap">
        <InitialsAvatar name={`${member.firstName} ${member.lastName}`} size="xl" />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-semibold">{member.firstName} {member.lastName}</h1>
          <p className="text-sm text-muted-foreground">{member.email} · {member.phone}</p>
          <div className="flex gap-2 mt-2">
            <TierBadge tier={member.tier} />
            <StatusBadge status={member.status} />
            <StatusBadge status={member.lastPaymentStatus} />
          </div>
        </div>
        <div className="flex gap-2">
          <Select value={member.tier} onValueChange={(v) => changeTier(member.id, v as TierId)}>
            <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="bronze">Bronze</SelectItem>
              <SelectItem value="silver">Silver</SelectItem>
              <SelectItem value="gold">Gold</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cycle usage</CardTitle>
            <CardDescription>Visits this billing cycle</CardDescription>
          </CardHeader>
          <CardContent>
            {tier.visitAllowance === null ? (
              <div className="text-2xl font-semibold">Unlimited</div>
            ) : (
              <>
                <div className="text-2xl font-semibold">{used} / {allowance}</div>
                <Progress value={progressPct} className="mt-2" />
                <div className="text-xs text-muted-foreground mt-2">{member.remainingVisits} remaining</div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Next billing</CardTitle>
            <CardDescription>Auto-renews</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{format(new Date(member.nextBillingDate), "d MMM")}</div>
            <div className="text-xs text-muted-foreground mt-2">£{tier.price} · {tier.name}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Preferred barber</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-medium">{getBarberById(member.preferredBarberId)?.name ?? "-"}</div>
            <div className="text-xs text-muted-foreground">{getBarberById(member.preferredBarberId)?.speciality}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Personal info</CardTitle>
          </div>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={() => { setDraft(member); setEditing(true); }}>Edit</Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
              <Button size="sm" onClick={saveEdits}>Save</Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          {(["firstName", "lastName", "email", "phone"] as const).map((f) => (
            <div key={f}>
              <Label className="capitalize text-xs">{f}</Label>
              {editing ? (
                <Input
                  value={draft?.[f] ?? ""}
                  onChange={(e) => setDraft((d) => d ? { ...d, [f]: e.target.value } : d)}
                />
              ) : (
                <div className="text-sm mt-1">{member[f]}</div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          <Button size="sm" onClick={() => updateMember(member.id, { notes })}>Save notes</Button>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Visit history</CardTitle>
            <CardDescription>{memberVisits.length} total</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {memberVisits.length === 0 && <p className="text-sm text-muted-foreground">No visits yet.</p>}
            {memberVisits.slice(0, 30).map((v) => (
              <div key={v.id} className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0">
                <div>
                  <div className="font-medium">{getServiceById(v.serviceId)?.name}</div>
                  <div className="text-xs text-muted-foreground">with {getBarberById(v.barberId)?.name}</div>
                </div>
                <div className="text-xs text-muted-foreground">{format(new Date(v.date), "d MMM, HH:mm")}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {memberPayments.map((p) => (
              <div key={p.id} className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0">
                <div>
                  <div className="font-medium">£{p.amount}</div>
                  <div className="text-xs text-muted-foreground">{format(new Date(p.date), "d MMM yyyy")}</div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">Danger zone</CardTitle>
          <CardDescription>Membership lifecycle actions</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {member.status !== "paused" && (
            <Button variant="outline" onClick={() => setMemberStatus(member.id, "paused" as MemberStatus)}>Pause membership</Button>
          )}
          {member.status === "paused" && (
            <Button variant="outline" onClick={() => setMemberStatus(member.id, "active" as MemberStatus)}>Reactivate</Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Cancel membership</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel this membership?</AlertDialogTitle>
                <AlertDialogDescription>This will stop billing and revoke access at end of cycle.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep membership</AlertDialogCancel>
                <AlertDialogAction onClick={() => setMemberStatus(member.id, "cancelled" as MemberStatus)}>
                  Cancel membership
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}

export default MemberProfile;
