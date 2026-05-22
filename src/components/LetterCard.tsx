import React, { useState, useEffect } from 'react';
import { Letter } from '../types';
import { isUnlocked, getRemainingTime, formatCountdown, RemainingTime } from '../utils/time';
import { LockIcon, UnlockIcon, TrashIcon } from './Icons';

interface LetterCardProps {
  letter: Letter;
  onDelete: (id: string) => void;
}

const LetterCard: React.FC<LetterCardProps> = ({ letter, onDelete }) => {
  const [unlocked, setUnlocked] = useState<boolean>(() => isUnlocked(letter.unlockAt));
  const [timeLeft, setTimeLeft] = useState<RemainingTime>(() => getRemainingTime(letter.unlockAt));
  const [pulsing, setPulsing] = useState<boolean>(false);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [revealAnim, setRevealAnim] = useState<boolean>(false);

  useEffect(() => {
    if (unlocked) return;

    const interval = setInterval(() => {
      const remaining = getRemainingTime(letter.unlockAt);
      setTimeLeft(remaining);

      if (isUnlocked(letter.unlockAt)) {
        setUnlocked(true);
        setPulsing(true);
        clearInterval(interval);
        setTimeout(() => setPulsing(false), 1000);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [letter.unlockAt, unlocked]);

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to burn this letter permanently?")) {
      onDelete(letter.id);
    }
  };

  const handleReveal = () => {
    setRevealed(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setRevealAnim(true)));
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl backdrop-blur-md transition-all duration-1000
        ${unlocked
          ? 'bg-slate-900/60 border border-slate-700/50 shadow-xl'
          : 'bg-slate-900/40 border border-[var(--accent-purple)] shadow-[0_0_15px_rgba(168,85,247,0.2)]'
        }
        ${pulsing ? 'animate-pulse' : ''}
      `}
    >
      {/* Delete Button */}
      <button
        onClick={handleDelete}
        className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition-colors z-10 p-2 rounded-full hover:bg-slate-800/50"
        title="Delete letter"
      >
        <TrashIcon />
      </button>

      <div className="p-6 sm:p-8 h-full flex flex-col relative z-0">
        {/* Header / Recipient */}
        <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-700/50">
          <div className={`p-3 rounded-xl shadow-inner transition-colors duration-1000 ${
            unlocked
              ? 'bg-slate-800/80 text-emerald-400 shadow-emerald-400/10'
              : 'bg-slate-950 text-[var(--accent-magenta)] shadow-[var(--accent-magenta)]/20'
            }`}>
            {unlocked ? <UnlockIcon /> : <LockIcon />}
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">To</p>
            <h3 className="text-xl font-extrabold text-white tracking-wide">{letter.recipient}</h3>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col justify-center">
          {!unlocked ? (
            <div className="text-center py-8">
              <p className="text-slate-400 mb-6 font-medium tracking-wide">This letter is time-locked.</p>
              <div className="inline-block bg-slate-950 px-8 py-5 rounded-2xl border border-slate-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
                <p className="font-mono text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-pink)] via-[var(--accent-purple)] to-[var(--accent-magenta)] animate-pulse">
                  {formatCountdown(timeLeft)}
                </p>
              </div>
            </div>
          ) : !revealed ? (
            <div className="text-center py-8">
              <p className="text-slate-400 mb-4 font-medium tracking-wide">This letter has been unlocked.</p>
              <button
                onClick={handleReveal}
                className="relative group overflow-hidden rounded-xl font-bold text-white px-8 py-4 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-emerald-600 opacity-90 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-white transition-opacity"></div>
                <span className="relative flex items-center justify-center gap-2 tracking-wider uppercase text-sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Reveal Letter
                </span>
              </button>
            </div>
          ) : (
            <div className={revealAnim ? 'reveal-content' : 'opacity-0'}>
              <div className="bg-slate-950/50 rounded-2xl p-6 border border-slate-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)]">
                <p className="text-slate-200 whitespace-pre-wrap leading-loose font-serif text-lg">
                  {letter.content}
                </p>
              </div>
              <p className="text-xs text-slate-500 mt-4 text-right font-mono tracking-wider">
                SEALED: {new Date(letter.createdAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LetterCard;
