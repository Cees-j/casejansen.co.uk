import { useNavigate } from "react-router-dom";
import { barberPath } from "@barber/paths";
import { useState } from "react";
import { useApp } from "@barber/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@barber/components/ui/card";
import { Button } from "@barber/components/ui/button";
import { Input } from "@barber/components/ui/input";
import { Label } from "@barber/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@barber/components/ui/select";
import type { TierId } from "@barber/types";

function NewMember() {
  const { addMember, barbers } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    tier: "bronze" as TierId,
    preferredBarberId: barbers[0].id,
    joinDate: new Date().toISOString().slice(0, 10),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName) return;
    const m = addMember({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      tier: form.tier,
      status: "active",
      joinDate: new Date(form.joinDate).toISOString(),
      preferredBarberId: form.preferredBarberId,
      notes: "",
    });
    navigate(barberPath(`/members/${m.id}`));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold tracking-tight mb-6">Add member</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal & membership</CardTitle>
          <CardDescription>This will activate the membership immediately.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>First name</Label>
                <Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Last name</Label>
                <Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Tier</Label>
                <Select value={form.tier} onValueChange={(v) => setForm({ ...form, tier: v as TierId })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bronze">Bronze · £25</SelectItem>
                    <SelectItem value="silver">Silver · £40</SelectItem>
                    <SelectItem value="gold">Gold · £65</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Preferred barber</Label>
                <Select value={form.preferredBarberId} onValueChange={(v) => setForm({ ...form, preferredBarberId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {barbers.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Start date</Label>
                <Input type="date" value={form.joinDate} onChange={(e) => setForm({ ...form, joinDate: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="ghost" onClick={() => navigate(barberPath('/members'))}>Cancel</Button>
              <Button type="submit">Create member</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default NewMember;
