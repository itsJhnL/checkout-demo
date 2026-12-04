# Checkout demo: "Apply coupon does nothing on mobile Safari"

A small checkout page with a real bug that only shows up in Safari. It's built so you can work the ticket on screen.

## Setup (Windows, Mac or Linux; no iPhone needed)

```bash
npm install
npx playwright install webkit chromium
npm start            # http://localhost:3000
```

Playwright's **WebKit** browser uses Safari's engine, so you can reproduce the Safari bug on Windows too.

```bash
npm test             # Chrome passes, Mobile Safari (iPhone 15) fails
npm run test:safari  # only the Mobile Safari project
npx playwright open --device="iPhone 15" http://localhost:3000   # click around in mobile WebKit by hand
```

Valid coupons are `SAVE10` and `WELCOME20`.

**Don't read the spoiler below before you record.** Your AI tool should find the cause on camera.

<details>
<summary>Spoiler: root cause and fix</summary>

`public/analytics.js` calls `requestIdleCallback`, which Safari doesn't support. In Safari that line throws `ReferenceError`. It runs as the first line of the coupon submit handler, so the handler stops before the API call and nothing happens on screen. The fix is to fall back to `setTimeout` and make tracking unable to break the page (try/catch). Then add a regression test that fails on any uncaught page error.
</details>
