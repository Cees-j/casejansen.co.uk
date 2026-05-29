export type TierId = "bronze" | "silver" | "gold";
export type MemberStatus = "active" | "paused" | "cancelled";
export type PaymentStatus = "paid" | "failed" | "refunded";

export interface Tier {
  id: TierId;
  name: string;
  price: number;
  visitAllowance: number | null; // null = unlimited
  retailDiscount: number;
  features: string[];
  priorityBooking: boolean;
}

export interface Barber {
  id: string;
  name: string;
  speciality: string;
  joinedAt: string;
}

export interface Service {
  id: string;
  name: string;
  duration: number; // minutes
  price: number;
}

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tier: TierId;
  status: MemberStatus;
  joinDate: string; // ISO
  cancelledAt?: string; // ISO, when status is cancelled
  preferredBarberId: string;
  remainingVisits: number; // -1 = unlimited
  notes: string;
  nextBillingDate: string;
  lastPaymentStatus: PaymentStatus;
}

export interface Visit {
  id: string;
  memberId: string;
  barberId: string;
  serviceId: string;
  date: string; // ISO
}

export interface Payment {
  id: string;
  memberId: string;
  amount: number;
  date: string;
  status: PaymentStatus;
  resolved?: boolean;
}

export interface ShopSettings {
  shopName: string;
  address: string;
  billingCycle: "monthly" | "annual";
  notifyFailedPayments: boolean;
  notifyExpiring: boolean;
  notifySignups: boolean;
}
