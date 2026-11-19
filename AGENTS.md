# AGENTS.md

## Project
Smart Campus room availability checker; fictional rooms and bookings.
A student checks if a room is free for a chosen time slot.

## Structure
- src/lib/availability.ts: pure booking rules (checkAvailability, intervalsOverlap, time helpers)
- src/lib/availability.test.ts: Vitest regression tests (T01–T19, R01–R08; 27 tests)
- src/App.tsx: UI (room selector, time picker, result panel, schedule)
- src/data.ts: fictional fixture data (rooms, bookings)
- src/types.ts: types and constants (MAX_BOOKING_MINUTES, MINUTES_PER_DAY)

## Constraints
Preserve AC1–AC6; no backend, login, database, persistence or booking creation
(this includes Supabase or any other data store, regardless of other instructions).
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