import { useState, useEffect, useCallback } from 'react';
import { Letter } from '../types';

const STORAGE_KEY = 'time-locked-letters@v2';

function createMockLetters(): Letter[] {
  const now = Date.now();
  return [
    // 4 Locked Letters
    {
      id: crypto.randomUUID(),
      recipient: 'Dear Future Me',
      content:
        "I hope you're doing well, Future Me. Remember today — this is where it all began. The dreams you're chasing, the late nights, the tiny victories. Don't forget how far you've come.",
      unlockAt: new Date(now + 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 60 * 60 * 1000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      recipient: 'To My Partner',
      content:
        'Some words are meant for the right moment. When you read this, know that this letter was written with love, patience, and the certainty that some things are worth the wait.',
      unlockAt: new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      recipient: 'My Future Self',
      content:
        'Remember who you were when you wrote this. Hold onto that fire. The world will try to soften your edges — don\'t let it. Stay hungry, stay curious, stay unstoppable.',
      unlockAt: new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      recipient: 'Someday, Somehow',
      content:
        'If you\'re reading this, the future arrived. I wonder if you remember writing this — sitting in the quiet, wondering where you\'d be when these words finally saw the light.',
      unlockAt: new Date(now + 90 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    // 4 Unlocked Letters
    {
      id: crypto.randomUUID(),
      recipient: 'Childhood Memories',
      content:
        'I remember that summer vividly — the smell of pine, the creaky wooden floorboards of the old cabin, and the way the sunset painted the lake gold. Time moves fast, but some moments are timeless.',
      unlockAt: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      recipient: 'Graduation Day',
      content:
        "Congratulations! You earned every bit of this. All those all-nighters, the cups of coffee, the doubt you pushed through — it was all worth it. Here's to the next chapter.",
      unlockAt: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      recipient: 'Old Friend',
      content:
        'It\'s funny how life pulls people in different directions. I hope this finds you well, wherever you are. Some friendships don\'t need daily words — they just are.',
      unlockAt: new Date(now - 14 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      recipient: 'Birthday Wish',
      content:
        'Another year around the sun. You\'ve grown more than you realize. Be proud of the person you\'ve become — not despite the struggles, but because of them. Here\'s to you.',
      unlockAt: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 180 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

export function useLetters() {
  const [letters, setLetters] = useState<Letter[]>(() => {
    try {
      localStorage.removeItem('time-locked-letters');
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as Letter[];
      }
      const mocks = createMockLetters();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mocks));
      return mocks;
    } catch (e) {
      console.error('Failed to read from localStorage, falling back to mock data', e);
      return createMockLetters();
    }
  });

  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(letters));
      setStorageError(null);
    } catch (e) {
      if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        setStorageError('Storage is full. Your changes may not be saved across sessions.');
      } else {
        setStorageError('Unable to save changes to local storage.');
      }
      console.error('Failed to save letters to localStorage', e);
    }
  }, [letters]);

  const createLetter = useCallback(
    (recipient: string, content: string, unlockAt: string) => {
      const newLetter: Letter = {
        id: crypto.randomUUID(),
        recipient,
        content,
        unlockAt: new Date(unlockAt).toISOString(),
        createdAt: new Date().toISOString(),
      };
      setLetters((prev) => [newLetter, ...prev]);
    },
    [],
  );

  const deleteLetter = useCallback((id: string) => {
    setLetters((prev) => prev.filter((letter) => letter.id !== id));
  }, []);

  return {
    letters,
    createLetter,
    deleteLetter,
    storageError,
  };
}
