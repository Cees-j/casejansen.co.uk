import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type {
  Member,
  Visit,
  Payment,
  Tier,
  Barber,
  Service,
  TierId,
  MemberStatus,
  ShopSettings,
} from "@barber/types";
import { members as seedMembers } from "@barber/data/members";
import { visits as seedVisits } from "@barber/data/visits";
import { payments as seedPayments } from "@barber/data/payments";
import { reconcileMembers } from "@barber/data/reconcile";

const initialMembers = reconcileMembers(seedMembers, seedVisits, seedPayments);
import { tiers as seedTiers } from "@barber/data/tiers";
import { barbers as seedBarbers } from "@barber/data/barbers";
import { services as seedServices } from "@barber/data/services";

interface AppContextValue {
  members: Member[];
  visits: Visit[];
  payments: Payment[];
  tiers: Tier[];
  barbers: Barber[];
  services: Service[];
  settings: ShopSettings;
  addMember: (m: Omit<Member, "id" | "remainingVisits" | "nextBillingDate" | "lastPaymentStatus">) => Member;
  updateMember: (id: string, patch: Partial<Member>) => void;
  setMemberStatus: (id: string, status: MemberStatus) => void;
  changeTier: (id: string, tier: TierId) => void;
  logVisit: (memberId: string, barberId: string, serviceId: string) => void;
  resolvePayment: (paymentId: string) => void;
  updateTier: (id: TierId, patch: Partial<Tier>) => void;
  updateSettings: (patch: Partial<ShopSettings>) => void;
  getMemberById: (id: string) => Member | undefined;
  getBarberById: (id: string) => Barber | undefined;
  getServiceById: (id: string) => Service | undefined;
  getTierById: (id: TierId) => Tier;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [visits, setVisits] = useState<Visit[]>(seedVisits);
  const [payments, setPayments] = useState<Payment[]>(seedPayments);
  const [tiers, setTiers] = useState<Tier[]>(seedTiers);
  const [settings, setSettings] = useState<ShopSettings>({
    shopName: "SharpTrack Barbers",
    address: "12 Old Compton Street, London W1D 4TQ",
    billingCycle: "monthly",
    notifyFailedPayments: true,
    notifyExpiring: true,
    notifySignups: false,
  });

  const getTierById = (id: TierId) => tiers.find((t) => t.id === id)!;

  const addMember: AppContextValue["addMember"] = (m) => {
    const tier = getTierById(m.tier);
    const newMember: Member = {
      ...m,
      id: `m${Date.now()}`,
      remainingVisits: tier.visitAllowance ?? -1,
      nextBillingDate: (() => {
        const d = new Date();
        d.setMonth(d.getMonth() + 1);
        return d.toISOString();
      })(),
      lastPaymentStatus: "paid",
    };
    setMembers((prev) => [newMember, ...prev]);
    toast.success(`${newMember.firstName} ${newMember.lastName} added`);
    return newMember;
  };

  const updateMember: AppContextValue["updateMember"] = (id, patch) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const setMemberStatus: AppContextValue["setMemberStatus"] = (id, status) => {
    updateMember(id, { status });
    toast.success(`Membership ${status}`);
  };

  const changeTier: AppContextValue["changeTier"] = (id, tierId) => {
    const tier = getTierById(tierId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, tier: tierId, remainingVisits: tier.visitAllowance ?? -1 } : m
      )
    );
    toast.success(`Tier changed to ${tier.name}`);
  };

  const logVisit: AppContextValue["logVisit"] = (memberId, barberId, serviceId) => {
    const visit: Visit = {
      id: `v${Date.now()}`,
      memberId,
      barberId,
      serviceId,
      date: new Date().toISOString(),
    };
    setVisits((prev) => [visit, ...prev]);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId && m.remainingVisits > 0
          ? { ...m, remainingVisits: m.remainingVisits - 1 }
          : m
      )
    );
    toast.success("Visit logged");
  };

  const resolvePayment: AppContextValue["resolvePayment"] = (paymentId) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, resolved: true, status: "paid" } : p))
    );
    toast.success("Payment marked resolved");
  };

  const updateTier: AppContextValue["updateTier"] = (id, patch) => {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    toast.success("Tier updated");
  };

  const updateSettings: AppContextValue["updateSettings"] = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <AppContext.Provider
      value={{
        members,
        visits,
        payments,
        tiers,
        barbers: seedBarbers,
        services: seedServices,
        settings,
        addMember,
        updateMember,
        setMemberStatus,
        changeTier,
        logVisit,
        resolvePayment,
        updateTier,
        updateSettings,
        getMemberById: (id) => members.find((m) => m.id === id),
        getBarberById: (id) => seedBarbers.find((b) => b.id === id),
        getServiceById: (id) => seedServices.find((s) => s.id === id),
        getTierById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
