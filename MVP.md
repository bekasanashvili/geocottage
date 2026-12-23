# Cottage rental marketplace: MVP specification

Items marked **(assumed)** were not answered by the product owner and are open to change.

## Summary

A marketplace where owners in Georgia list cottages and renters request dates. The owner accepts, the renter pays a 10% online deposit, and the booking is confirmed. The deposit is the site's commission. The renter pays the remaining 90% directly to the owner.

- Stack: Next.js (full stack), MongoDB Atlas, Vercel
- Languages: Georgian (default), English, Russian
- Name: GeoCottage
- Style: large mountain photos with teal and coral ("Glacier and coral")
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
2. The owner accepts or declines within 24 hours. Otherwise the request expires. This becomes 12 hours once emails work.
3. Acceptance blocks the dates. The renter has 24 hours to transfer the deposit to the site's bank account, with the booking code in the description, and to press "I have paid". Otherwise the dates reopen.
4. After "I have paid", the dates stay held until the administrator confirms the money or rejects the payment. Confirming the money confirms the booking.
5. After check-out, the booking is completed and the renter can leave one review.

| Status | Next statuses |
| --- | --- |
| `requested` | `accepted`, `declined`, `expired`, `cancelled` |
| `accepted` | `paid`, `expired`, `cancelled` |
| `paid` (waiting for the administrator) | `confirmed`, `expired`, `cancelled` |
| `confirmed` | `completed`, `cancelled` |

Rules:

- Several renters can request the same dates. Only one request can be accepted.
- The database must make a double booking impossible, even when two actions happen at the same moment.
- Check-in must be at least 3 days and at most 12 months away.
- A renter can have at most 3 open requests, meaning requests that are not yet confirmed.
- A request can carry a short message. Phone numbers, email addresses and links in it are refused.
- The owner sees the renter's name, message, dates, guests, the amount to receive on arrival, and the number of completed stays.
- When an owner cancels a confirmed booking, the administrator sees how often that owner has done so.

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

No payment provider has been chosen, so deposits are paid by bank transfer. The administrator enters the bank account on the settings page. Bank of Georgia or TBC card payments, with the original 2-hour hold, replace this once a merchant agreement exists.

Refunds are bank transfers too: the renter gives an IBAN when cancelling, and the administrator marks the refund as paid.

## Privacy

| Information | Before the deposit | After the deposit |
| --- | --- | --- |
| Cottage location | Approximate area | Exact address, to the renter |
| Renter name | Visible to the owner | Visible to the owner |
| Renter phone and ID number | Hidden | Visible to the owner |
| Owner phone | Hidden | Visible to the renter |

- ID numbers are encrypted in the database.
- Ownership documents are in private storage, visible only to the administrator and the owner who uploaded them.
- A deleted account loses its name, phone and ID number. Its past bookings keep only dates and amounts. It cannot be deleted while a booking is active.
- Exact coordinates are never sent to the browser before the deposit, including in map data.

## Pages

**Public**
- Home with search by region, dates and guests
- Results with price and amenity filters, and a map
- Cottage page with a photo gallery, amenities, rules, a two-month availability calendar, price, reviews, an owner introduction (first name and time on the site) and similar cottages
- Privacy, terms, help, contact and about. Each stays hidden until the operator's details are filled in on the settings page.

**Renter**
- Booking request and deposit payment
- My bookings, with cancellation and reviews
- Favourites
- Profile: bookings, saved renter details, account settings (name, password, language, sign out everywhere), delete account

**Owner**
- Cottages: create, edit and submit for approval
- Calendar, a month for one cottage: bookings with renter information, manual blocks, special prices
- Requests: accept or decline
- iCal import and export links for Airbnb and Booking.com

**Administrator**
- Approve or reject cottages, with the ownership document
- Bookings, deposits to confirm and refunds due
- Income per month
- Users: find, block and unblock
- Settings: bank account, operator's details
- Hide reviews
- Change the commission percentage

## Cottage fields

Title, description, photos, region, exact address and map pin, maximum guests, amenities, base price, weekend price, included guests and extra guest fee, minimum nights, check-in and check-out times, house rules.

Titles and descriptions appear in the language the owner wrote. The interface and amenities are translated.

## Reviews

Only renters with a completed stay can write one. It is visible at once. The owner can reply once, and the administrator can hide it.

## Emails

Postponed. Until then a number in the header shows what is waiting for the user.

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
4. Booking requests, deposit by bank transfer, My bookings, owner requests, deposit confirmation, settings
5. Owner calendar and availability calendar, full profile
6. Gallery, reviews, owner introduction, similar cottages, remaining administrator tools
7. Information pages
8. Emails, special prices, iCal, then the real bank integration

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
