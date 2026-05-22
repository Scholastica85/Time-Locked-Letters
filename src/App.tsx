import React, { useState, useCallback, useEffect } from 'react';
import { useLetters } from './hooks/useLetters';
import { useToast } from './hooks/useToast';
import HeroSpotlight from './components/HeroSpotlight';
import LetterFormModal from './components/LetterFormModal';
import LetterList from './components/LetterList';

const App: React.FC = () => {
  const { letters, createLetter, deleteLetter, storageError } = useLetters();
  const { showToast } = useToast();
  const [isFormOpen, setFormOpen] = useState(false);

  useEffect(() => {
    if (storageError) showToast(storageError);
  }, [storageError, showToast]);

  const openForm = useCallback(() => setFormOpen(true), []);
  const closeForm = useCallback(() => setFormOpen(false), []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#020617] selection:bg-[var(--accent-purple)] selection:text-white">
      {/* Background ambient luxury glow effects */}
      <div className="absolute top-[-25%] left-[-15%] w-[60%] h-[60%] bg-[var(--accent-purple)] rounded-full mix-blend-screen filter blur-[150px] opacity-20 pointer-events-none animate-pulse" style={{ animationDuration: '8s' }}></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[var(--accent-pink)] rounded-full mix-blend-screen filter blur-[140px] opacity-[0.15] pointer-events-none animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }}></div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        {/* Header */}
        <header className="text-center mb-16">
          <div className="inline-flex items-center justify-center mb-6 p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--accent-purple)] to-[var(--accent-magenta)] opacity-20 rounded-3xl blur"></div>
            <span className="text-5xl relative z-10 drop-shadow-lg">⏳</span>
          </div>
          <h1 className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-slate-500 tracking-tighter mb-6 pb-2">
            Time-Locked Letters
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
            Seal your thoughts in a digital vault. They remain cryptographically locked until the future arrives.
          </p>
        </header>

        {/* Hero Spotlight */}
        <HeroSpotlight letters={letters} />

        {/* Main Content */}
        <main className="max-w-6xl mx-auto">
          {/* Seal New Letter CTA Button */}
          <div className="flex justify-center mb-14">
            <button
              onClick={openForm}
              className="relative group overflow-hidden rounded-xl font-bold text-white px-10 py-5 text-lg transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-magenta)] opacity-90 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-white transition-opacity"></div>
              <span className="relative flex items-center justify-center gap-3 tracking-widest uppercase text-sm">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Seal New Letter
              </span>
            </button>
          </div>

          {/* Letter Form Modal */}
          <LetterFormModal
            isOpen={isFormOpen}
            onClose={closeForm}
            onCreate={createLetter}
          />

          {/* Vault Section */}
          <div className="mt-8">
            <div className="flex items-end justify-between mb-10 pb-6 border-b border-slate-800">
              <h2 className="text-3xl font-extrabold text-white tracking-tight">The Vault</h2>
              <span className="bg-slate-900 border border-slate-800 text-slate-300 px-4 py-1.5 rounded-full text-sm font-bold shadow-inner tracking-widest uppercase">
                {letters.length} {letters.length === 1 ? 'Letter' : 'Letters'}
              </span>
            </div>
            <LetterList letters={letters} onDelete={deleteLetter} />
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-32 text-center text-slate-600 text-sm pb-8 font-medium">
          <p>© {new Date().getFullYear()} Time-Locked Letters. Your secrets remain natively isolated on this device.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
