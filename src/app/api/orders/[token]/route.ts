import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { AppError, route } from "@/lib/http";
import { orders } from "@/lib/schema";

export const GET = route(async (_req, { token }) => {
  const order = await db.query.orders.findFirst({
    where: eq(orders.token, token),
    columns: { id: true, createdAt: true, tableNumber: true, status: true, paymentMethod: true, paymentStatus: true, total: true, notes: true, cancelReason: true },
    with: { items: true },
  });
  if (!order) throw new AppError("Order not found", 404);
  return { ...order, instapay: process.env.INSTAPAY_ADDRESS ?? "", vodafone: process.env.VODAFONE_CASH_NUMBER ?? "" };
});
