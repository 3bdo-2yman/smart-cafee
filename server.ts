import { createServer } from "node:http";
import nextEnv from "@next/env";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
nextEnv.loadEnvConfig(process.cwd(), dev);
const { userFromCookie } = await import("./src/lib/session");

const port = Number(process.env.PORT) || 3000;
const app = next({ dev });
await app.prepare();
const handle = app.getRequestHandler();

const server = createServer((req, res) => {
  // never trust a client-supplied IP unless our own proxy added it
  if (process.env.TRUST_PROXY !== "true") req.headers["x-forwarded-for"] = req.socket.remoteAddress ?? "";
  handle(req, res);
});

const io = new Server(server);
(globalThis as unknown as { io: Server }).io = io;
io.on("connection", (socket) => {
  socket.on("watch-order", (token: unknown) => {
    if (typeof token === "string" && token.length === 24) socket.join(`order:${token}`);
  });
  socket.on("watch-staff", async () => {
    const user = await userFromCookie(socket.handshake.headers.cookie);
    if (user && user.role !== "CUSTOMER") socket.join("staff");
  });
});

server.listen(port, process.env.HOST || "0.0.0.0", () => console.log(`Cafe running on http://localhost:${port}`));
