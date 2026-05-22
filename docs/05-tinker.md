# The Tinker Test (Prediction vs. Reality)

**Tester:** Scholastica
**Target Environment:** Local Deployed Instance — Time-Locked Letters
**Test Case:** Create a letter with an execution lock set to exactly 1 minute in the future.

---

## 🔮 My Prediction

When a new letter is sealed with a one-minute unlock window, the application state machine will immediately push the item into the **Hero Section** as the primary upcoming letter, kickstarting a high-stakes 60-second real-time countdown. 

The millisecond the countdown reaches `00d 00h 00m 00s`, the following UI transitions are predicted to trigger instantly:
1. The active padlock icon on the `LetterCard` component will dynamically transition to an unlocked state.
2. A prominent "Reveal Letter" button will smoothly animate into view on the card surface.
3. Upon clicking the button, the hidden text payload will render on-screen using a soft fade-in animation.

---

## 🔍 The Reality & Behavioral Gaps

During live runtime execution, the UI successfully triggered the padlock unlocking sequence, the reveal button materialized perfectly, and clicking it cleanly exposed the underlying letter content node. 

### What was overlooked in the initial prediction:
The live observation revealed an additional automated architectural layout shift that was completely omitted from the original hypothesis:

**The Spotlight Hand-off:** The moment the clock hit zero and the letter shifted states from locked to unlocked, the card did not just sit passively in the Hero Section. Instead, the derived state filters inside `HeroSpotlight.tsx` instantly recognized that the letter was no longer part of the locked array. The letter immediately disappeared from the Hero Spotlight viewport, and the system seamlessly promoted the *next* closest locked letter into the spotlight to replace it.

---

