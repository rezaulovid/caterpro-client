# Customer Payment Navigation & Integration Audit Report

## 1. Existing payment component and route

| Item | Location |
| --- | --- |
| Existing payment page component | `components/customer/payments/PaymentPage.tsx` |
| Existing payment page UI | `components/customer/payments/PaymentPageComponents.tsx` |
| Actual frontend route | `app/(public)/payment/[bookingId]/page.tsx` → `/payment/[bookingId]` |
| Canonical route builder | `constants/customer.ts` → `customerPaymentRoute(bookingId)` → `/payment/${encodeURIComponent(bookingId)}` |
| Result routes | `app/payment/success/page.tsx`, `app/payment/failed/page.tsx`, `app/payment/cancelled/page.tsx` |
| Payment initiation hook | `hooks/use-initiate-payment.ts` → `POST /api/customer/payments/initiate` → `window.location.replace(result.gatewayUrl)` |

No new payment page, form, component, or API was created. The existing SSLCommerz hosted-checkout design, branding, and backend endpoints were preserved.

## 2. Pay Now button locations and eligibility

- `components/customer/bookings/BookingsView.tsx` — Actions column in `/dashboard/customer/bookings`.
- `components/customer/bookings/BookingDetailView.tsx` — Page header action and payment panel in `/dashboard/customer/bookings/[id]`.
- `components/customer/payments/PaymentsView.tsx` — "Payments Due" panel in `/dashboard/customer/payments`.
- `components/customer/payments/PaymentPage.tsx` — `PayNowButton` on `/payment/[bookingId]`.

All buttons link via `customerPaymentRoute(booking.id)` and are gated by `canPayCustomerBooking` (`lib/payment-format.ts`): `status === "Completed"`, `paymentStatus !== "Paid"`, and server-provided `allowedActions.canPay` (`caterpro-server/src/lib/booking-rules.ts`: `isPayable`). Failed attempts show "Retry Payment"; Pending, Confirmed, Preparation, In Progress, Rejected, Cancelled, and Paid bookings hide the button.

## 3. Navigation issue found

Navigation itself was already aligned: Pay Now opens `/payment/[bookingId]` with the correct booking ID, booking summary, and server-calculated amount. The broken part was the **payment integration after navigation**:

1. **Placeholder credentials treated as configured** — `caterpro-server/.env` contains `SSLCOMMERZ_STORE_ID=your_sandbox_store_id` and `SSLCOMMERZ_STORE_PASSWORD=your_sandbox_store_password`. `env.payment.configured` only checked non-empty strings, so `POST /api/payments/initiate` called the real SSLCommerz sandbox and failed with `502 "Invalid Store ID or Store is inactive."`, showing "Payment could not be started" and recording a bogus Failed transaction.
2. **Gateway callbacks blocked by browser CORS** — global CORS allowed only `CLIENT_ORIGIN`/`CLIENT_URL`. SSLCommerz success/fail/cancel redirects and IPN notifications arrive with the gateway's `Origin`, so `POST /api/payments/callback/success` returned `403 CORS_ORIGIN_DENIED` instead of verifying and redirecting to `/payment/success`. This would break live payment completion even with valid credentials.

## 4. Files modified (minimal targeted fixes)

Backend only; no frontend payment code or routes were changed:

- `caterpro-server/src/config/env.ts` — recognizes placeholder credential values (`your_*`, `replace-me`, `changeme`, `placeholder`, `todo`) as unset so `configured` is `false` and initiation returns a clean `503 "Online payments are not configured on this server yet."` without creating a transaction.
- `caterpro-server/src/app.ts` — exempts only `/api/payments/ipn` and `/api/payments/callback/{success,fail,cancel}` from the browser-origin CORS check. These routes remain protected by IPN signature verification and server-side gateway validation. All browser API routes keep the existing origin allow-list.
- `caterpro-server/tests/env.test.ts` — added placeholder-credential unit test.
- `caterpro-server/tests/api.integration.test.ts` — added gateway `Origin` to the success callback test and a regression test confirming unrelated API requests from that origin are still denied (`403 CORS_ORIGIN_DENIED`).
- `caterpro-client/documentation/payment-navigation-integration-audit-report.md` — this report.

