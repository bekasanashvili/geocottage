# Cottage rental marketplace: MVP specification

Items marked **(assumed)** were not answered by the product owner and are open to change.

## Summary

A marketplace where owners in Georgia list cottages and renters request dates. The owner accepts, the renter pays a 10% online deposit, and the booking is confirmed. The deposit is the site's commission. The renter pays the remaining 90% directly to the owner.

- Stack: Next.js (full stack), MongoDB Atlas, Vercel
- Languages: Georgian (default), English, Russian
- Style: warm and natural, with wood and forest tones and large photos
- Currency: GEL **(assumed)**

## Accounts

- Sign-in is by email and password, or by Google. Emails are not verified and passwords cannot be reset until the email service is added.
- Administrators must sign in with Google, because Google confirms the email address.
- Every account starts as a renter. "List my cottage" adds the owner role to the same account.
- Administrators are set by an email allowlist in the deployment settings **(assumed)**.

| Role | Required details | When |
| --- | --- | --- |
| Renter | Name, surname, Georgian personal number (11 digits) or passport number, phone number | At first booking |
| Owner | Name, surname, personal ID number, phone number | When becoming an owner |
| Owner | Ownership document upload, one per cottage **(assumed)** | When submitting a cottage |

Phone numbers are not verified in the MVP. International numbers are accepted.

## Booking flow

1. The renter picks dates and guests, sees the full price and refund terms, and sends a request.
2. The owner accepts or declines within 12 hours. Otherwise the request expires.
3. Acceptance blocks the dates and starts a 2-hour deposit hold. Only time between 09:00 and 22:00 in Tbilisi counts. For example, acceptance at 21:30 gives a deadline of 10:30 the next day.
4. The renter pays the deposit, and the booking is confirmed. If the deposit is not paid in time, the dates reopen.
5. After check-out, the booking is completed and the renter can leave one review.

| Status | Next statuses |
| --- | --- |
| `requested` | `accepted`, `declined`, `expired`, `cancelled` |
| `accepted` | `confirmed`, `expired`, `cancelled` |
| `confirmed` | `completed`, `cancelled` |

Rules:

- Several renters can request the same dates. Only one request can be accepted.
- The database must make a double booking impossible, even when two actions happen at the same moment.
- A payment that arrives after the hold expires confirms the booking only if the dates are still free. Otherwise it is refunded.

## Money

- Total = nightly prices + extra guest fees.
- The price for a night is the special price for that date if set, otherwise the weekend price (Friday and Saturday nights), otherwise the base price.
- The extra guest fee is per guest, per night, above a number set by the owner **(assumed)**.
- Deposit = commission percentage × total. The default is 10%, editable by the administrator.
- The price and commission are saved on the booking, so later changes do not affect it.

| Who cancels a confirmed booking | Deposit |
| --- | --- |
| Renter, 14 or more days before check-in | Full refund |
| Renter, less than 14 days before check-in | No refund |
| Owner, at any time | Full refund |

A booking made less than 14 days before check-in shows a clear non-refundable notice before payment.

No payment provider has been chosen. The MVP uses a simulated payment, which must be impossible to use in production. Bank of Georgia or TBC replaces it once a merchant agreement exists.

## Privacy

| Information | Before the deposit | After the deposit |
| --- | --- | --- |
| Cottage location | Approximate area | Exact address, to the renter |
| Renter name | Visible to the owner | Visible to the owner |
| Renter phone and ID number | Hidden | Visible to the owner |
| Owner phone | Hidden | Visible to the renter |

- ID numbers are encrypted in the database.
- Ownership documents are in private storage, visible only to the administrator and the owner who uploaded them.
- Exact coordinates are never sent to the browser before the deposit, including in map data.

## Pages

**Public**
- Home with search by region, dates and guests
- Results with price and amenity filters, and a map
- Cottage page with photos, amenities, rules, availability, price and reviews

**Renter**
- Booking request and deposit payment
- My bookings, with cancellation and reviews
- Favourites
- Profile

**Owner**
- Cottages: create, edit and submit for approval
- Calendar: bookings with renter information, manual blocks, special prices
- Requests: accept or decline
- iCal import and export links for Airbnb and Booking.com

**Administrator**
- Approve or reject cottages, with the ownership document
- Bookings, deposits, commission and refunds due
- Block users
- Hide reviews
- Change the commission percentage

## Cottage fields

Title, description, photos, region, exact address and map pin, maximum guests, amenities, base price, weekend price, included guests and extra guest fee, minimum nights, check-in and check-out times, house rules.

Titles and descriptions appear in the language the owner wrote. The interface and amenities are translated.

## Emails

- Owner: new request, booking confirmed, booking cancelled, cottage approved or rejected
- Renter: request accepted with the payment deadline, declined, expired, confirmed with address and contacts, cancelled

## iCal limitation

Airbnb and Booking.com refresh calendars on their own schedule, so a double booking between sites remains possible for a short time. The site re-imports the external calendar when the owner accepts a request, which reduces this risk.

## Not in the MVP

Chat, SMS, owner payouts and IBAN, automatic translation of descriptions, cleaning fee, native mobile apps.

## Build order

1. Project setup, Google sign-in, three languages, visual design
2. Owner registration, cottage form, photo upload, administrator approval
3. Search, filters, map, cottage page, favourites
4. Booking flow, simulated deposit, calendar, emails
5. Special prices, iCal, cancellations, reviews, remaining administrator tools
6. Deployment to Vercel, then the real bank integration

## Needed from the product owner

| Item | Needed for |
| --- | --- |
| Google OAuth client | Sign-in |
| MongoDB Atlas connection string | Database |
| Domain and brand name | Launch and sending email |
| Email service account | Notifications |
| Bank merchant agreement | Real deposits |
| Privacy policy and terms, checked by a lawyer | Storing ID numbers and taking deposits |
| Real cottages and photos | Launch |

Secrets go into `.env.local` and the Vercel settings, never into chat or the repository.
