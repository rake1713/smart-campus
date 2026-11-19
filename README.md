# Explain availability (mock LLM)

Optional feature on top of the deterministic checker. The checker
(`src/lib/availability.ts`) stays the single source of truth: the status shown
in the result panel never changes because of the explanation.

## How it works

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

## Files

- `src/lib/explain/prompt.ts` — short system instruction string.
- `src/lib/explain/mockAdapter.ts` — mock adapter, clearly labeled as mock.
- `src/lib/explain/types.ts` — request/response types and validation helpers.
- `src/lib/explain/index.ts` — `explainAvailability()` with timeout, input and
  output validation, and the fallback builder.
- `src/lib/explain/explain.test.ts` — Vitest tests for all of the above.
- `src/components/ExplainCard.tsx` — the card under the result panel: button,
  "Mock mode" select (normal / slow / error / missing key) and the visibly
  distinct explanation box.

## Mock mode select

Use the dropdown inside the explanation card to simulate adapter behaviour:

- **Normal** — returns a `[MOCK]`-labeled explanation.
- **Slow (timeout)** — adapter takes longer than the 3s limit → fallback.
- **Error** — adapter reports a provider error → fallback.
- **Missing key** — adapter reports a missing API key → fallback.

## Swapping in a real provider

Replace `mockAdapter` in `src/lib/explain/mockAdapter.ts` with a real backend
call. Keep the same `ExplainResponse` contract, the same validation, and the
3 second timeout. Do not put API keys in client code — call your own backend.
