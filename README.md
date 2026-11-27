# Smart Campus Room Availability Checker

Course project for AI-Driven Software Engineering (KBTU).
A student picks a room and a time interval and the app says if the room is
available. All rooms and bookings are fictional sample data in `src/data.ts`.
There is no backend, no login and no database, and checking never creates a
booking.

Live demo (Practice 12): https://smart-campus-explain-b8an.bolt.host

## Run

```bash
npm install
npm run dev        # local dev server
npm test           # Vitest, 52 tests
npm run lint
npm run typecheck
npm run build
```

## Booking rules

`checkAvailability()` in `src/lib/availability.ts` is pure and deterministic.
It checks in this order:

1. both times are valid `HH:MM`
2. the interval is inside 00:00-24:00
3. start is before end
4. start is after the current time
5. the booking is at most 120 minutes
6. the room is not blocked
7. no overlap with an existing booking (touching endpoints are allowed,
   e.g. 10:00-11:00 next to 11:00-12:00)

## Project structure

- `src/data.ts` - fictional rooms and bookings
- `src/types.ts` - shared types, `CheckOutcome` with `reasonCode`
- `src/lib/availability.ts` - the rule engine
- `src/lib/availability.test.ts` - booking rule tests (T01-T19, R01-R08, P01-P03)
- `src/lib/explain/` - optional explanation feature (see below)
- `src/components/ExplainCard.tsx` - explanation card under the result
- `src/App.tsx` - UI
- `AGENTS.md` - rules for coding agents working on this repo

## History by practice

Older commits (Oct-Nov, first Bolt import and "Update ..." commits) are from earlier practices and assignments. The commits below are Practice 11 and Practice 12.

### `d23c5ba` Practice 11: risk review baseline (30 tests)

Read-only risk review of the checker in Bolt, risk register, AGENTS.md
audit and two mitigations for the top risks.

- R1 invalid time input: timeStringToMinutes() now returns NaN for
  anything that is not a valid HH:MM (0-23 / 0-59), and checkAvailability()
  rejects non-finite times with "Please enter a valid start and end time."
- R2 frozen current time: App.tsx keeps the current time fresh instead of
  using the value from the first render.
- availability.test.ts: new block "Practice 11 risk regression"
  (P01-P03) written before the fix; old assertions not changed.
- AGENTS.md added: project rules for coding agents (no backend, login,
  database, secrets or new dependencies; agents do not publish).

Result: npm test 30 passed, lint and typecheck ok.

### `67065ea` Practice 12: Explain availability with mock LLM adapter, validation, timeout and fallback

Optional "Explain availability" button under the result panel. The
deterministic checker stays the only source of the status.

- src/types.ts, src/lib/availability.ts: every result gets a reasonCode
  (AVAILABLE, INVALID_TIME, OUT_OF_RANGE, START_NOT_BEFORE_END, PAST_TIME,
  TOO_LONG, ROOM_BLOCKED, OVERLAP). Order of checks and messages unchanged.
- src/lib/explain/types.ts: contract { roomLabel, start, end, isAvailable,
  reasonCode } -> { explanation }, input and output validation
  (label 1-60 chars, HH:MM, known code; output <= 300 chars,
  <= 2 sentences, no HTML or markdown).
- src/lib/explain/mockAdapter.ts: mock adapter, every answer starts with
  [MOCK]; modes normal / slow / error / missing key. No API key, no fetch.
- src/lib/explain/index.ts: explainAvailability() with 3 s timeout and a
  deterministic fallback built from reasonCode.
- src/components/ExplainCard.tsx, src/App.tsx: separate box marked as
  "Generated explanation (mock) - not the confirmed result".
- explain.test.ts: 21 tests; README and AGENTS.md updated.

Result: npm test 51 passed, lint, typecheck and build ok.

### `705b303` Practice 12: prompt C, fix stale explanation and narrow markdown check (52 tests)

- prompt.ts: system instruction replaced by prompt C, chosen after
  comparing three prompts (vague, medium, strict) on available, overlap
  and too-long-with-injection inputs.
- Fix 1, stale explanation: ExplainCard gets a key from room, start, end
  and reasonCode, so changing the input removes the old explanation (before
  it could say "is free" under an "Unavailable" status). Mock mode select
  is disabled while loading.
- Fix 2, markdown check: one broad regex that rejected plain text with ~ #
  or _ replaced by checks for **bold**, __bold__, `code`, # headings and
  [text](url). New test for plain text with ~ and #, four new assertions.
- availability.ts and availability.test.ts not changed.

Result: npm test 52 passed (30 booking + 22 explanation), lint and
typecheck ok, build ok.

### This commit: Docs

README with run commands, booking rules, project structure and this history.

## Explain availability (mock LLM)

Optional feature on top of the deterministic checker. The checker
(`src/lib/availability.ts`) stays the single source of truth: the status shown
in the result panel never changes because of the explanation.

### How it works

1. The result panel gets a new button, **Explain availability**, below it.
   Nothing is generated until the user clicks it.
2. On click, the app builds a structured request
   (`{ roomLabel, start, end, isAvailable, reasonCode }`), validates it
   (label 1–60 chars, times in `HH:MM`, `reasonCode` from the known list,
   `isAvailable` matching `reasonCode`), and hands it to the adapter.
