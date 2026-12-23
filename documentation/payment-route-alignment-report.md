# Payment Route Alignment Report

## Summary

The existing frontend routes already match the Assignment-10_CAT_0015 payment route responsibilities. No route migration, API change, callback URL change, or redirect was needed. A smoke test exposed a missing toast context on the three payment result pages; those pages now provide the existing `ToastProvider`. Payment verification, initiation, gateway behavior, and payment APIs were not changed.

## Route mapping

| Assignment route | Existing implementation | Responsibility |
| --- | --- | --- |
| `/dashboard/customer/payments` | `app/dashboard/customer/payments/page.tsx` | Customer payment history and completed bookings with eligible payment actions. |
| `/dashboard/customer/bookings/[id]` | `app/dashboard/customer/bookings/[id]/page.tsx` | Booking and payment status details, with Pay Now routed to the payment page when eligible. |
| `/payment/[bookingId]` | `app/(public)/payment/[bookingId]/page.tsx` | Booking summary and full payable amount, with payment initiation through the existing backend. |
| `/payment/success` | `app/payment/success/page.tsx` | Server-verified success result UI. |
| `/payment/failed` | `app/payment/failed/page.tsx` | Failed payment result UI. |
| `/payment/cancelled` | `app/payment/cancelled/page.tsx` | Cancelled payment result UI. |

No previous payment-initiation route was found that required migration. No backward-compatible redirects were added.

## Navigation and payment flow

- `constants/customer.ts` defines the canonical customer payments route and `customerPaymentRoute(bookingId)`.
- Customer booking lists, booking details, and completed unpaid bookings in payment history use that route builder for Pay Now.
- Result pages link back to customer payments and bookings.
- The browser sends the booking ID to the existing same-origin customer proxy; it does not supply a trusted amount.
- The customer proxy forwards the allow-listed requests to the Express API and requires a customer session. The backend independently checks ownership, `Completed` booking status, and unpaid/duplicate-payment status, then derives the amount from the booking.
- The result UI retrieves the transaction status from the backend. A gateway redirect alone is not treated as proof of payment.

## Preserved backend APIs and callbacks

The customer proxy and Express endpoints remain unchanged:

- `GET /api/payments` - payment history.
- `GET /api/payments/:id` - transaction detail.
- `POST /api/payments/initiate` - initiation using a booking ID.
- Existing server callback endpoints: `/api/payments/callback/success`, `/api/payments/callback/fail`, `/api/payments/callback/cancel`, and `/api/payments/ipn`.

The server still sends SSLCommerz callback and IPN URLs using its configured API public URL. Its client return URL settings remain `CLIENT_PAYMENT_SUCCESS_URL`, `CLIENT_PAYMENT_FAIL_URL`, and `CLIENT_PAYMENT_CANCEL_URL`; code defaults point to `http://localhost:3000/payment/success`, `/payment/failed`, and `/payment/cancelled`. No production environment values were inspected or changed.

## Files changed

- `app/payment/success/page.tsx` - wrapped the existing result view in `ToastProvider`.
- `app/payment/failed/page.tsx` - same provider wrapper.
- `app/payment/cancelled/page.tsx` - same provider wrapper.
- `documentation/payment-route-alignment-report.md` - this report.

No server files, payment services, schemas, payment calculations, gateway settings, or callback handlers were modified.

## Validation

- Client `npm run typecheck` - passed.
- Client `npm run lint -- app/payment/success/page.tsx app/payment/failed/page.tsx app/payment/cancelled/page.tsx` - passed.
- Server `npm run typecheck` - passed.
- Server `npm test` - passed: 2 test files, 37 tests.
- Browser-loaded and refreshed `/payment/success`, `/payment/failed`, and `/payment/cancelled`; all render without the prior missing-provider error. With no transaction reference, the result UI correctly displays verification pending and does not claim payment success.
- No real payment was initiated.

Customer history, booking details, and booking-specific payment data require an authenticated customer session; that authenticated end-to-end flow was not available for this smoke test. The customer-only routes therefore were not verified with customer data, and no production build was run.
