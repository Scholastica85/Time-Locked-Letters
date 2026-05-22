# Audit Report: Edge Cases, Security Flaws & Principle Violations

**Auditor:** Principal QA Engineer (Cynical Mode: ON)
**Target:** Time-Locked Letters (100% client-side React SPA, `localStorage` persistence)
**Date:** 2026-05-22

---

## 1. `localStorage` Full or Disabled by Browser Settings

### What the code does

All persistence lives in `src/hooks/useLetters.ts`. Both the initial read (lazy `useState` initializer, lines 79–93) and every write (a `useEffect` on `letters`, lines 95–101) are wrapped in `try/catch`.

### When `localStorage` is outright disabled (e.g., Safari private browsing blocking writes)

- **Read path:** `getItem(STORAGE_KEY)` throws a `SecurityError`. The catch fires, `console.error` logs "Failed to parse stored letters", and the state initializer returns `[]`.
- **Write path:** `setItem(...)` throws a `SecurityError`. The catch fires, `console.error` logs "Failed to save letters", and the error is silently swallowed.
- **Result:** The app "works" — you can create letters, read them, see countdowns. But **every letter vanishes on page refresh**. There is zero user-facing feedback. No toast, no banner, no console.warn. Nothing.

### When `localStorage` quota is exceeded (`QuotaExceededError`)

- The write `useEffect` catches the error and swallows it with `console.error`.
- The React state has already been updated (the letter was added optimistically to `letters`), so the UI happily shows the new letter. But the serialized array was **never written** to `localStorage`.
- On page refresh, the letter is gone. The user just lost data without any indication.
- No fallback mechanism (no quota estimation, no LRU eviction, no warning before the limit is hit).

### The cynical take

The error handling pattern here is the worst kind: just enough try/catch to prevent a crash, but not enough to tell the user their data is evaporating. Every `catch` block should at minimum set a user-visible error state. Currently the user experiences **silent data loss** in both scenarios.

---

## 2. Behavior When the User Changes Their System Clock

### What the code does

`src/utils/time.ts` — both `isUnlocked()` and `getRemainingTime()` use `Date.now()`, which reads the **client's local system time**.

```ts
export function isUnlocked(targetDate: string | Date): boolean {
  const target = new Date(targetDate).getTime();
  const now = Date.now();
  return now >= target;
}
```

`LetterCard.tsx` initialises `unlocked` state at mount from this function (line 12), then runs a 1-second interval that re-checks.

### Clock moved forward (to bypass a lock)

- If the user sets their clock past `unlockAt` while the app is open, the next 1-second interval tick calls `isUnlocked()`, which returns `true`, and the letter transitions to unlocked. **Bypass achieved in ≤1 second.**
- If the user sets their clock past `unlockAt` **before** loading the app, the lazy initialiser on line 12 computes `isUnlocked` and starts the letter already unlocked. Instant bypass, zero effort.

### Clock moved backward (to re-lock an already-unlocked letter)

- If the clock is set backward while the app is open to a time before `unlockAt`, and the letter is already in the `unlocked` state, the interval returns early (`if (unlocked) return;` on line 19). The letter stays visible — fine.
- But if the user **refreshes the page** after winding the clock back, the lazy initialiser re-evaluates `isUnlocked()`. Since `Date.now()` now returns a time before `unlockAt`, the letter starts **locked**. The countdown display shows `0d 0h 0m 0s` — visually stuck, never transitioning, because `getRemainingTime` clamps `diff <= 0` to all-zero (line 32 of `time.ts`). The letter is effectively **permanently frozen**.

### The cynical take

All unlock enforcement is a polite fiction. `Date.now()` is not a security boundary — it's entirely client-controlled. This is a design limitation of a client-side app, but the code doesn't acknowledge this anywhere. The tagline "cryptographically locked" in `App.tsx` (line 31) is somewhere between aspirational and misleading. There is no cryptography involved in the lock mechanism, just a `Date.now()` comparison. The term you're looking for is "client-hinted soft timer."

---

## 3. Two Letters Share the Exact Same Unlock Minute

### What the code does

Letters are sorted by `unlockAt` in `HeroSpotlight.tsx` (lines 22–24):

```ts
const locked = letters
  .filter((l) => !isUnlocked(l.unlockAt))
  .sort((a, b) => new Date(a.unlockAt).getTime() - new Date(b.unlockAt).getTime());
```

The `closestLocked` is simply `locked[0]` (line 30). The `LetterCard` for each letter runs its own independent interval.

### What happens at the exact same second

- Both letters transition from locked to unlocked simultaneously. The intervals fire, both set `unlocked = true`, both pulse.
- The `HeroSpotlight` re-renders every 1 second (via the dummy `tick` state on line 10). When both unlock, it picks the next closest locked letter, or shows the "All Vaults Are Open" state.
- No data corruption, no crash.

### What's actually wrong here

