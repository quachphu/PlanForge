---
name: Pro Subscriptions
description: Real payment integration that turns the mocked upgrade prompt into an actual checkout flow and activates the full Pro tier.
effort: small
---

The upgrade prompt exists. The Pro features are described. The only missing piece is the ability to pay. This converts the mockup into a real commercial tier.

## What it looks like

- The upgrade modal becomes a real checkout: monthly and annual pricing shown side-by-side, with the annual plan noting "2 months free"
- Payment is handled inline — no redirect to a third-party page
- After a successful payment, the user's tier flips to Pro immediately: project limit disappears, Pro features unlock
- A "Billing" section appears in Settings: current plan name, next billing date, and a "Manage billing" link that opens the Stripe customer portal for cancellation and payment method updates
- Failed payment notification sent by email, with a grace period before downgrade

## Key details

- Monthly and annual plans only at launch — no per-project or usage-based pricing
- Cancellation flows through the Stripe customer portal; no custom cancel UI needed
- After cancellation, Pro access continues until the end of the paid period, then downgrades gracefully
- Manually-set Pro accounts in the database (test users, comped accounts) are unaffected
- Pricing is not specified here — that is a product/business decision made at launch

~~~
Integrate Stripe Checkout (embedded Elements, not a redirect). Add `stripeCustomerId` and `stripeSubscriptionId` to the users table. A webhook handler method processes `invoice.payment_succeeded`, `invoice.payment_failed`, and `customer.subscription.deleted` to keep `tier` in sync. The existing upgrade modal UI shells out to the checkout component; the "coming soon" copy is replaced with real pricing.
~~~
