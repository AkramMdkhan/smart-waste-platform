# API (Express, prefix /api)
Auth (login, register, Google) is handled by Better Auth in Next.js.
Protected routes need: Authorization: Bearer <token>

## Public
GET  /categories            active only
GET  /categories/:id

## Any logged-in user
GET, PATCH       /me
GET              /notifications
PATCH            /notifications/:id/read
GET              /areas                  active only
POST             /uploads                image only, max 2 MB, Express sends it to imgBB

## Customer
POST             /customer/requests
GET              /customer/requests
GET              /customer/requests/:id
PATCH            /customer/requests/:id/cancel
POST             /customer/requests/:id/pay
GET              /customer/payments
GET              /customer/payments/:id
GET              /customer/stats
POST             /ai/chat

## Operator
GET              /operator/requests
GET              /operator/requests/:id
PATCH            /operator/requests/:id/schedule
PATCH            /operator/requests/:id/collect
PATCH            /operator/requests/:id/recycling
PATCH            /operator/requests/:id/complete
GET              /operator/recycling-centers
GET              /operator/stats

## Admin
GET, POST        /admin/categories
PATCH, DELETE    /admin/categories/:id
GET, POST        /admin/areas
PATCH, DELETE    /admin/areas/:id
GET, POST        /admin/recycling-centers
PATCH, DELETE    /admin/recycling-centers/:id
GET, POST        /admin/operators
GET, PATCH, DELETE  /admin/operators/:id
GET              /admin/requests
GET              /admin/requests/:id
PATCH            /admin/requests/:id/approve    also reassigns
PATCH            /admin/requests/:id/reject
PATCH            /admin/requests/:id/cancel
GET              /admin/payments
GET              /admin/stats

## SSLCommerz callbacks (no token; always validate)
POST /payments/success | fail | cancel | ipn

## Rules
- Lists accept page, limit, search, status, sort.
- Response: { success, data, message }
- Errors: 400 invalid, 401 not logged in, 403 not allowed,
  404 not found, 409 wrong status