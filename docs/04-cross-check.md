# Time-Locked Letters — Layout & Flow Elevation Plan

## 1. Current State Audit (from codebase at commit time)

| Area | Status | Issues |
|------|--------|--------|
| App shell | ✅ Functional | All-in-one layout; no routing; modal inline |
| LetterForm | ✅ Functional | No validation feedback; no character limit; no loading state |
| LetterCard | ✅ Functional | Timer works; no gesture support; no tooltip on hover |
| LetterList | ✅ Functional | Empty state exists; grid responsive; no sort/filter |
| HeroSpotlight | ❌ Missing | Imported in App.tsx but file does not exist |
| useLetters hook | ✅ Functional | localStorage sync; no error boundaries; no encryption |
| CSS | ⚠️ Partial | `index.css` good; `App.css` is dead Vite boilerplate; no dark/light mode |
| Types | ✅ Minimal | Single `Letter` interface; no discriminated unions for states |
| Accessibility | ⚠️ Missing | aria-labels partial; no keyboard nav for modal; no focus trap |
| Responsive | ✅ Basic | Container/Grid breakpoints exist; no mobile nav |
| Performance | ⚠️ Untuned | Every card runs 1s interval; no virtualization; no memo |
| Persistence | ⚠️ Fragile | Raw JSON in localStorage; no quota check; no migration |
| Animations | ✅ Basic | Pulse glow, card reveal; no page transitions; no staggered list |

---

## 2. Layout Architecture (proposed)

### 2.1 Page Shell

```
App (root)
├── BackgroundAmbient    ← extracted from inline divs
├── Header               ← extracted from inline markup
│   ├── Logo / Icon
│   └── Tagline
├── HeroSpotlight        ← create component
├── MainContent
│   ├── CTAButton (Seal New Letter)
│   ├── LetterFormModal   ← extract modal wrapper as reusable
│   └── VaultSection
│       ├── VaultHeader (title + count badge)
│       └── LetterList
│           ├── EmptyState
│           └── LetterCard[] (grid)
├── ToastContainer       ← new: user feedback system
└── Footer
```

### 2.2 New Component Tree

```
src/components/
├── LetterForm.tsx        (existing — refactor)
├── LetterList.tsx        (existing — refactor)
├── LetterCard.tsx        (existing — refactor)
├── HeroSpotlight.tsx     (NEW — create)
├── LetterFormModal.tsx   (NEW — extract from App.tsx)
├── VaultHeader.tsx       (NEW — extracted)
├── EmptyVault.tsx        (NEW — extracted from LetterList)
├── Toast.tsx             (NEW — notification system)
├── ConfirmDialog.tsx     (NEW — replace window.confirm)
├── BackgroundAmbient.tsx (NEW — extracted)
├── Header.tsx            (NEW — extracted)
└── Icons.tsx             (existing)
```

### 2.3 Route Design (future-ready)

```
/            → Home (current single-page)
/letter/:id  → Letter detail view (deep link)
/app         → Vault view (future if multi-page)
```

Keep SPA for v1 with `react-router` optional. Use hash-based or search-param for modals:
```
?compose=true    → opens LetterFormModal
?letter=<id>     → opens letter in detail overlay
```

---

## 3. User Flow Diagram

```
[Landing]
    │
    ├── [HeroSpotlight] — dynamic preview of soonest-unlocking letter
    │
    ├── [Seal New Letter] — CTA button → opens LetterFormModal
    │       │
    │       ├── Fill form (recipient, datetime, message)
    │       ├── Validation (required, future date, content length)
    │       ├── Submit → new Letter added → toast "Letter sealed!"
    │       └── Cancel / Close → return to vault
    │
    ├── [Vault] — list of all sealed letters
    │       │
    │       ├── [Locked] — shows countdown, recipient, lock icon
    │       │       └── On unlock → animated reveal (pulse + content fade-in)
    │       │
    │       └── [Unlocked] — shows content, seal date, unlock icon
    │               └── [Delete] → ConfirmDialog → remove → toast
    │
    └── [Footer] — static info
```

---

## 4. State Management Flow

### 4.1 Current (simplified)

```
App
 └─ useLetters()
      ├─ letters: Letter[]
      ├─ createLetter()
      └─ deleteLetter()
```

### 4.2 Proposed (elevated)

```
App
 ├─ useLetters()
 │    ├─ letters: Letter[]
 │    ├─ createLetter()
 │    ├─ deleteLetter()
 │    └─ getLetterById(id)
 │
 ├─ useUIState()          ← NEW
 │    ├─ isFormOpen
 │    ├─ openForm / closeForm
 │    ├─ activeToast
 │    ├─ showToast / dismissToast
 │    └─ confirmState / resolveConfirm
 │
 └─ useTimerSync()        ← NEW: single interval for all cards
      ├─ now: number (updated every 1s)
      └─ (drives all countdowns via selector)
```

