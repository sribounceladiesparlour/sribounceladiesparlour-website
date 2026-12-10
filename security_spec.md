# Firestore Security Specification — Sri Bounce Ladies Parlour

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unspecified path fails closed (`allow read, write: if false;`).
2. **PII Isolation**: Customer phone numbers, names, emails, and internal salon notes exist only inside `/bookings/{bookingId}` and `/customers/{customerId}`. Neither collection permits unauthenticated or non-admin `read` or `list`.
3. **Zero-Trust Public Availability**: `/bookedSlots/{bookingId}` contains strictly `{ bookingId, date, timeSlot, active, createdAt }` with zero PII so visitors can check open appointment times without scraping bookings.
4. **Composite-Key Self-Service Receipts**: `/bookingReceipts/{lookupKey}` (`^[A-Z0-9\-]+_[6-9][0-9]{9}$`) contains zero PII (`customerName`, `mobile`, `email`, `notes` omitted) and disables public `list` (`isAdmin()` only). Knowing both `bookingId` and `mobile` lets a guest read (`get`) or request reschedule/cancellation on their own receipt only.
5. **Atomicity Guarantee**: Creating a booking in `/bookings/{bookingId}` must atomically create `/bookedSlots/{bookingId}` and `/bookingReceipts/{lookupKey}` in the same write batch (`existsAfter`).
6. **Verified Admin Identity**: `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true` AND either membership in `/admins/{uid}` or matching the salon owner email `sribounceladiesparlour@gmail.com`.
7. **State & Payment Integrity**: Public booking creation must start with `status == 'Pending'`, `paymentStatus == 'Pay at Parlour'`, and `createdAt == request.time`. Only an admin can mark a booking `Confirmed`, `Completed`, `Rejected`, or `Paid`.

## 2. "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/bookings` -> Denied (admin-only).
2. Unauthenticated `get` on `/bookings/SB-2026-104` -> Denied (admin-only).
3. Unauthenticated `list` or `get` on `/customers` -> Denied (admin-only).
4. Unauthenticated `list` on `/bookingReceipts` -> Denied (admin-only list).
5. Guest creating `/bookings/SB-2026-999` with `status: "Confirmed"` or `paymentStatus: "Paid"` -> Denied (status/payment gate).
6. Guest creating `/bookings/SB-2026-999` with a ghost field `isAdminApproved: true` -> Denied (`hasOnly` check).
7. Guest creating `/bookings/SB-2026-999` with a spoofed past/future `createdAt` (`!= request.time`) -> Denied (temporal integrity).
8. Guest creating `/bookings/SB-2026-999` without creating paired `/bookedSlots/SB-2026-999` -> Denied (`existsAfter` check).
9. Guest updating `/bookingReceipts/SB-2026-104_9876543210` to `status: "Confirmed"` or `"Completed"` -> Denied (tier 2 action gate only allows `Pending` reschedule or `Cancelled`).
10. Guest updating a terminal receipt (`status == "Completed"` or `"Cancelled"`) -> Denied (terminal state lock).
11. Unverified-email user signing in with spoofed `email` (`email_verified == false`) accessing `/customers` -> Denied (`email_verified == true` check).
12. Non-admin attempting `set` on `/admins/{uid}` or `/services/{id}` -> Denied (`isAdmin()` gate).
