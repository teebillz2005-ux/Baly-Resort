# Baly Beach Resort — concept demo

This demo uses Cloudflare Workers static assets and one SQLite-backed Durable Object. The 16 menu items, prices and illustrative Unsplash photos are samples. No money is collected. Use fictional booking details only.

## Run and deploy

Use Node 22.12+ and npm ci. Run npm test for order rules. Run npx wrangler@4 dev for the full application including the API. Vite alone serves only the frontend. Deploy the main branch with npx wrangler@4 deploy from the repo root. Wrangler builds dist with npm run build and applies the Durable Object migration. Keep the workers.dev URL enabled. Use the deployed HTTPS address for phone tests.

## Walkthrough

1. Sign into /admin or /staff with the demo password supplied separately. Open Table QR codes and scan a numbered stand with another device.
2. At /table/012 or another numbered table, add meals and drinks. Simulate a card payment or choose cash. Leave the tracking link open.
3. The admin overview refreshes every three seconds. Cash orders wait for cashier confirmation. Process items under Kitchen and Bar, then deliver under Floor service. Try Request help on the guest phone.
4. Test availability, reservations and reception. Reset demo data clears all devices. Only the latest 200 orders and 100 bookings are retained. Tracking links include a private random order ID.

## Demo limits

The Worker checks a digest of a randomly generated demo password and issues eight-hour HttpOnly sessions. To replace the default, set ADMIN_SHA256 to the lowercase SHA-256 hex digest of a fresh high-entropy password in Worker secrets. Existing sessions expire independently. Never commit credentials. This shared login, simulated payment flow and bounded demo queue are unsuitable for real transactions. Add individual accounts, abuse controls, retention policies and payment verification before operating with guests.

## Repeat visits and daily inventory

In the same browser tab, open Order more, then choose new items or use Order again to add a previous round to the basket. Review before sending. The last 30 order IDs stay in that tab. Each order is tracked independently. Table numbers alone do not grant access to other guests’ orders.

Daily inventory records delivered menu units and their value in Lagos time. A partly served order counts towards completed orders only on final delivery. Cash and simulated card totals are separate. The CSV covers the selected service day. The demo keeps 31 days with delivery activity, starting when this version is installed. Earlier deliveries have no reliable timestamp and are excluded. This is a service report, not a count of raw ingredients. Reset demo clears the report.
