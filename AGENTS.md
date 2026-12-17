# Smart Waste Collection Platform
Spec: docs/requirements.md. Read only the section needed for the task.

## Stack
- client: Next.js App Router, TypeScript, Tailwind, shadcn/ui
- server: Express, TypeScript, MongoDB, Mongoose
- Better Auth + JWT, SSLCommerz, ImgBB, Recharts

## Rules
- Plan before coding. One feature at a time.
- Roles: admin, operator, customer. Signup creates customers only.
- Check role and ownership on the server.
- Calculate fees on the backend using saved unit prices.
- Mark PAID only after SSLCommerz validation.
- Keep request status and payment status separate.
- Never commit .env files.
- Don't edit unrelated files.