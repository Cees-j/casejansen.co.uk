import type { Payment } from "@barber/types";
import { members } from "./members";
import { getTier } from "./tiers";

/** Members with a visible failed payment in the demo (matches alert counts). */
const FAILED_MEMBER_IDS = new Set(["m5", "m11", "m17"]);

export const payments: Payment[] = [];

members.forEach((m, mi) => {
  const tier = getTier(m.tier);
  const count = 6;
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    d.setDate(1);
    d.setHours(10, 0, 0, 0);

    let status: Payment["status"] = "paid";
    if (i === 0 && FAILED_MEMBER_IDS.has(m.id)) {
      status = "failed";
    } else if (i === 2 && mi % 9 === 0) {
      status = "refunded";
    }

    payments.push({
      id: `p-${m.id}-${i}`,
      memberId: m.id,
      amount: tier.price,
      date: d.toISOString(),
      status,
      resolved: false,
    });
  }
});
