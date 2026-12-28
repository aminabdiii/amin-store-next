import type { Order } from "@/lib/contracts";
export const nextOrderStatuses: Record<Order["status"], Order["status"][]> = {
  PLACED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};
