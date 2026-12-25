# ♻️ Smart Waste Collection & Recycling Platform

![Smart Waste homepage](docs/homepage.jpg)

A full-stack platform that manages a waste pickup from the first request to recycling, with separate workspaces for **customers**, **operators** and **admins**.

**Live app:** https://smart-waste-platform-opal.vercel.app  
**Live API:** https://smart-waste-platform-server-nine.vercel.app/api/health

---

## The problem

Waste collection is often arranged informally. Residents don’t know whether their request was accepted, collectors lack a clear work list, and administrators have little data on what was collected or paid.

## The solution

Every pickup is a single tracked request with a defined status, an owner at each step and a verified payment.

```
REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED
```

A request can also end as `REJECTED` or `CANCELLED`. Payment status (`UNPAID`, `PENDING`, `PAID`, `FAILED`) is tracked separately, so a failed payment never corrupts the collection workflow.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `ADD_DEMO_EMAIL` | `ADD_DEMO_PASSWORD` |
| Operator | `ADD_DEMO_EMAIL` | `ADD_DEMO_PASSWORD` |
| Customer | `ADD_DEMO_EMAIL` | `ADD_DEMO_PASSWORD` |

Payments run in the **SSLCommerz sandbox**, so no real money is charged.

## Features

**Customer**
- Request a pickup and follow its status
- Cancel a request, pay online and view payment history
- Ask the AI recycling assistant what goes where

**Operator**
- View assigned requests, schedule pickups and record collected weight
- Record recycling and follow personal collection charts

**Admin**
- Approve, assign, reject or cancel requests
- Manage categories, service areas, recycling centers and operators
- Review payments and platform analytics

**Everywhere:** email and Google sign-in, notifications, dark and light themes, responsive layout.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js 16 (App Router), React, TypeScript, Tailwind CSS, shadcn/ui |
| Forms and UI | React Hook Form, Zod, Sonner, Lucide icons, Recharts |
| Backend | Node.js, Express 5, TypeScript, Mongoose, Zod |
| Database | MongoDB Atlas |
| Authentication | Better Auth (email and Google), JWT verified with jose |
| Security | Helmet, CORS |
| File upload | Multer, imgBB |
| Payments | SSLCommerz (sandbox) |
| AI | Google Gemini |
| Deployment | Vercel |

## Architecture

![System architecture](docs/Architecture.png)

```
Browser ──► Next.js client (Better Auth, sessions) ──► MongoDB Atlas
   │                                                        ▲
   └── Bearer JWT ──► Express API ──────────────────────────┘
                          ├── SSLCommerz (payments)
                          ├── Gemini (assistant)
                          └── imgBB (images)
```

## Key decisions

- **Separate client and API.** Authentication lives with the UI, while business rules live in Express.
- **Role checks on the server.** Protected pages and API access depend on the user’s role, and users can’t choose their own role at sign-up.
- **Idempotent payment handling.** The success callback and the IPN can both arrive, so processing a payment twice changes nothing.
- **Deactivated accounts are blocked at sign-in** and when a new session is created.

## Problems solved during deployment

| Problem | Cause | Fix |
|---|---|---|
| Payment callbacks at risk of being blocked | The gateway posts from an origin outside the CORS allow-list | Skipped the CORS check for `/api/payments` only |
| Server build failed on Vercel | TypeScript 7 was incompatible with the Vercel builder | Pinned TypeScript 5.9 |
| `helmet` was “not callable” in the build only | Vercel’s type check read the module types differently | Added a narrow type cast with no runtime change |
| Login and dashboards returned 500 after working earlier | A failed database connection left a closed MongoDB client in a warm instance | Reconnect before session and auth requests |

The last one passed every local test. The function logs showed `MongoTopologyClosedError`, which pointed to the connection lifecycle and not the pages.

## Run locally

**Requirements:** Node.js 22+, a MongoDB database, and keys for Google OAuth, SSLCommerz sandbox, Gemini and imgBB.

```bash
git clone YOUR-REPO-URL
cd smart-waste-platform
```

**Server** (`server/.env`)

```env
PORT=5000
MONGODB_URI=
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
IMGBB_API_KEY=
SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=
SSLCOMMERZ_SANDBOX=true
GEMINI_API_KEY=
GEMINI_MODEL=
```

**Client** (`client/.env.local`)

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=
NEXT_PUBLIC_API_URL=http://localhost:5000/api
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_PHONE=
```

Start each app in its own terminal:

```bash
cd server && npm install && npm run dev
```

```bash
cd client && npm install && npm run dev
```

## Author

**Akram Mohammad Khan**, MERN Stack Developer  
[Portfolio](https://akram-mohammad-khan-portfolio.vercel.app) · [GitHub](https://github.com/AkramMdkhan) · [LinkedIn](https://www.linkedin.com/in/akrammdkhan) · akrammdkhan10@gmail.com