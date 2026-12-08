import { clientIp, rateLimit, route } from "@/lib/http";
import { createOrder } from "@/lib/orders";
import { notify } from "@/lib/realtime";
import { userFromCookie } from "@/lib/session";

export const POST = route(async (req) => {
  // generous per IP because everyone on the cafe Wi-Fi may share one address
  rateLimit(`order:${clientIp(req)}`, 40, 10 * 60_000);
  const user = await userFromCookie(req.headers.get("cookie"));
  const order = await createOrder(await req.json(), user?.role === "CUSTOMER" ? user.id : undefined);
  notify(order.token);
  return { token: order.token };
});
