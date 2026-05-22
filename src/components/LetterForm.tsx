import React, { useState } from 'react';

interface LetterFormProps {
  onCreate: (recipient: string, content: string, unlockAt: string) => void;
  inModal?: boolean;
}

const LetterForm: React.FC<LetterFormProps> = ({ onCreate, inModal = false }) => {
  const [recipient, setRecipient] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [unlockAt, setUnlockAt] = useState<string>('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedRecipient = recipient.trim();
    const trimmedContent = content.trim();
    if (!trimmedRecipient || !trimmedContent || !unlockAt) return;

    const unlockDate = new Date(unlockAt);
    if (isNaN(unlockDate.getTime())) return;

    onCreate(trimmedRecipient, trimmedContent, unlockAt);
    setRecipient('');
    setContent('');
    setUnlockAt('');
  };

  // Local-time ISO string for datetime-local min attribute
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const nowStr = `${y}-${m}-${d}T${hh}:${mm}`;

  return (
    <div className={`bg-slate-900/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-slate-700/50 transition-all duration-500 shadow-[0_0_15px_rgba(168,85,247,0.15)] hover:shadow-[0_0_25px_rgba(217,70,239,0.25)] relative overflow-hidden ${inModal ? '' : 'mb-12 max-w-2xl mx-auto'}`}>
      {/* Subtle top border glow */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-purple)] to-transparent opacity-50"></div>
      
      <div className="mb-8 text-center relative z-10">
        <h2 id="letter-form-title" className="text-3xl font-extrabold tracking-tight text-white mb-2 glow-text">Seal a New Letter</h2>
        <p className="text-slate-400 font-medium text-sm sm:text-base">
          Write a note that refuses to open until the exact moment you choose.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
        <div>
          <label htmlFor="recipient" className="block text-sm font-semibold text-slate-300 mb-2 tracking-wide uppercase">Recipient Name</label>
          <input
            id="recipient"
            type="text"
            required
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)] focus:border-transparent transition-all shadow-inner"
            placeholder="For whom is this letter?"
          />
        </div>

        <div>
          <label htmlFor="unlockAt" className="block text-sm font-semibold text-slate-300 mb-2 tracking-wide uppercase">Unlock Date & Time</label>
          <input
            id="unlockAt"
            type="datetime-local"
            required
            min={nowStr}
            value={unlockAt}
            onChange={(e) => setUnlockAt(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)] focus:border-transparent transition-all shadow-inner [color-scheme:dark]"
          />
        </div>

        <div>
          <label htmlFor="content" className="block text-sm font-semibold text-slate-300 mb-2 tracking-wide uppercase">The Message</label>
          <textarea
            id="content"
            required
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)] focus:border-transparent transition-all shadow-inner resize-none"
            placeholder="Write your timeless message here..."
          ></textarea>
        </div>

        <button
          type="submit"
          className="w-full relative group overflow-hidden rounded-xl font-bold text-white py-4 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(236,72,153,0.4)]"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-magenta)] opacity-90 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-white transition-opacity"></div>
          <span className="relative flex items-center justify-center gap-2 tracking-wider uppercase text-sm">
            Seal Letter <span className="text-xl">🔒</span>
          </span>
        </button>
      </form>
    </div>
  );
};

export default LetterForm;
