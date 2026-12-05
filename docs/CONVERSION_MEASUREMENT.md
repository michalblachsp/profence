# Conversion measurement and operational reconciliation

## Code change (27 October 2026)

After an acknowledged contact submission or confirmed demo, emit `generate_lead`
with `lead_type=contact|demo`. Keep `contact_success` and
`demo_booking_success` as diagnostic events. Pending bookings, button clicks,
validation failures and SMTP owner-delivery failures are not leads.

Deduplicate each contact submission using a random UUID held only in memory;
never send that ID or contact field values to Google. Confirmed demo polling
retains its existing once-per-page protection. Do not replay successes that
occurred without statistics consent after a later grant.

Receipt by the team mail server defines contact acceptance. Failure of the
customer acknowledgement must not turn an accepted inquiry into HTTP 500.
The API now returns `confirmationPending` and logs `contact_lead_received` once
after owner SMTP acknowledgement, independently of optional analytics consent.
These operational logs contain no form fields, IPs or click IDs. They are not
Google Analytics events, a durable CRM outbox, or proof of human inbox delivery.

## Remaining account configuration (not applied by this PR)

Property: GA4 usterka-lp, 531765070, stream G-B12R6YDNES.

1. Mark `generate_lead` as a key event, counted once per event.
2. Add an event-scoped custom dimension for `lead_type` if breakdown is needed.
3. In Google Ads account 198-869-7211 import exactly that GA4 key event as the
   primary lead conversion (count One for lead acquisition). Check that it is
   included in the campaign's goal before declaring campaign measurement ready.
4. Keep legacy success events and automatic form_start/form_submit out of primary
   acquisition goals to avoid counting the same submission twice.
5. Validate DebugView and Ads diagnostics with a clearly labelled test. A test
   that sends mail, creates meetings or CRM records needs explicit test data and
   cleanup; unit tests in this PR do not call those live services.

Code and account configuration must both ship. Emitting `generate_lead` alone
does not mark it as a key event or import it into Ads. No historical conversion
or ad attribution is fabricated by this change.

Reference: https://developers.google.com/analytics/devguides/collection/ga4/reference/events#generate_lead

## Daily reporting contract

Report separately: confirmed CRM/email inquiries, confirmed demo bookings,
actual organization creations, GA4 measured leads and Ads-attributed conversions.
Zero in Ads is not proof of zero business inquiries. Inspect CRM and email
before reporting that no lead exists. Marketing attribution remains unknown
unless supported by consented source/campaign data; never divide all ad spend
by a website inquiry and call it paid CPA without that link.

The current landing contact handler sends mail but does not sync contacts to CRM
(the durable CRM worker currently handles demos). Treat mail as an additional
operational source until a tested idempotent contact CRM outbox is implemented.

## Production organization audit (read only)

Project maintly-usterka-prod, organizations collection. Read records created
since 2026-10-22 with createdAt, creationSource, name, alias and isActive only.
Distinguish ONBOARDING_SELF_SIGNUP from administrator-created, test, demo and
migrated records. Inspect the actual onboarding source and attribution fields
before assigning a source. Creation time alone does not prove acquisition by ads.
Do not read user snapshots/contact data unless needed to disambiguate a record.

Firebase data has not been queried in this change: the available browser is at
Google sign-in and the Firebase connection is not yet available. Do not report
zero new organizations while this audit is blocked.

The application at app2.usterka.net intentionally has no verified cross-domain
consent integration in the landing code. Do not decorate links with user IDs,
enable app2 linking or emit organization-created conversions from clicks.
Application-side organization creation measurement needs its own confirmed
consent and backend-success integration.

## Release

Build with SEO_ENV=production, SEO_SITE_URL=https://www.usterka.net and
SEO_DOMAIN_CONFIRMED=true. Deploy hosting and contactForm together. Verify
indexable production HTML and canonical URLs after release. This PR has not
been deployed and does not alter production Firestore.
