# Smart Campus availability – common contract (Practice 13)

## User story
As a student, I want to pick a start time and a duration for the Design Studio room
and see right away if the room is free, so that I do not plan a meeting in a busy or blocked room.

## Acceptance criteria (same for both solutions)
- AC1: Start time must be in the future (later than the current time).
- AC2: Duration must be greater than zero and at most 120 minutes.
- AC3: Overlapping bookings are unavailable (touching ends are allowed).
- AC4: Blocked room is unavailable.
- AC5: Display a clear decision without changing existing bookings.
- AC6: Invalid input receives understandable feedback.

## Inputs
- startTime – time of day today, HH:MM
- durationMinutes – whole number of minutes
- roomBlocked – true / false
- bookings – fixed fictional list for room R5 "Design Studio":
  - B7 11:00–12:00 "UX Critique Session"
  - B8 17:00–18:00 "Portfolio Review"

## Outputs
- available – boolean
- reasonCode – AVAILABLE, INVALID_TIME, INVALID_DURATION, OUT_OF_RANGE, PAST_TIME, TOO_LONG, ROOM_BLOCKED, OVERLAP
- message – short text shown to the user

## Check order
1. durationMinutes missing / not a whole number / <= 0 -> INVALID_DURATION
2. startTime missing or not HH:MM -> INVALID_TIME
3. end after 24:00 -> OUT_OF_RANGE
4. start <= now -> PAST_TIME
5. duration > 120 -> TOO_LONG
6. roomBlocked -> ROOM_BLOCKED
7. overlap with a booking (start < b.end and end > b.start) -> OVERLAP
8. otherwise -> AVAILABLE

## Common test inputs (run 26 Nov 2026, between 14:00 and 17:00)
| ID | startTime | duration | blocked | expected |
|----|-----------|----------|---------|----------|
| T1 | 15:00 | 60 | no | Available (AVAILABLE) |
| T2 | 17:30 | 60 | no | Unavailable (OVERLAP, Portfolio Review) |
| T3 | 15:00 | 60 | yes | Unavailable (ROOM_BLOCKED) |
| T4 | 15:00 | 0 | no | Validation error (INVALID_DURATION) |
| T5 | 15:00 | 121 | no | Validation error (TOO_LONG) |
| T6 | 10:00 | 60 | no | Validation error (PAST_TIME) |
| T7 | 16:00 | 60 | no | Available (ends 17:00, touches B8) |
| T8 | after T1–T7 | – | – | bookings list still B7 + B8 with same times |
