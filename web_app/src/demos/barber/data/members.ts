import type { Member, TierId, MemberStatus } from "@barber/types";
import { daysAgo, daysFromNow } from "./dates";

const firstNames = [
  "James", "Oliver", "Henry", "Leo", "Noah", "Ethan", "Lucas", "Mason", "Logan", "Jack",
  "Owen", "Caleb", "Theo", "Finn", "Wyatt", "Asher", "Levi", "Nathan", "Daniel", "Isaac",
  "Harvey", "Arthur", "Charlie", "Freddie", "George", "Reuben", "Sebastian", "Toby", "Felix", "Rory",
];
const lastNames = [
  "Walker", "Hughes", "Bailey", "Reid", "Foster", "Hayes", "Moore", "Brooks", "Carter", "Coleman",
  "Dawson", "Ellis", "Fisher", "Graham", "Harper", "Jenkins", "Kemp", "Lawrence", "Mitchell", "Norton",
  "Owens", "Parker", "Quinn", "Roberts", "Sutton", "Turner", "Underwood", "Vance", "Watts", "Young",
];

const tiersList: TierId[] = ["bronze", "silver", "gold"];
const statuses: MemberStatus[] = ["active", "active", "active", "active", "paused", "cancelled"];
const barberIds = ["b1", "b2", "b3", "b4", "b5"];

export const members: Member[] = Array.from({ length: 30 }, (_, i) => {
  const tier = tiersList[i % 3];
  const status = statuses[i % statuses.length];
  const joinDaysAgo = 30 + (i % 12) * 45; // 30–525 days ago, stable spread

  return {
    id: `m${i + 1}`,
    firstName: firstNames[i],
    lastName: lastNames[i],
    email: `${firstNames[i].toLowerCase()}.${lastNames[i].toLowerCase()}@example.com`,
    phone: `+44 7${(700000000 + i * 12345).toString().slice(0, 9)}`,
    tier,
    status,
    joinDate: daysAgo(joinDaysAgo),
    preferredBarberId: barberIds[i % barberIds.length],
    remainingVisits: 0, // set in reconcile.ts after visits are generated
    notes: i % 5 === 0 ? "Prefers later appointments. Allergic to certain pomades." : "",
    nextBillingDate: daysFromNow((i % 28) + 1),
    lastPaymentStatus: "paid", // set in reconcile.ts from latest payment
    cancelledAt:
      status === "cancelled"
        ? daysAgo(i === 5 || i === 11 ? 8 : 95) // m6 & m12 cancelled this month
        : undefined,
  };
});
