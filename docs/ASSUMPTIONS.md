# Assumptions

1. The first admin is created by a seed script.
2. Google users become customers and add a phone number before their first request.
3. Admin can reject or cancel only before collection (REQUESTED, APPROVED, SCHEDULED).
4. A failed or cancelled SSLCommerz payment sets payment status to FAILED. The customer can retry.
5. A category's actual weight can be 0, but the request total must be above 0.
6. Currency is BDT.
7. About Us is a static page.
8. A deactivated operator cannot log in or act. Admin reassigns their unfinished requests where the status allows.
9. An operator cannot be deactivated while they have requests in COLLECTED, AWAITING_PAYMENT or PAID status.