import type { Server } from "socket.io";

const g = globalThis as unknown as { io?: Server };

// only a "something changed" ping is sent; clients refetch through the protected API
export function notify(orderToken?: string) {
  g.io?.to("staff").emit("changed");
  if (orderToken) g.io?.to(`order:${orderToken}`).emit("changed");
}

export function notifyMenu() {
  g.io?.emit("menu");
}
