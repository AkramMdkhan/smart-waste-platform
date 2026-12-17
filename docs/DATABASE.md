# Database (MongoDB)
Money is in paisa (integer). Weight is in kg (up to 2 decimals).

## user (managed by Better Auth)
name, email (unique), image, phone,
role: admin | operator | customer, isActive

## categories
name (unique), description, imageUrl, examples[],
pricePerKg, isActive

## areas
name, district, description, isActive

## recyclingCenters
name, address, phone, isActive

## collectionRequests
requestNumber (unique), customerId, customerName, operatorId,
status, paymentStatus,
areaId, address, instructions,
preferredDate, preferredSlot, scheduledDate, scheduledSlot,
items[]:
  categoryId, categoryName, pricePerKg,
  estimatedKg, actualKg, description, imageUrl,
  recycling: status, recyclableKg, nonRecyclableKg, centerId, notes
estimatedFee, finalFee,
rejectionReason, collectionNotes, proofImageUrl,
collectedAt, completedAt,
history[]: status, byUserId, at

## payments
requestId, customerId, transactionId (unique), validationId,
amount, currency, method, status: PENDING | PAID | FAILED, paidAt

## notifications
userId, title, message, requestId, isRead

## Indexes
- collectionRequests: customerId, operatorId, status
- payments: one PAID per requestId (partial unique index)
- notifications: userId + isRead

All collections have createdAt and updatedAt.