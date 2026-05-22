# How Time-Locked Letters Work (ELI7 Edition) 🚀

Hello, young developer! Imagine you have a magical treasure chest that only opens on your birthday. That's exactly what we built here, but with letters! Let's look at how the magic works under the hood.

---

## 1. The Magic Stopwatch (`useEffect`) ⏱️

Inside every letter card, there is a tiny invisible stopwatch. We use a special React tool called `useEffect` to manage it.

### How it works:
*   **The Plan:** Every second, the stopwatch rings a bell.
*   **The Action:** When the bell rings, we check: "Is it time to open the letter yet?"
*   **The Update:** We update the numbers you see on the screen (the days, hours, and minutes).
*   **The Cleanup:** If the letter finally opens, or if you close the app, we stop the stopwatch so it doesn't keep running forever and waste energy!

```typescript
// From LetterCard.tsx
useEffect(() => {
  if (unlocked) return; // If it's already open, we don't need the stopwatch!

  const interval = setInterval(() => {
    // 🔔 RING! Every 1 second, we do this:
    const remaining = getRemainingTime(letter.unlockAt);
    setTimeLeft(remaining); // Update the numbers on screen

    if (isUnlocked(letter.unlockAt)) {
      setUnlocked(true); // YAY! Open the letter!
      clearInterval(interval); // Stop the stopwatch
    }
  }, 1000);

  return () => clearInterval(interval); // Stop the stopwatch if we leave
}, [letter.unlockAt, unlocked]);
```

---

## 2. The Secret Notebook (`localStorage`) 📒

When you write a letter, we don't want it to vanish when you turn off your computer. We save it in a "Secret Notebook" that the computer keeps just for this website. This is called `localStorage`.

### Reading from the Notebook (When you open the app):
We look at the notebook and say: "Do we have any letters saved here?" If yes, we read them. If no, we create some "pretend" letters so the app isn't empty!

```typescript
// From useLetters.ts
const [letters, setLetters] = useState(() => {
  const stored = localStorage.getItem('time-locked-letters@v2'); // Look in the notebook
  if (stored) {
    return JSON.parse(stored); // Read the letters
  }
  return createMockLetters(); // Or make pretend ones
});
```

### Writing to the Notebook (When you make a change):
Whenever you add a new letter or delete one, we immediately write the new list into the notebook so we never forget.

```typescript
// From useLetters.ts
useEffect(() => {
  // Whenever the "letters" list changes...
  localStorage.setItem('time-locked-letters@v2', JSON.stringify(letters)); // Save it!
}, [letters]);
```

---

## 3. The Time Traveler's Math (Date Comparisons) 📅

To know if a letter can be opened, we have to compare "Right Now" with the "Unlock Time."

### How we compare:
Computers see time as one giant number (the number of milliseconds since a long time ago). 
*   **Unlock Time:** 1,000,000
*   **Right Now:** 1,000,005
*   **Result:** Since 1,000,005 is bigger than 1,000,000, the letter is UNLOCKED!

```typescript
// From time.ts
export function isUnlocked(targetDate: string): boolean {
  const target = new Date(targetDate).getTime(); // The "Unlock Time" number
  const now = Date.now(); // The "Right Now" number
  return now >= target; // Is "Now" bigger than "Target"?
}
```

### Counting Down:
To show the timer, we subtract: `Unlock Time - Right Now = Time Left`. Then we do some simple math (like "there are 60 seconds in a minute") to turn that big number into days, hours, and minutes!

---

And that's it! You're now a Time-Locked Letter expert! 🌟