**Key improvement**: Replace per-card `setInterval` (N intervals) with a single `useTimerSync` in App that provides a reactive `now` timestamp. Cards become pure computations: `const unlocked = isUnlocked(letter.unlockAt, now)`.

---

## 5. Responsive Breakpoint Strategy

| Breakpoint | Width | Layout | Notes |
|------------|-------|--------|-------|
| xs         | < 640px  | Single column, stacked | Full-width cards, compact spacing |
| sm         | 640px+   | Single column, padded | Comfortable margins, larger text |
| md         | 768px+   | 2-column grid | Cards side by side, modal larger |
| lg         | 1024px+  | 2-column grid, wider | Container max-w-6xl, hero larger |
| xl         | 1280px+  | 3-column grid | Maximum layout |
| 2xl        | 1536px+  | 3-column, centered | Cap container width |

Mobile-first with `sm:`, `md:`, `lg:`, `xl:` tailwind prefixes.

---

## 6. Animation & Transition Strategy

### 6.1 Page / Section Level
- **Mount**: fade-in + slight translate-y (0.5s ease-out)
- **Modal**: backdrop blur-in + scale-up (0.3s cubic-bezier)
- **Countdown switch**: pulse on the border when unlocking

### 6.2 Card Level
- **Entry (mount)**: staggered fade-in (each card delays by index * 80ms)
- **Locked → Unlocked**: background color transition (1s), content slide-up (0.8s ease-out)
- **Delete**: scale-down + fade-out (0.3s) then remove

### 6.3 Micro-interactions
- **Button hover**: scale(1.02) + shadow elevation
- **Card hover**: slight translate-y(-2px) + border glow intensify
- **Form focus**: ring expand animation

### 6.4 System
- **Toast**: slide-in from top-right, auto-dismiss after 3s
- **Confirm dialog**: backdrop blur + scale-up
- **Countdown tick**: subtle text-pulse only on second change (not every render)

---

## 7. Accessibility Checklist (WCAG 2.1 AA)

- [ ] Focus trap in LetterFormModal (Tab/Shift+Tab cycle)
- [ ] Escape key closes modal
- [ ] aria-modal="true" + aria-labelledby on dialog
- [ ] aria-live="polite" on countdown (or use `role="timer"`)
- [ ] aria-live="assertive" on toast notifications
- [ ] Button labels: `aria-label="Delete letter to {recipient}"`
- [ ] Color contrast: all text meets 4.5:1 ratio
- [ ] Reduced motion: respect `prefers-reduced-motion` — disable all animations
- [ ] Focus indicators: visible ring on all interactive elements
- [ ] Screen reader: skip-to-main link (hidden, visible on focus)

---

## 8. Performance Optimizations

| Technique | Where | Impact |
|-----------|-------|--------|
| Single `useTimerSync` interval | App → all cards | 1 interval vs N intervals |
| `React.memo` on LetterCard | LetterList → card | Skip re-render if props unchanged |
| `useMemo` for filtered/sorted letters | LetterList | Avoid re-sorting every render |
| Lazy modal (React.lazy + Suspense) | LetterFormModal | Don't load form JS until needed |
| Image optimization | hero.png | Compress, WebP, lazy load |
| CSS containment | Card grid | `contain: content` on each card |
| Debounce localStorage writes | useLetters | Batch writes, avoid synchronous lag |
| Virtualization (if 100+ letters) | LetterList | `react-window` for large lists |

---

## 9. Data Integrity & Persistence

### 9.1 Schema Migration
```typescript
// schema version embedded for future migrations
const STORAGE_KEY = 'time-locked-letters@v1';

function migrate(data: unknown): Letter[] {
  // handle schema evolution
}
```

### 9.2 Storage Quota Handling
```typescript
function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      // notify user: "Storage is full. Delete old letters to continue."
      return false;
    }
    throw e;
  }
}
```

### 9.3 Encryption (future)
- **Content-level encryption** using Web Crypto API (`SubtleCrypto.encrypt` with AES-GCM)
- Key derived from a user passphrase (optional, opt-in)
- Only encrypted ciphertext stored in localStorage
- Unlock check is on metadata (plaintext), content decrypted on the fly

---

## 10. Error Handling & Edge Cases

