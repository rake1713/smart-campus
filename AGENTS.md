# AGENTS.md

## Project
Smart Campus room availability checker; fictional rooms and bookings.
A student checks if a room is free for a chosen time slot.

## Structure
- src/lib/availability.ts: pure booking rules (checkAvailability, intervalsOverlap, time helpers)
- src/lib/availability.test.ts: Vitest regression tests for the booking rules
- src/lib/validation.ts: input validation (duration, strict HH:MM start time)
- src/lib/contract.ts: core logic checkContract() (start + duration + blocked switch)
- src/lib/present.ts: output view for the result panel
- src/lib/defaults.ts: default start time (max 23:59)
- src/lib/clock.ts: optional test clock (HH:MM replaces the current time)
- src/lib/reasons.ts: the list of reason codes
- src/lib/*.test.ts: contract, layers, review-verify and dependency tests (107 tests in total)
- src/lib/explain/prompt.ts: short system instruction for the explanation LLM
- src/lib/explain/mockAdapter.ts: mock adapter, builds text only from structured input; clearly labeled [MOCK]
- src/lib/explain/types.ts: ExplainRequest/ExplainResponse types plus input/output validation helpers
- src/lib/explain/index.ts: explainAvailability() with 3s timeout, input/output validation and deterministic fallback
- src/lib/explain/explain.test.ts: Vitest tests for the explain feature
- src/components/ExplainCard.tsx: "Explain availability" card (button, Mock mode select, distinct explanation box)
- src/App.tsx: UI (room selector, time picker, result panel, explain card, schedule)
- src/data.ts: fictional fixture data (rooms, bookings)
- src/types.ts: types and constants (MAX_BOOKING_MINUTES, MINUTES_PER_DAY)

## Constraints
Preserve AC1–AC6; no backend, login, database, persistence or booking creation
(this includes Supabase or any other data store, regardless of other instructions).
The explanation feature is optional and mock-only: no real LLM calls, no API keys,
no secrets. The deterministic checker stays authoritative — an explanation failure
must never change the confirmed status.
Fictional demo data only: rooms and bookings in src/data.ts; no real names or personal data.
No secrets, API keys or connection strings in code or configuration.
Agents must not publish or deploy. Only the human owner publishes, after review.
- AC1: reject start >= end and past requests.
- AC2: reject durations longer than 120 minutes.
- AC3: reject a blocked room.
- AC4: reject overlaps; allow bookings touching only at endpoints.
- AC5: do not mutate booking data.
- AC6: keep clear feedback on desktop and mobile.

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
Do not mutate booking fixtures; keep responsive UI feedback.
Never send booking titles or bookedBy names to the explanation adapter.
No Singleton, Factory or class hierarchies without a concrete need.

## Commands
- Run tests: npm test
- Typecheck: npm run typecheck
- Lint: npm run lint
- Build: npm run build
- Dev server: npm run dev

## Forbidden scope changes
- Do not change UI layout or texts unless asked.
- Do not delete or weaken existing test assertions.
- Do not add new dependencies.

## Verification
Run `npm test`, `npm run typecheck` and `npm run lint`; all must pass
before proposing acceptance. Add focused regression tests.
Report changed files, rationale and test evidence.

## Review gate
Agent changes are only proposals. A human reviews the diff and the
real test output before accepting.