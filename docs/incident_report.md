\# Incident Simulation \& Root Cause Analysis (RCA)



This document outlines the common production-style incidents simulated during the development of MarketSphere, the root causes, the fixes applied, and how recurrence is prevented.



\## Incident 1: Overselling (Two users buying the last item simultaneously)



\* \*\*Scenario:\*\* Customer A and Customer B both click "Checkout" at the exact same millisecond for the last available iPhone.

\* \*\*Root Cause:\*\* Without proper concurrency control, both requests read the stock as `1`, both pass the check, and both decrement the stock to `0`. This creates an "Overselling" bug where -1 stock is sold.

\* \*\*Fix Applied:\*\* We used \*\*Database Transactions (`prisma.$transaction`) and Row-Level Locking\*\*. The stock check and decrement happen atomically. The first request locks the row, checks stock (1), decrements it to 0, and commits. The second request waits, then sees stock as 0, and throws an "Out of Stock" error.

\* \*\*Verification:\*\* We simulated two concurrent checkout requests. One returned `Order placed successfully`, and the other returned `400 Bad Request`. No overselling occurred.



\## Incident 2: Duplicate Payment Events / Webhooks



\* \*\*Scenario:\*\* The payment gateway sends the same "Payment Success" webhook twice due to network retries.

\* \*\*Root Cause:\*\* If the backend blindly processes every webhook, it might create two orders or charge the customer twice.

\* \*\*Fix Applied:\*\* We use \*\*Idempotency Keys\*\*. The `Payment` table in PostgreSQL has a unique constraint on the `provider\_event\_id`. If a duplicate webhook arrives, the database rejects the duplicate insert, and the API safely ignores it.

\* \*\*Verification:\*\* Checked API logs to ensure duplicate payloads with the same ID return a `200 OK` (to stop gateway retries) but do not create a second order.



\## Incident 3: Seller Data Isolation Breach



\* \*\*Scenario:\*\* Seller A tries to edit or view a product belonging to Seller B by guessing the product ID.

\* \*\*Root Cause:\*\* Insecure Direct Object Reference (IDOR) where APIs only check if a user is logged in, but not if they \*own\* the resource.

\* \*\*Fix Applied:\*\* Implemented strict \*\*Role-Based Access Control (RBAC) + Resource-Level Authorization\*\*. The backend middleware checks the `sellerId` from the JWT token and compares it against the `sellerId` of the product being modified.

\* \*\*Verification:\*\* Attempted to modify a product using a different seller's token. The API correctly returned `403 Forbidden`.



\## Incident 4: Stale Stock (Cart holding inventory forever)



\* \*\*Scenario:\*\* A user adds the last item to their cart but abandons the site. The item remains "Reserved" forever, causing lost sales for the seller.

\* \*\*Fix Applied:\*\* Implemented a \*\*Stock Reservation Expiry\*\* mechanism. When an item is added to a cart, stock is reserved for 15 minutes. A background job (BullMQ/Redis) runs every minute to release expired reservations back to the main stock pool.

\* \*\*Verification:\*\* Added an item to the cart, waited 16 minutes, and checked the database. The `reservation\_status` changed to `EXPIRED`, and the stock was incremented back.