| Scenario | Handling |
|----------|----------|
| localStorage full | Catch QuotaExceededError, show toast, block creation |
| localStorage unavailable (incognito) | Graceful fallback: in-memory only, warn user |
| Invalid stored data (corrupt JSON) | try/catch parse, reset to `[]`, notify user |
| Past unlock date on load | Auto-unlock any letter whose `unlockAt` <= now |
| Very large content (>5KB) | Character limit (2000), show counter, truncate if storage full |
| Multiple rapid form submissions | Disable button on submit, prevent double-creation |
| Browser tab visibility change | Pause interval when hidden (use `document.hidden`), sync on visible |
| Timezone mismatch | Store all dates as UTC ISO strings; display in local time |
| Zero-padding future dates | Already handled via `min={nowStr}` in datetime-local |

---

## 11. Theme & Design Token Audit

### 11.1 Current tokens (in `index.css`)
```
--bg-dark: #0a0f1c
--surface: #131b2f
--surface-hover: #1e293b
--accent-pink: #ec4899
--accent-purple: #a855f7
--accent-magenta: #d946ef
--text-main: #f1f5f9
--text-muted: #94a3b8
```

### 11.2 Missing tokens to add
```
--danger: #ef4444           (delete actions)
--success: #22c55e          (toast confirmation)
--warning: #f59e0b          (storage warnings)
--border-subtle: rgba(255,255,255,0.06)
--border-default: rgba(255,255,255,0.10)
--radius-sm: 8px
--radius-md: 12px
--radius-lg: 16px
--radius-xl: 24px
--font-mono: 'JetBrains Mono', 'Fira Code', monospace
--font-serif: 'Playfair Display', 'Georgia', serif  (for letter content)
--z-modal: 50
--z-toast: 60
```

### 11.3 Remove dead CSS
- `src/App.css` — entirely unused Vite boilerplate, delete file

---

## 12. Implementation Order (execution roadmap)

### Phase 1 — Foundation
1. Delete `src/App.css` (dead boilerplate)
2. Create `src/components/BackgroundAmbient.tsx` (extract glow divs)
3. Create `src/components/Header.tsx` (extract header markup)
4. Create `src/components/HeroSpotlight.tsx` (missing import)
5. Create `src/components/VaultHeader.tsx` (extract vault title/badge)
6. Create `src/components/EmptyVault.tsx` (extract empty state)
7. Update `App.tsx` to use extracted components, clean up inline markup

### Phase 2 — Modal & Feedback System
8. Create `src/components/LetterFormModal.tsx` (modal wrapper with focus trap, ESC close)
9. Create `src/components/ConfirmDialog.tsx` (replace `window.confirm`)
10. Create `src/components/Toast.tsx` + toast context/hook
11. Create `src/hooks/useUIState.ts` (central UI state)
12. Wire toast on create/delete/error events

### Phase 3 — Performance & Timer
13. Create `src/hooks/useTimerSync.ts` (single 1s interval, shared `now`)
14. Memoize LetterCard with `React.memo`
15. Add `useMemo` for letter sort/filter in LetterList
16. Remove per-card intervals, replace with shared timer
17. Lazy load LetterFormModal via `React.lazy` + `Suspense`

### Phase 4 — Polish
18. Add staggered card entrance animation (CSS delay per index)
19. Add card delete animation (scale-out before DOM removal)
20. Implement `prefers-reduced-motion` support
21. Add character counter in LetterForm
22. Add form validation error messages (inline)
23. Add `aria-live="polite"` on countdown regions
24. Add `role="timer"` on countdown display

### Phase 5 — Data Resilience
25. Add schema versioning to localStorage
26. Add QuotaExceededError handling with user notification
27. Add corrupt data recovery (try/catch, reset, notify)
28. Add auto-unlock check on app load for past-due letters

### Phase 6 — Testing & Verification
29. Run `npm run lint` and fix all warnings
30. Run `npm run build` and verify zero errors
31. Manual QA on all flows (create, lock, unlock, delete)
32. Test in incognito mode (localStorage unavailability)
33. Verify responsive layout at all breakpoints
34. Verify keyboard navigation (Tab, Enter, Escape)

---

## 13. Success Criteria

- [ ] `npm run build` succeeds with zero errors, zero warnings
- [ ] `npm run lint` passes with no issues
- [ ] HeroSpotlight renders on home page without crash
- [ ] Modal has focus trap and ESC dismiss
- [ ] Delete uses custom confirm dialog, not `window.confirm`
- [ ] Toasts appear on create, delete, and error events
- [ ] Single interval drives all countdowns (verify via React DevTools profiler)
- [ ] All letters auto-unlock when their time arrives (no page refresh needed)
- [ ] Empty storage or corrupt data handled gracefully
- [ ] Form validates: required fields, future date, content length ≤ 2000
- [ ] App is keyboard-navigable and announces countdowns to screen readers
- [ ] All animations respect `prefers-reduced-motion`
