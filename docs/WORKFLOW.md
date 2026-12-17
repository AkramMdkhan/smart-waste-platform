# Request status
| From | To | Who | Condition |
|---|---|---|---|
| (new) | REQUESTED | Customer | Active categories and area |
| REQUESTED | APPROVED | Admin | Active operator assigned |
| REQUESTED, APPROVED, SCHEDULED | REJECTED | Admin | Reason required |
| REQUESTED, APPROVED, SCHEDULED | CANCELLED | Customer, Admin | Before collection |
| APPROVED | SCHEDULED | Operator | Date and time slot |
| SCHEDULED | COLLECTED | Operator | Actual weights saved |
| COLLECTED | AWAITING_PAYMENT | System | Final fee calculated |
| AWAITING_PAYMENT | PAID | System | SSLCommerz validated |
| PAID | COMPLETED | Operator | All items PROCESSED |

Reassigning a SCHEDULED request sends it back to APPROVED.
REJECTED, CANCELLED and COMPLETED are final.

# Payment status
| From | To | When |
|---|---|---|
| UNPAID, FAILED | PENDING | Customer clicks Pay Now |
| PENDING | PAID | Validation succeeds |
| PENDING | FAILED | Payment fails or is cancelled |

- PAID never changes.
- A PENDING payment can be retried, in case the customer closed the page.
- A valid late confirmation can still mark it PAID, but only once.

# Recycling status (per category)
PENDING → PROCESSED