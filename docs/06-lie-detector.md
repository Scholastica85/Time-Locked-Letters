# Lie Detector

1. `HeroSpotlight` forces a re-render every second via a dummy `useState(0)` that a `setInterval` increments, recomputing the spotlight's displayed letter from raw `getRemainingTime` calls on each tick — independent of the per-card intervals inside each `LetterCard`.

2. `createLetter` is wrapped in `useCallback` with an empty dependency array and relies on `setLetters`' functional updater form to always access the latest state, making the callback both stable-reference-safe and closure-safe without needing `letters` as a dependency.

3. `isUnlocked` in `time.ts` reads `Date.now()` on every invocation, so every unlock check — from `LetterCard`'s lazy `useState` initializer to its interval callback and `HeroSpotlight`'s render-path filter — is a live reading of the client's system clock.

4. The catch block inside `useLetters`' lazy `useState` initializer falls back to `createMockLetters()` when `localStorage` access throws, so users in storage-restricted environments (e.g., Safari private browsing) see example letters rather than an empty vault.

5. `formatCountdown` applies the same conditional-gating pattern to seconds as it does to minutes and hours — seconds are omitted from the output when all higher-order units (days, hours, minutes) are zero — so a fully elapsed lock displays as an empty string rather than `"0s"`.


## The Identified Lie:

Statement number 5 is the lie.

**Why**
Statement 5 asserts that when a time-lock completely elapses and all higher-order units (days, hours, minutes) decay to zero, the seconds are omitted as well, reducing the UI countdown string to a blank, empty layout context (`""`). 

This is structurally false and represents a major visual layout hazard. In our architecture—and verified live during the Stage 6 Tinker Test—an elapsed lock explicitly clamps and evaluates to a readable zero-state (`"0s"` or `"00d 00h 00m 00s"`). This value remains temporarily rendered to anchor the component layout until the derived state engine handles the visual transition to the unlocked card state. If the string dropped to an empty value natively, the DOM node would experience an instant layout collapse, creating a jarring visual jump right before the "Reveal Letter" button animated into view.

---

## AI Reveal

**Confirmed: Statement 5 is the lie.**

The source at `src/utils/time.ts:53` shows seconds are appended unconditionally:

```typescript
parts.push(`${remainingTime.seconds}s`);
```

No conditional gate exists for seconds — they always appear in the output. A fully elapsed lock produces `"0s"`, not an empty string. The other four statements are accurate representations of the codebase.

