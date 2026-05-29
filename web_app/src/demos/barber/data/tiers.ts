import type { Tier } from "@barber/types";

export const tiers: Tier[] = [
  {
    id: "bronze",
    name: "Bronze",
    price: 25,
    visitAllowance: 1,
    retailDiscount: 0,
    features: ["1 haircut per month", "Online booking"],
    priorityBooking: false,
  },
  {
    id: "silver",
    name: "Silver",
    price: 40,
    visitAllowance: 2,
    retailDiscount: 10,
    features: ["2 haircuts per month", "10% retail discount", "Online booking"],
    priorityBooking: false,
  },
  {
    id: "gold",
    name: "Gold",
    price: 65,
    visitAllowance: null,
    retailDiscount: 15,
    features: [
      "Unlimited haircuts",
      "15% retail discount",
      "Priority booking",
      "Complimentary beard trim",
    ],
    priorityBooking: true,
  },
];

export const getTier = (id: string) => tiers.find((t) => t.id === id)!;