3. `explainAvailability()` calls the adapter with a **3 second timeout**. The
   current adapter is a **mock**: it labels every reply with `[MOCK]` and builds
   the text only from the structured fields — never from booking titles or
   `bookedBy` names, which are not sent.
4. The adapter's reply is validated before display (non-empty, ≤ 300 chars,
   ≤ 2 sentences, no HTML or markdown). Any failure — invalid input, slow
   response, provider error, missing key, bad output — shows a safe
   deterministic fallback built from the confirmed `reasonCode`. The status
   above is never changed by the explanation.

### Files

- `src/lib/explain/prompt.ts` — short system instruction string.
- `src/lib/explain/mockAdapter.ts` — mock adapter, clearly labeled as mock.
- `src/lib/explain/types.ts` — request/response types and validation helpers.
- `src/lib/explain/index.ts` — `explainAvailability()` with timeout, input and
  output validation, and the fallback builder.
- `src/lib/explain/explain.test.ts` — Vitest tests for all of the above.
- `src/components/ExplainCard.tsx` — the card under the result panel: button,
  "Mock mode" select (normal / slow / error / missing key) and the visibly
  distinct explanation box.

### Mock mode select

Use the dropdown inside the explanation card to simulate adapter behaviour:

- **Normal** — returns a `[MOCK]`-labeled explanation.
- **Slow (timeout)** — adapter takes longer than the 3s limit → fallback.
- **Error** — adapter reports a provider error → fallback.
- **Missing key** — adapter reports a missing API key → fallback.

### Swapping in a real provider

Replace `mockAdapter` in `src/lib/explain/mockAdapter.ts` with a real backend
call. Keep the same `ExplainResponse` contract, the same validation, and the
3 second timeout. Do not put API keys in client code — call your own backend.

### Known limitations

- No real LLM call: the project has no server, so only the mock adapter exists.
- Timers of the timeout and slow mode are not cleared.
- A name with "Dr." or "St." is counted as more than one sentence and falls back.
- The fallback is shown under the same "Generated explanation (mock)" header.

## Practice 13 — code-based vs low-code

The same availability contract was built twice and tested with the same 8 cases (T1–T8).

### Code-based (this React app)

- `src/lib/contract.ts` — `validateDuration()` and `checkContract()`: takes start
  time + duration + "room is blocked" and calls the unchanged `checkAvailability()`.
- `src/lib/contract.test.ts` — T1–T8 plus 3 duration edge cases (11 tests).
- `src/lib/reasons.ts` — reason codes, new `INVALID_DURATION`.
- `src/App.tsx` — duration input, "Room is blocked" switch, reason code shown,
  one column below 640px.
- `availability.ts`, `availability.test.ts` and `data.ts` are byte-identical to Practice 12.

Run: `npm install && npx vitest run` → 3 files, 63 tests.

### Low-code (Appsmith)

- `lowcode/smart-campus-low-code-a6.json` — Appsmith export of the app rebuilt in Assignment 6 (Import application in Appsmith).
- `lowcode/Checker.js` — the JS object with the rules (copy of the one in the export).
- `lowcode/contract.md` — the shared contract and test list.

Simulated parts: bookings are a static array, the rules are a JS object (no visual
rule for overlap), start time is a text input with a regex, tests run in a hand-made
harness with "now" fixed at 14:00.

### Known issue (fixed in Assignment 6)

`npm audit --omit=dev` reported 1 high (`ws`, via the unused `@supabase/supabase-js`).
Removed in Assignment 6 (commit 8fe4094), now 0 runtime vulnerabilities.

## Assignment 6 — code vs low-code, agentic review, security

Branch `assignment-6`, tag `baseline` = d96ff95 (Practice 13 end state).

### Layers (Task 2)

- `src/lib/validation.ts` — input validation only: `validateDuration()`, `validateStartTime()`
  (strict HH:MM, trimmed), error messages.
- `src/lib/contract.ts` — core logic: `checkContract()` takes validated values and the
  current time, calls `checkAvailability()` and returns `{ available, reasonCode, message }`.
- `src/lib/present.ts` — output: `toResultView()` turns a result into heading, tone,
  message and the "Reason code" line used by the result panel in `App.tsx`.
- `src/lib/defaults.ts` — default start time for the form (never later than 23:59).

### Build and run

```bash
npm ci
npm run dev          # http://localhost:5173
npx vitest run       # 107 tests
npm run typecheck && npm run lint && npm run build
npx vite preview     # serves dist on http://localhost:4173
npm audit --omit=dev # found 0 vulnerabilities
```

### Test clock

Both versions have an optional "Test clock (HH:MM)" field. If it holds a valid time, the
check uses it as "now" instead of the real clock (`src/lib/clock.ts`, in Appsmith the
TestClockInput widget passed to `Checker.check`, which calls `Checker.resolveNow`). The rules are the same; empty field = real clock.
The common test suite (T1-T11) runs with the test clock at 14:00, T12 with the real clock.

### Fixes after the agentic review

- F1 `0ff2938` end time 24:00 was shown as "12:00 PM", now "12:00 AM".
- F2 `54ba0fc` start time must be strict HH:MM (":" or "15:" were accepted as times).
- F3 `dc6c356` default start time late in the evening was "24:00"/"24:30" (invalid).
- F11 `8fe4094` unused `@supabase/supabase-js` removed (only runtime vulnerability).
- `45b1642` regression tests for the findings (`src/lib/review-verify.test.ts`).
