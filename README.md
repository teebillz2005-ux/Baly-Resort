# Baly Beach Resort + Mystery — concept demo

This demo uses Cloudflare Workers static assets and one SQLite-backed Durable Object. The 16 menu items, prices and illustrative Unsplash photos are samples. No money is collected. Use fictional booking details only.

The beach and Mystery background films include H.264 MP4 versions for iPhone and other mobile browsers. They load and autoplay silently as soon as they come into view, without a playback overlay. Mobile browsers see the film drawn on a canvas so native play and pause controls cannot appear over it; if autoplay is blocked, the still photograph remains visible. The original WebM masters remain in `public/`. Every club drink card has its own real photograph. Some photographs show a different brand or expression, as marked in the demo; neither the images nor prices verify what Mystery stocks. The floating bottle-service pages are concept photography, not images of Mystery or its staff.

### Concept photography credits

The original four bottle photos in `public/drinks/` are from Unsplash: Katya Azimova (`champagne.jpg`), Venkatesan P (`cognac.jpg`), Jon Lanzieri (`tequila.jpg`) and Oskar Kadaksoo (`whisky.jpg`). New photos are linked to their sources below. Wikimedia photos were served at reduced dimensions; credit and license are retained here.

| Local image | Source and license |
| --- | --- |
| `ace.jpg` | [Wallytraud, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Armand_de_Brignac.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `cristal.jpg` | [Ines Hegedus-Garcia, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Louis_Roederer_Cristal.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `louis.jpg` | [JerryLee, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Louis_XIII_de_R%C3%A9my_Martin_Grande_Champagne_Cognac.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `hennessy-xo.jpg` | [Dmitrij Rodionov, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cognac_Hennessy_XO.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `patron.jpg` | [Anonymous editor2066, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tequila_Silver,_Reposado,_and_Anejo.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `dom.jpg` | [Unsplash](https://unsplash.com/photos/D0qS6PIgaoU), Unsplash License |
| `hennessy-vsop.jpg` | [Unsplash](https://unsplash.com/photos/pjC0sQjWdb0), Unsplash License |
| `clase.jpg` | [Unsplash](https://unsplash.com/photos/9PioiGEBDeg), Unsplash License; a different tequila bottle, illustrative only |
| `don-70.jpg` | [Unsplash](https://unsplash.com/photos/ycRSPkfAWKk), Unsplash License; a different Don Julio expression |
| `macallan.jpg` | [Unsplash](https://unsplash.com/photos/DEcPjFddJpw), Unsplash License; miniature bottles |
| `golden.jpg` | [Unsplash](https://unsplash.com/photos/FXv_ZfectQQ), Unsplash License |
| `rose.jpg` | [Unsplash](https://unsplash.com/photos/pXyNqLpNqAU), Unsplash License |
| `water.jpg` | [Unsplash](https://unsplash.com/photos/7Zlds3gm7NU), Unsplash License |
| `arrival.jpg` | [Unsplash](https://unsplash.com/photos/jstWaSN9Kgw), Unsplash License |
| `sparklers.jpg` | [Unsplash](https://unsplash.com/photos/CphBt_efS04), Unsplash License |
| `bottle-girls.jpg` | [Phat Doan, Pexels](https://www.pexels.com/photo/women-with-champagne-bottles-walking-among-the-crowd-in-a-nightclub-26794173/), Pexels License |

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
