# Loom script: "Apply coupon does nothing on mobile Safari" (target 4:30, max 5:00)

**Before you hit record**
- `npm install` and `npx playwright install webkit chromium` are done. `npm start` is running in a terminal.
- Open these windows: VS Code/Cursor with this project, a terminal running Claude Code (or Codex/Cursor agent), and a browser at localhost:3000.
- Make a branch now so you don't spend time on it during the video: `git checkout -b fix/coupon-mobile-safari`
- Close Slack, email and notifications. Set your screen zoom so text is readable (about 125%).
- Do one practice run off camera. Then reset with `git checkout . && git clean -fd`.
- Copy each prompt below into a notes file so you can paste instead of typing on camera.
- Use your own words. The lines below are a guide, not a script to read out.

---

## 0:00–0:20 · Intro
> "Hi, I'm [name]. I'll take the coupon ticket from report to client reply. I'll use Claude Code as my agent and Playwright's WebKit engine to test Safari, since that runs on any OS."

## 0:20–1:00 · Triage (AI turns the ticket into a plan)
Paste into the agent:
```
New client ticket: "On the checkout page, the 'Apply coupon' button does nothing on mobile Safari."
Before touching code: list the most likely causes of a button that does nothing only in Safari,
what info I'd need from the client (iOS version, coupon code, logged in or not), and a plan to reproduce it.
```
While it answers, say:
> "My first questions: is it every coupon or just one, which iOS version, and does it fail in desktop Safari too? 'Does nothing' with no error message usually means a JavaScript error that stops the click handler, a missing browser API, or an element covering the button. I'll reproduce it before guessing."

## 1:00–1:45 · Reproduce
Run `npm test` on screen.
> "Chrome passes, iPhone 15 WebKit fails. So the bug is real and it's engine-specific, not a backend problem."

Optional, if it's quick: `npx playwright open --device="iPhone 15" http://localhost:3000`. Type SAVE10, tap Apply, and nothing happens.

## 1:45–2:45 · Find the root cause and fix it
Paste into the agent:
```
The Mobile Safari Playwright tests fail and the Chrome ones pass. Find the root cause:
capture console/page errors in WebKit, trace them to the source, explain it in one sentence,
then propose the smallest safe fix. Don't change unrelated code.
```
Expected finding: `ReferenceError: Can't find variable: requestIdleCallback` in `analytics.js`. It's called on the first line of the submit handler, so the handler dies before the API call.
> "Safari doesn't support requestIdleCallback. An analytics helper from last sprint broke checkout. Two problems: the missing API, and analytics being able to break checkout at all."

Review the diff out loud before accepting it. Show that you read it, don't just click accept:
> "It falls back to setTimeout and wraps tracking in try/catch. Small, scoped, no behavior change in Chrome. I accept."

## 2:45–3:30 · QA with AI
Paste:
```
Add a regression test that fails if any uncaught page error happens during the coupon flow,
plus a test for an empty coupon code. Then run the full suite on both projects.
```
Show all tests green on Desktop Chrome **and** Mobile Safari.
> "Before release I'd also check on a real iPhone or BrowserStack, because emulation isn't 100%. I'd also grep the codebase for other Safari-unsupported APIs."

Bonus line if you have time: ask the agent to "search the repo for other uses of APIs not supported in Safari." This shows you think past the single bug.

## 3:30–4:00 · Ship
```bash
git add -A && git commit -m "Fix coupon button on Safari: fallback for requestIdleCallback"
gh pr create --fill     # or show the PR in GitHub
```
Ask the agent: `Write a PR description and one-line release note for this fix.`
> "The PR has the cause, the fix, and the test evidence. After review it goes to staging, I check it on the device, then release."

## 4:00–4:40 · Client reply
Paste:
```
Write a short, friendly client update: what was wrong (non-technical), that it's fixed and tested
on iPhone Safari, when it'll be live, and ask them to confirm on their phone. No jargon, no blame.
```
Read the draft and **edit it on camera**, even one sentence. That shows you own the message.

Example of where it should land:
> Hi [Client], thanks for flagging this. The coupon button wasn't working on iPhones because of a small tracking script that Safari doesn't support. It stopped the button before it could apply the code. We've fixed it, added an automated test on iPhone Safari so it can't come back unnoticed, and it'll be live by [time] today. Could you try a coupon on your phone once it's live and let me know? Thanks!

## 4:40–5:00 · Close
> "That's the flow: AI to plan, find and test, me checking every step and owning what goes to the client. Thanks for watching."

---
**Tips:** If the agent goes off track, say so and redirect it on camera. That counts in your favor. Don't speed-talk. If you run long, cut the optional manual repro, not the QA or the client reply.
