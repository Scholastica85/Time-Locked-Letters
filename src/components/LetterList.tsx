import React from 'react';
import { Letter } from '../types';
import LetterCard from './LetterCard';

interface LetterListProps {
  letters: Letter[];
  onDelete: (id: string) => void;
}

const LetterList: React.FC<LetterListProps> = ({ letters, onDelete }) => {
  if (letters.length === 0) {
    return (
      <div className="text-center py-20 bg-slate-900/30 rounded-3xl border border-slate-800/50 border-dashed">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 shadow-inner text-slate-600 mb-6">
          <span className="text-3xl opacity-50">📭</span>
        </div>
        <h3 className="text-2xl font-bold text-slate-300 mb-3 tracking-tight">The Vault is Empty</h3>
        <p className="text-slate-500 max-w-md mx-auto text-lg leading-relaxed">
          You haven't sealed any time-locked letters yet. Create one above to begin.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
      {letters.map((letter) => (
        <LetterCard 
          key={letter.id} 
          letter={letter} 
          onDelete={onDelete} 
        />
      ))}
    </div>
  );
};

export default LetterList;
