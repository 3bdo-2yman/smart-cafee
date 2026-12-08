// One-command local demo: prepares the database, builds once, starts the site.
import { exec, spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";

// these win over anything in .env
Object.assign(process.env, {
  NODE_ENV: "production",
  DATABASE_URL: "local",
  SESSION_SECRET: randomBytes(32).toString("hex"), // you log in again after a restart
  ADMIN_USERNAME: "admin",
  ADMIN_PASSWORD: "admin12345",
  HOST: "127.0.0.1", // this computer only, because the password above is public
  COOKIE_SECURE: "false",
});

if (!existsSync(".next/BUILD_ID")) {
  console.log("First run: building the website, please wait...");
  const build = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: "postgresql://unused-while-building" },
  });
  if (build.status !== 0) process.exit(1);
}

mkdirSync("data", { recursive: true });
const { db } = await import("../src/lib/db");
const { migrate } = await import("drizzle-orm/pglite/migrator");
await migrate(db as never, { migrationsFolder: "drizzle" });
await import("./seed");
await import("../server");

const port = Number(process.env.PORT) || 3000;
const url = `http://localhost:${port}`;
console.log(`
  Home:      ${url}
  Customer:  ${url}/menu?table=1
  Staff:     ${url}/login    (admin / admin12345)

  Keep this window open. Press Ctrl+C to stop.
`);
const open = process.platform === "win32" ? 'start ""' : process.platform === "darwin" ? "open" : "xdg-open";
setTimeout(() => exec(`${open} ${url}`, () => {}), 1000);
