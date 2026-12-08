# Cafe Ordering System

Customers scan a table QR code, order from their phone and track the order.
Staff manage orders live. The owner edits the menu and sees and exports all data.

| Page | Who | Address |
|---|---|---|
| Home page | Everyone | `/` |
| Register / log in | Everyone | `/register`, `/login` |
| Menu, cart and final bill | Customer | `/menu?table=4` |
| Order tracking and receipt | Customer | `/order/<secret link>` |
| My orders | Registered customer | `/account` |
| Live order board | Staff | `/staff` |
| Data, menu, QR codes, staff | Owner | `/admin` |

## Course requirements

| Requirement | Where it is |
|---|---|
| User login | `/login` |
| User registration | `/register` |
| Home page viewing | `/` |
| Add to cart | Home page and `/menu` |
| Billing and receipt | "View final bill" in the cart, then "View receipt" |

Customers can also order as guests without an account.

## Quick local demo

Install Node.js 22 or newer, then double-click `start.bat` (Windows) or run
`./start.sh` (Mac/Linux). No PostgreSQL or Docker needed. The first run needs
internet and takes a few minutes. Data is saved in `data/`; delete that folder
to reset. Log in with `admin` / `admin12345`.

## Run with Docker

1. `cp .env.example .env`
2. Fill in `POSTGRES_PASSWORD` (letters and numbers only), `SESSION_SECRET`
   (`openssl rand -hex 32`), `ADMIN_PASSWORD` (8+ characters), `PUBLIC_URL`
   and your InstaPay / Vodafone Cash details.
3. `docker compose up -d --build`
4. Open `http://localhost:3000/login`

`PUBLIC_URL` must be the address phones can reach, for example your PC's local
network IP. `localhost` will not work in a QR code. Set it before printing.

## Run without Docker (development)

Needs Node 22 and PostgreSQL 16. Set `DATABASE_URL` and the other values in `.env`.

    npm ci
    npm run db:setup
    npm run dev

## Test

With the app running, in a second terminal: `npm test`.
Use a test database, because the tests create orders and users.

## Backup and restore

    ./scripts/backup.sh
    docker compose exec -T db pg_restore -U cafe -d cafe --clean --if-exists < backups/FILE.dump

## Before real use

- On the local network the site is plain HTTP. To put it on the internet, use
  HTTPS (Caddy or Nginx), then set `COOKIE_SECURE=true` and `TRUST_PROXY=true`.
- Payments are confirmed by staff. Check the money arrived before "Mark paid".
- Anyone who can reach the site can type any table number. Keeping it on the
  cafe Wi-Fi limits fake orders; staff accept each order before preparing it.
- Run one copy of the app: live updates and rate limits are kept in memory.
- There are three roles: Admin, Staff and Customer.
- "Paid sales" counts orders marked paid, by the date the order was placed.

## Code map

    server.ts            web server + live updates
    src/lib/schema.ts    database tables
    src/lib/orders.ts    order rules (prices, status flow, payments)
    src/lib/reports.ts   reports and export
    src/app/api/         API routes
    src/app/             screens
    scripts/             sample data and backup

## Updating

Run `./scripts/backup.sh` before updating. Startup applies database changes
automatically, including ones that remove columns.
