import React, { useState, useEffect } from 'react';
import { Letter } from '../types';
import { isUnlocked, getRemainingTime, formatCountdown, RemainingTime } from '../utils/time';

interface HeroSpotlightProps {
  letters: Letter[];
}

const HeroSpotlight: React.FC<HeroSpotlightProps> = ({ letters }) => {
  const [, tick] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const locked = letters
    .filter((l) => !isUnlocked(l.unlockAt))
    .sort((a, b) => new Date(a.unlockAt).getTime() - new Date(b.unlockAt).getTime());

  const unlocked = letters
    .filter((l) => isUnlocked(l.unlockAt))
    .sort((a, b) => new Date(b.unlockAt).getTime() - new Date(a.unlockAt).getTime());

  const closestLocked = locked[0] ?? null;
  const latestUnlocked = unlocked[0] ?? null;

  if (letters.length === 0) {
    return (
      <div
        className={`max-w-3xl mx-auto mb-20 transition-all duration-700 ease-out transform ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-900/80 border border-slate-800/60 p-10 sm:p-14 text-center">
          <div className="absolute top-[-60%] left-[-20%] w-[80%] h-[80%] bg-[var(--accent-purple)] rounded-full mix-blend-screen filter blur-[120px] opacity-10 pointer-events-none"></div>
          <div className="absolute bottom-[-40%] right-[-20%] w-[60%] h-[60%] bg-[var(--accent-pink)] rounded-full mix-blend-screen filter blur-[100px] opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-950/80 border border-slate-800 shadow-[inset_0_0_30px_rgba(168,85,247,0.1)] mb-8">
              <span className="text-5xl drop-shadow-lg">🔮</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-slate-500 mb-4">
              The Vault Awaits
            </h2>
            <p className="text-lg text-slate-400 max-w-lg mx-auto leading-relaxed font-medium">
              No letters sealed yet. Your first secret is waiting to be written — timeless, untouchable, locked until the moment you choose.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!closestLocked && latestUnlocked) {
    return (
      <div
        className={`max-w-3xl mx-auto mb-20 transition-all duration-700 ease-out transform ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-900/80 border border-emerald-800/40 p-10 sm:p-14 text-center">
          <div className="absolute top-[-50%] left-[-10%] w-[60%] h-[60%] bg-emerald-500 rounded-full mix-blend-screen filter blur-[120px] opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-950/80 border border-emerald-800/60 shadow-[inset_0_0_30px_rgba(16,185,129,0.1)] mb-8">
              <span className="text-5xl drop-shadow-lg">🔓</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-slate-500 mb-4">
              All Vaults Are Open
            </h2>
            <p className="text-lg text-slate-400 max-w-lg mx-auto leading-relaxed font-medium">
              Every sealed letter has been revealed. Your words have reached their destination — time to seal something new.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!closestLocked) return null;

  const timeLeft: RemainingTime = getRemainingTime(closestLocked.unlockAt);

  return (
    <div
      className={`max-w-3xl mx-auto mb-20 transition-all duration-700 ease-out transform ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-900/80 border border-[var(--accent-purple)]/40 shadow-[0_0_30px_rgba(168,85,247,0.1)] p-8 sm:p-10">
        <div className="absolute top-[-40%] left-[-10%] w-[50%] h-[50%] bg-[var(--accent-purple)] rounded-full mix-blend-screen filter blur-[100px] opacity-15 pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-purple)]">
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent-purple)] animate-pulse"></span>
              Next Vault Unlock
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
            <div className="flex items-center gap-5 flex-shrink-0">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-[inset_0_0_20px_rgba(168,85,247,0.15)]">
                <span className="text-3xl drop-shadow-lg">🔒</span>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">To</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide">
                  {closestLocked.recipient}
                </h3>
              </div>
            </div>

            <div className="flex-1 text-center sm:text-right">
              <div className="inline-block bg-slate-950/80 px-6 py-4 rounded-2xl border border-slate-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
                <p className="font-mono text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-pink)] via-[var(--accent-purple)] to-[var(--accent-magenta)]">
                  {formatCountdown(timeLeft)}
                </p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1 font-semibold">remaining</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4 text-xs text-slate-500 font-medium">
            <span>Sealed {new Date(closestLocked.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            <span className="text-slate-700">·</span>
            <span>Unlocks {new Date(closestLocked.unlockAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSpotlight;
