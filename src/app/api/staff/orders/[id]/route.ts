import { z } from "zod";
import { requireUser, route } from "@/lib/http";
import { setPayment, setStatus } from "@/lib/orders";
import { notify } from "@/lib/realtime";

const body = z.union([
  z.object({ status: z.enum(["ACCEPTED", "PREPARING", "READY", "DELIVERED", "CANCELLED"]), reason: z.string().max(200).optional() }),
  z.object({ paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED"]) }),
]);

export const PATCH = route(async (req, params) => {
  const user = await requireUser(req);
  const id = z.coerce.number().int().positive().parse(params.id);
  const change = body.parse(await req.json());
  const order = "status" in change
    ? await setStatus(id, change.status, user.username, change.reason)
    : await setPayment(id, change.paymentStatus, user.username);
  notify(order.token);
});