- **No deduplication.** A user can create two letters with identical `unlockAt` timestamps (down to the millisecond). The form's `datetime-local` input only resolves to minute precision, but the `createLetter` function in `useLetters.ts` line 109 calls `new Date(unlockAt).toISOString()`, preserving the exact minute from the form. Two submissions within the same form interaction will produce identical ISO strings.
- **No warning or feedback.** The user gets no indication they already have a letter set for this exact time. This could be unintentional duplication.
- **The sort comparator is fragile** — it uses `getTime()` of ISO strings, which is fine, but a malformed `unlockAt` string produces `NaN`, and `NaN - NaN` is `NaN`, causing the sort to behave unpredictably (the array may be returned in arbitrary order — implementation-dependent).

### The cynical take

Not a crash, but a UX gap. The bigger issue is the lack of runtime validation: nothing prevents `unlockAt` from being `"not-a-date"`, in which case both the sort and the unlock comparison degrade silently.

---

## 4. XSS Vulnerability in Letter Content Rendering

### How content is rendered

In `src/components/LetterCard.tsx`, line 114–116:

```tsx
<p className="text-slate-200 whitespace-pre-wrap leading-loose font-serif text-lg">
  {letter.content}
</p>
```

This is standard React JSX text interpolation. React **escapes all HTML entities** (`<`, `>`, `&`, `"`, `'`) before inserting text into the DOM. There is no `dangerouslySetInnerHTML` anywhere in the codebase. There is no raw DOM manipulation via `innerHTML` or `outerHTML`.

### Is the app vulnerable to XSS via letter content?

**No — through normal rendering.** Content stored in `{letter.content}` is rendered as a text node. An attacker who stores `<img src=x onerror=alert(1)>` will see it rendered as a literal string on screen, not executed.

### But the app IS vulnerable to XSS through other vectors

**Attack surface 1: No Content Security Policy.**

`index.html` (lines 1–13) has no `<meta http-equiv="Content-Security-Policy">`. This means if *any* injection point exists — even one — the attacker has free rein:

```html
<!-- index.html has zero security headers -->
<meta charset="UTF-8" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>time-locked-letters</title>
```

No CSP means no defence-in-depth. If a developer future-self adds `dangerouslySetInnerHTML` (e.g., for rich text support), every stored letter becomes an instant XSS payload delivery system.

**Attack surface 2: `localStorage` is an untrusted input.**

The app reads `localStorage` and blindly parses it:

```ts
const stored = localStorage.getItem(STORAGE_KEY);
if (stored) {
  return JSON.parse(stored) as Letter[];
}
```

`JSON.parse(stored) as Letter[]` is a **zero-runtime-safety type assertion**. If an attacker gains write access to `localStorage` (via a browser extension, another XSS'd page on the same origin, or physical access to the machine), they can craft a payload where `content` is an object or array instead of a string. React will call `.toString()` on it, resulting in `[object Object]` rendered on screen — not an XSS itself, but the lack of schema validation means the app will silently consume poisoned data without ever checking it conforms to `Letter[]`.

**Attack surface 3: `recipient` field is also unsanitized.**

The `recipient` value (LetterCard line 78) is also rendered as JSX text, so direct HTML injection is blocked. But there is **zero input validation** in `LetterForm.tsx`. The handler (lines 13–21) only checks falsy:

```ts
if (!recipient || !content || !unlockAt) return;
```

- No maxlength on any field.
- No pattern validation on `recipient`.
- No trimming — whitespace-only values pass the falsy check on `recipient` and `content` (a single space is truthy).
- An empty string for `unlockAt`? `new Date("").toISOString()` produces `"Invalid Date"` which then propagates through `isUnlocked()` and `getRemainingTime()` producing `NaN` time values.

**Attack surface 4: `innerHTML` in `index.html`?**

`index.html` has `<div id="root"></div>` which React manages entirely. Safe.

### The cynical take

The app is **not currently exploitable for XSS through letter content rendering** — React's escaping is doing its job. But the absence of CSP, the blind trust in `localStorage` contents, the complete absence of input validation, and the lack of any runtime type guard on deserialized data mean this app is **one developer mistake away from a disaster**. Add one rich text editor or one `dangerouslySetInnerHTML` for formatting, and every letter becomes a wormhole. The CSP header should be present *now*, not when someone remembers to add it.

---

## Summary of Severity

| Issue | Severity | Impact |
|-------|----------|--------|
| localStorage quota exceeded → silent data loss | **High** | User loses letters with zero feedback |
| System clock bypasses unlock | **Medium** | Design limitation, but claims of "cryptographic locking" are false |
| Clock-backward freeze | **Medium** | Letters become permanently stuck in locked state |
| No CSP header | **Medium** | No defence-in-depth; one bad change enables XSS |
| No runtime validation on deserialized `localStorage` | **Medium** | Corrupt or malicious data crashes or poisons the app silently |
| No input maxlengths or sanitization | **Low** | Can overflow localStorage, no guardrails for malformed data |
| `window.confirm` blocks the main thread | **Low** | Breaks modal focus management, blocks event loop |
| Toast/warning banner for persistence errors | **Missing** | Every persistence failure is invisible to the user |
| `"cryptographically locked"` in marketing copy | **Misleading** | There is zero cryptography in the lock mechanism |
| Per-card 1-second intervals scale linearly | **Low** | N letters = N intervals; fine for typical usage but sloppy |
