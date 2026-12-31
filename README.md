# Baly Beach Resort — concept demo

This demo uses Cloudflare Workers static assets and one SQLite-backed Durable Object. The 16 menu items, prices and illustrative Unsplash photos are samples. No money is collected. Use fictional booking details only.

## Run and deploy

Use Node 22.12+ and npm ci. Run npm test for order rules. Run npx wrangler@4 dev for the full application including the API. Vite alone serves only the frontend. Deploy the main branch with npx wrangler@4 deploy from the repo root. Wrangler builds dist with npm run build and applies the Durable Object migration. Keep the workers.dev URL enabled. Use the deployed HTTPS address for phone tests.

## Walkthrough

1. Sign into /admin or /staff with the demo password supplied separately. Open Table QR codes and scan a numbered stand with another device.
2. At /table/012 or another numbered table, add meals and drinks. Simulate a card payment or choose cash. Leave the tracking link open.
3. The admin overview refreshes every three seconds. Cash orders wait for cashier confirmation. Process items under Kitchen and Bar, then deliver under Floor service. Try Request help on the guest phone.
4. Under Tables, search by table, waiter or ticket reference. Assign a waiter by name. Close the visit after every round has been delivered and help requests are resolved. The demo retains the latest 200 orders plus open visits and 100 bookings. Tracking links include a private random order ID.

## Menu and access

Sign in again after upgrading. The manager opens Staff access to generate separate kitchen, bar, floor and cashier passwords. Rotating one invalidates that station’s previous sessions. Waiter names help route orders and do not identify the signed-in individual.

The manager publishes dishes and edits prices under Menu & prices. Drinks route to the bar. All other categories route to the kitchen. Each station can mark its own items sold out or available. Existing orders keep their quoted prices. A stale checkout is rejected if a price changed.

## Cash drill

Submit a cash ticket at Table 012. Check that kitchen and bar cannot start it. The cashier or manager checks the table and reference, enters tender, counts the money and hands back change before confirming. For a ₦15,000 ticket with ₦20,000 received, return ₦5,000. One receipt adds ₦15,000 to the drawer. Unpaid tickets may be cancelled with a reason. Paid tickets cannot be cancelled through this flow.

At shift close, count net cash sales excluding opening float. Explain any variance. Pending orders stay unpaid. Daily inventory follows delivery time, so it may differ from receipts. The demo retains the latest 31 closed shifts and 200 cancellations. Reset requires reconciling receipts and resolving open cash visits. It clears orders, reservations, availability and daily inventory across devices while preserving the catalog, staff access, closed shifts and cancellation history.

## Demo limits

The Worker checks a digest of a randomly generated demo password and issues eight-hour HttpOnly sessions. To replace the default, set ADMIN_SHA256 to the lowercase SHA-256 hex digest of a fresh high-entropy password in Worker secrets. Existing sessions expire independently. Never commit credentials. This shared login, simulated payment flow and bounded demo queue are unsuitable for real transactions. Add individual accounts, abuse controls, retention policies and payment verification before operating with guests.

## Repeat visits and daily inventory

In the same browser tab, open Order more, then choose new items or use Order again to add a previous round to the basket. Review before sending. The last 30 order IDs stay in that tab. Each order is tracked independently. Table numbers alone do not grant access to other guests’ orders.

Daily inventory records delivered menu units and their value in Lagos time. A partly served order counts towards completed orders only on final delivery. Cash and simulated card totals are separate. The CSV covers the selected service day. The demo keeps 31 days with delivery activity, starting when this version is installed. Earlier deliveries have no reliable timestamp and are excluded. This is a service report, not a count of raw ingredients. Reset demo clears the report.

## Manager demo

Open /admin and choose Add meal or drink, Edit prices or Add event. Menu & prices can highlight a single chef’s pick. A sold-out pick loses its promotion until available again. Photos are public, resized on the device and stored separately in SQLite. Use only photos approved for publication. Photo uploads persist even if you cancel the form.

Upcoming public listings appear on the home page and /events. Copy the event address or show its QR code. Enugu local time applies. Reservations are demo guest-list entries for 1–8 people per request, independent of ordinary dining slots. No money is collected. Use fictional information. Reception can search by event name and check parties in. Unlisting stops new bookings but keeps the guest list. Demo reset clears bookings and preserves event definitions. The sample Sunset Sessions listing is fictional.

Before real use, configure retention and deletion of photos and RSVP records, abuse controls, payment verification and production capacity policies. The existing 100-record reservation cutoff exempts event bookings.
