# Baly Beach Resort + Mystery — concept demo

This demo uses Cloudflare Workers static assets and one SQLite-backed Durable Object. The 16 menu items, prices and illustrative Unsplash photos are samples. No money is collected. Use fictional booking details only.

The beach and Mystery background films include H.264 MP4 versions for iPhone and other mobile browsers. They load and autoplay silently as soon as they come into view, without a playback overlay. Their still photographs remain visible when data is slow, motion is reduced or autoplay is blocked by the browser. The original WebM masters remain in `public/`. Every club drink card shows a real photograph from its category, but these are illustrative and may depict another brand or expression; they do not verify that Mystery stocks the named product. The four bottle photographs in `public/drinks/` are from Unsplash: Katya Azimova (champagne), Venkatesan P (cognac), Jon Lanzieri (tequila) and Oskar Kadaksoo (whisky).

## Mystery nightclub walkthrough

1. Scroll the home page from the light resort experience into the dark Mystery section, or open `/mystery` directly. All club photography, table names and prices are illustrative.
2. Open `/mystery`, choose a date and table from the live availability picker, then complete the booking on `/mystery/book` with fictional details. Refresh or open another browser to see booked tables disabled for that date. The staff workspace's **Mystery nightclub** tab shows the reservation and can check it in. This is a demo reservation, not a booking with the venue.
3. Open `/mystery/qr` to view or print five club QR stands. Their scan targets use the current site origin, so deploy to HTTPS before printing or testing from another phone. Open `/mystery/table/V03`, request bottle service or call a waiter. Staff see the request under **Mystery nightclub** and can advance its status; the guest page updates every few seconds. No payment or inventory deduction occurs.
4. Mystery bookings, bottle requests and waiter calls live in a separate part of the demo state. Reset demo data from the manager view clears both venues' sample transactions while keeping the resort menu and event definitions.

Only the manager can check in VIP bookings. Manager, bar and floor staff can progress bottle requests; manager and floor staff resolve waiter calls. Real deployment requires venue-approved table layout, menu, entry policy, individual staff accounts, payment integration and abuse controls.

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
