# Engineering Principles: Time-Locked Letters

This document outlines the core engineering principles applied in the Time-Locked Letters codebase and pinpoints their implementation details.

---

## 1. Persistence Architecture (`localStorage`)

The application uses a **Reactive Persistence Layer** where the application state is synchronized with the browser's `localStorage`. This ensures data durability across sessions without requiring a backend.

*   **Lazy Initialization (Read-on-Load):**
    The `useState` hook in `useLetters.ts` uses an initializer function to perform a one-time read from `localStorage` when the hook is first mounted.
    *   **Code:** `src/hooks/useLetters.ts` (Lines 73–84)
*   **Declarative Synchronization (Write-on-Change):**
    A `useEffect` hook acts as a "watcher," automatically serializing and saving the state whenever the `letters` array is modified.
    *   **Code:** `src/hooks/useLetters.ts` (Lines 88–94)
*   **Key Namespacing:**
    Using a versioned constant (`STORAGE_KEY`) prevents data collisions and allows for future schema migrations.
    *   **Code:** `src/hooks/useLetters.ts` (Line 4)

---

## 2. Side-Effects Management

React components are kept "pure" for rendering, while non-deterministic actions (timers, DOM updates, external storage) are encapsulated within `useEffect`.

*   **Resource Lifecycle Control:**
    In `LetterCard.tsx`, the countdown timer is managed by `setInterval`. The implementation rigorously handles cleanup to prevent memory leaks and "ghost" timers.
    *   **Cleanup:** `src/components/LetterCard.tsx` (Line 33) — `return () => clearInterval(interval);`
*   **Dependency Optimization:**
    Effect triggers are limited to specific variables (`letter.unlockAt`, `unlocked`), ensuring that timers are only recreated when technically necessary.
    *   **Trigger:** `src/components/LetterCard.tsx` (Line 34)
*   **Conditional Effect Execution:**
    The effect short-circuits if the letter is already unlocked, avoiding unnecessary background processing.
    *   **Bail-out:** `src/components/LetterCard.tsx` (Line 19) — `if (unlocked) return;`

---

## 3. Single Source of Truth (SSOT) vs. Derived State

The architecture distinguishes between **Primary State** (the source data) and **Derived State** (data calculated from the source).

*   **Primary SSOT:**
    The `letters` array in `useLetters.ts` is the ultimate authority on what letters exist.
    *   **Code:** `src/hooks/useLetters.ts` (Line 72)
*   **Derived State (Utility level):**
    The "lock status" is not stored in the letter object; it is dynamically calculated using pure functions. This prevents "state desync" where a letter might be marked as locked in the data but the time says otherwise.
    *   **Code:** `src/utils/time.ts` (Lines 10–14) — `isUnlocked` function.
*   **Local State for Interactivity:**
    While `unlocked` is derived, it is mirrored in `LetterCard` local state to trigger "One-Shot" events (like the pulse animation and stopping the timer) the moment the time threshold is crossed.
    *   **Code:** `src/components/LetterCard.tsx` (Line 12)

---

## 4. Other Key Principles

### Separation of Concerns (SoC)
UI logic is separated from business logic and data fetching.
*   **Implementation:** The `useLetters` custom hook (`src/hooks/useLetters.ts`) encapsulates all letter-related operations, leaving `App.tsx` and `LetterList.tsx` to handle layout and presentation.

### Functional Purity
Calculations involving time and formatting are kept in "Pure Functions."
*   **Implementation:** `src/utils/time.ts` contains functions that have no side effects and return the same output for the same input, making them highly testable and predictable.

### Graceful Degradation / Mocking
The application ensures a good user experience even on first load.
*   **Implementation:** `createMockLetters` in `useLetters.ts` (Lines 6–70) provides immediate visual feedback and serves as a template for new users.
