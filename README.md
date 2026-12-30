# Baly Beach Resort — concept demo

A working, mobile-friendly demonstration of the proposed Baly Beach guest site and hospitality workflow. Built with React, TypeScript, Vite and `qrcode.react`.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite. Run `npm run build` to create `dist/`.

## Try the complete flow

1. Visit `/table/012`, add a food item and a drink, then choose **Simulate card payment** or **Pay cashier (demo)**.
2. Keep the order reference. Open `/staff` in another tab **in the same browser profile**.
3. For cash, visit **Cashier** and record the exact amount. Until then, kitchen and bar have no items to prepare.
4. Move the food through **Kitchen** and the drinks through **Bar**. Mark ready items delivered under **Floor service**.
5. Follow the updates on `/order/BB-…` and try **Request help**.
6. Reserve a sample visit at `/reserve`, then check it in under **Reception**. Toggle item availability under **Menu availability**.
7. Open `/qr-stands` from the staff overview to generate numbered printable stands. Those QR codes point to the current domain and table path.

## What is real in this demo

- Responsive guest pages, menu, QR table URLs, cart, order tracking, reservation form and printable QR layouts.
- Working order state transitions, separate kitchen/bar queues, cash gate, cashier recording, waiter delivery, assistance, check-in, menu availability and overview metrics.
- Sample records persist in this browser's `localStorage` and sync between tabs on the same origin. A reset button clears them.

## Before a real resort launch

**This is a concept demo, not a live reservation or payment system.** It does not have a server database, staff authentication, shared records across devices, real notifications, payment provider integration, settlement verification or production audit controls. Role switching and card payment are explicitly simulated. Do not deploy it as an operational checkout or print QR stands for guests yet.

Confirm the resort's branding, photography, amenities, menu, pricing, table count, capacity, hours, contact details, reservation policy and merchant account. Replace the external illustrative Unsplash photos with licensed/approved venue imagery. Then implement a durable backend, individual staff logins and role enforcement on the server, transaction and webhook verification, capacity-safe booking holds, persistent audit records and monitoring. Test the actual staff devices and internet coverage. The current browser-only data is intentionally unsuitable for production or cross-device demonstrations.

## Static preview deployment

This is a static Vite build. On Cloudflare Pages use build command `npm run build` and output directory `dist`. SPA routes such as `/table/012`, `/order/...` and `/staff` need the host to serve `index.html` for unknown paths. A public HTTPS URL must be available before the QR stands are printed or tested on a phone.
