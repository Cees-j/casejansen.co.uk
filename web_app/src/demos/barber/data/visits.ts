import { startOfMonth, subMonths } from "date-fns";
import type { Visit } from "@barber/types";
import { members } from "./members";
import { services } from "./services";

const barberIds = ["b1", "b2", "b3", "b4", "b5"];

function visitAt(monthsAgo: number, dayOfMonth: number, hour: number, minute: number): string {
  const d = startOfMonth(subMonths(new Date(), monthsAgo));
  d.setDate(Math.min(dayOfMonth, 28));
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** ~13 visits per month for the last 12 months — stable chart shape. */
export const visits: Visit[] = Array.from({ length: 156 }, (_, i) => {
  const member = members[i % members.length];
  const monthsAgo = Math.floor(i / 13);
  const dayOfMonth = (i % 13) + 1;
  return {
    id: `v${i + 1}`,
    memberId: member.id,
    barberId: barberIds[i % barberIds.length],
    serviceId: services[i % services.length].id,
    date: visitAt(monthsAgo, dayOfMonth, 9 + (i % 8), i % 2 === 0 ? 0 : 30),
  };
});

// Today's schedule — always 6 visits for the dashboard demo
const today = new Date();
for (let i = 0; i < 6; i++) {
  const d = new Date(today);
  d.setHours(10 + i, i % 2 === 0 ? 0 : 30, 0, 0);
  visits.push({
    id: `v-today-${i}`,
    memberId: members[i].id,
    barberId: barberIds[i % barberIds.length],
    serviceId: services[i % services.length].id,
    date: d.toISOString(),
  });
}