## 5. APIs and endpoints tested

- Same-origin customer proxy: `GET /api/customer/bookings`, `GET /api/customer/bookings/:id`, `GET /api/customer/payments`, `POST /api/customer/payments/initiate`.
- Express API: `GET /api/health`, `GET /api/bookings`, `GET /api/bookings/:id`, `GET /api/payments`, `POST /api/payments/initiate`, `POST /api/payments/callback/success`, `POST /api/payments/callback/cancel`, `POST /api/payments/ipn`.
- Backend verification: ownership (`customerId`), `Completed` status, duplicate-payment guard (409), server-calculated `packageSnapshot.pricePerPerson × guestCount`, unique `transactionId`, gateway validation of transaction ID/amount/currency, and transaction states `Pending` / `Paid` / `Failed` / `Refunded`. Manager-driven status updates never set `paymentStatus: "Paid"` (`tests/api.integration.test.ts`).

## 6. End-to-end workflow results

Authenticated browser journey with a temporary local SSLCommerz stub (no repository files or real credentials used; QA data removed afterwards):

1. `/dashboard/customer/bookings` showed Pay Now only for Completed/Unpaid, Retry Payment for Completed/Failed, and no payment button for Confirmed/Unpaid or Completed/Paid. Another customer's Completed/Unpaid booking was hidden and direct access returned 403.
2. Clicking Pay Now opened `/payment/[bookingId]` with the correct booking number, customer details, guest count, package price, and total `৳58,000`.
3. Clicking "Retry Payment · ৳58,000" called `POST /api/payments/initiate` (201), redirected to the gateway checkout, POSTed the success callback from a foreign origin (302), server-validated via the validator endpoint, and redirected to `/payment/success?transactionId=...&status=success`.
4. `/payment/success` displayed "Thank you — your payment is complete", "Payment Successful", `CP-QAPAY-COMPLETED`, `৳58,000`, and the transaction ID. Database confirmed transaction `Paid` with `gatewayValidationId` and booking `paymentStatus: "Paid"`.
5. Re-initiating the paid booking returned `409 "This booking has already been paid."`; `/payment/[bookingId]` showed "Payment Already Completed" with no Pay button; `/dashboard/customer/payments` listed the verified transaction and removed the booking from Payments Due.
6. Confirmed/Unpaid booking direct URL showed "Booking Not Eligible"; another customer's booking showed "Booking Not Available".
7. Cancel callback from a gateway origin returned 302 to `/payment/cancelled`, marked the transaction `Failed` with "Customer cancelled the payment.", and left the booking unpaid. IPN with an invalid signature returned `text/plain FAIL` rather than a CORS error.
8. With the project's placeholder credentials restored, `/api/health` reports `features.payments: false` and initiation returns a clean `503` with no new transaction.

## 7. Validation

- Client `npm run typecheck` — passed.
- Client `npm run lint` — passed.
- Server `npm run typecheck` — passed.
- Server `npm test` — passed: 2 test files, 45 tests.

## 8. Remaining issues

- Real SSLCommerz sandbox/live credentials are not present in `caterpro-server/.env` (`your_sandbox_store_id` / `your_sandbox_store_password`), so live hosted checkout is intentionally disabled until valid `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD` are configured (plus `API_PUBLIC_URL` reachable by SSLCommerz for callbacks/IPN). The integration was verified end-to-end against a local stub gateway.
- For production, set `NODE_ENV=production` with HTTPS `CLIENT_*` and `API_PUBLIC_URL` values; `env.ts` and `payment.service.ts` enforce HTTPS and approved gateway origins there.
- Temporary QA user, bookings, transactions, and notifications created for testing were deleted from the database; no production data was modified.
