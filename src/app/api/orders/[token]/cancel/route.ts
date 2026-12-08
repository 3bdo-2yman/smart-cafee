import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { AppError, route } from "@/lib/http";
import { setStatus } from "@/lib/orders";
import { notify } from "@/lib/realtime";
import { orders } from "@/lib/schema";

export const POST = route(async (_req, { token }) => {
  const order = await db.query.orders.findFirst({ where: eq(orders.token, token) });
  if (!order) throw new AppError("Order not found", 404);
  await setStatus(order.id, "CANCELLED", "customer", "Cancelled by customer", "NEW");
  notify(token);
});
