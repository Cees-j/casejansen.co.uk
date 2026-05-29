import { isSameMonth } from "date-fns";
import type { Member, Payment, Visit } from "@barber/types";
import { getTier } from "./tiers";

/** Align member visit balances and payment badges with visits/payments seed data. */
export function reconcileMembers(
  members: Member[],
  visits: Visit[],
  payments: Payment[]
): Member[] {
  const now = new Date();

  return members.map((m) => {
    const tier = getTier(m.tier);
    const visitsThisMonth = visits.filter(
      (v) => v.memberId === m.id && isSameMonth(new Date(v.date), now)
    ).length;

    const remainingVisits =
      tier.visitAllowance === null
        ? -1
        : Math.max(0, tier.visitAllowance - visitsThisMonth);

    const latestPayment = payments
      .filter((p) => p.memberId === m.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

    return {
      ...m,
      remainingVisits,
      lastPaymentStatus: latestPayment?.status ?? m.lastPaymentStatus,
    };
  });
}
