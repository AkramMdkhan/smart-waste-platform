<div align="center">

# ♻️ Smart Waste Collection & Recycling Platform

**A full-stack platform that manages waste pickups from the first request to recycling, with dedicated workspaces for customers, operators, and admins.**

[![Live App](https://img.shields.io/badge/Live_App-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://smart-waste-platform-opal.vercel.app)
[![Live API](https://img.shields.io/badge/Live_API-Health_Check-10B981?style=for-the-badge&logo=express&logoColor=white)](https://smart-waste-platform-server-nine.vercel.app/api/health)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

<br />

<img src="docs/homepage.jpg" alt="Smart Waste homepage" width="100%" />

</div>

---

## 🎯 The Problem

Waste collection is often arranged informally. Residents don’t know whether their request was accepted, collectors lack a clear work list, and administrators have little data on what was collected or paid.

## 💡 The Solution

Every pickup is a single tracked request with a defined status, an owner at each step, and a verified payment.

text
REQUESTED ──► APPROVED ──► SCHEDULED ──► COLLECTED ──► AWAITING_PAYMENT ──► PAID ──► COMPLETED


> A request can also end as REJECTED or CANCELLED. Payment status (`UNPAID`, `PENDING`, `PAID`, `FAILED`) is tracked separately, so a failed payment never corrupts the collection workflow.

---

## 🔑 Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | ADD_DEMO_EMAIL | ADD_DEMO_PASSWORD |
| **Operator** | ADD_DEMO_EMAIL | ADD_DEMO_PASSWORD |
| **Customer** | ADD_DEMO_EMAIL | ADD_DEMO_PASSWORD`|

> 💳 Payments run in the **SSLCommerz sandbox**, so no real money is charged.

---

## ✨ Features

<table>
  <tr>
    <td valign="top" width="33%">
      <h3>👤 Customer</h3>
      <ul>
        <li>Request a pickup and follow its status</li>
        <li>Cancel a request, pay online, and view payment history</li>
        <li>Ask the AI recycling assistant what goes where</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <h3>🚛 Operator</h3>
      <ul>
        <li>View assigned requests and schedule pickups</li>
        <li>Record collected weight and recycling</li>
        <li>Follow personal collection charts</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <h3>🛡️ Admin</h3>
      <ul>
        <li>Approve, assign, reject, or cancel requests</li>
        <li>Manage categories, service areas, recycling centers, and operators</li>
        <li>Review payments and platform analytics</li>
      </ul>
    </td>
  </tr>
</table>

**Everywhere:** Email & Google sign-in · Notifications · Dark & light themes · Responsive layout

---

## 🛠️ Tech Stack

| Layer | Tools |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React, TypeScript, Tailwind CSS, shadcn/ui |
| **Forms & UI** | React Hook Form, Zod, Sonner, Lucide icons, Recharts |
| **Backend** | Node.js, Express 5, TypeScript, Mongoose, Zod |
| **Database** | MongoDB Atlas |
| **Authentication** | Better Auth (email and Google), JWT verified with `jose` |
| **Security** | Helmet, CORS |
| **File Upload** | Multer, imgBB |
| **Payments** | SSLCommerz (sandbox) |
| **AI** | Google Gemini |
| **Deployment** | Vercel |

---

## 🏗️ Architecture

<div align="center">
  <img src="docs/Architecture.png" alt="System architecture" width="100%" />
</div>

text
Browser ──► Next.js client (Better Auth, sessions) ──► MongoDB Atlas
   │                                                        ▲
   └── Bearer JWT ──► Express API ──────────────────────────┘
                          ├── SSLCommerz (payments)
                          ├── Gemini (assistant)
                          └── imgBB (images)


---

## 🧠 Key Decisions

- **Separate client and API** — Authentication lives with the UI, while business rules live in Express.
- **Server-side role checks** — Protected pages and API access depend on the user’s role, and users can’t choose their own role at sign-up.
- **Idempotent payment handling** — The success callback and the IPN can both arrive, so processing a payment twice changes nothing.
- **Session enforcement** — Deactivated accounts are blocked at sign-in and when a new session is created.

---

## 🐛 Problems Solved During Deployment

| Problem | Cause | Fix |
| :--- | :--- | :--- |
| Payment callbacks at risk of being blocked | The gateway posts from an origin outside the CORS allow-list | Skipped the CORS check for `/api/payments` only |
| Server build failed on Vercel | TypeScript 7 was incompatible with the Vercel builder | Pinned TypeScript 5.9 |
| `helmet` was “not callable” in the build only | Vercel’s type check read the module types differently | Added a narrow type cast with no runtime change |
| Login and dashboards returned 500 after working earlier | A failed database connection left a closed MongoDB client in a warm instance | Reconnect before session and auth requests |

> The last issue passed every local test. The function logs showed `MongoTopologyClosedError`, which pointed to the connection lifecycle rather than the pages.

---

## 🚀 Run Locally

**Requirements:** Node.js 22+, a MongoDB database, and keys for Google OAuth, SSLCommerz sandbox, Gemini, and imgBB.

bash
git clone YOUR-REPO-URL
cd smart-waste-platform


<details>
<summary><b>1. Server environment variables (<code>server/.env</code>)</b></summary>

env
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


</details>

<details>
<summary><b>2. Client environment variables (<code>client/.env.local</code>)</b></summary>

env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=
NEXT_PUBLIC_API_URL=http://localhost:5000/api
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_PHONE=


</details>

<br />

Start each app in its own terminal:

bash
# Terminal 1 — Backend
cd server && npm install && npm run dev

# Terminal 2 — Frontend
cd client && npm install && npm run dev


---

## 👤 Author

**Akram Mohammad Khan** — MERN Stack Developer

[![Portfolio](https://img.shields.io/badge/Portfolio-000000?style=flat-square&logo=vercel&logoColor=white)](https://akram-mohammad-khan-portfolio.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/AkramMdkhan)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/akrammdkhan)
[![Email](https://img.shields.io/badge/Email-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:akrammdkhan10@gmail.com)
