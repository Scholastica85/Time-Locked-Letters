import React, { useEffect, useRef, useState } from 'react';
import LetterForm from './LetterForm';

interface LetterFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (recipient: string, content: string, unlockAt: string) => void;
}

const LetterFormModal: React.FC<LetterFormModalProps> = ({ isOpen, onClose, onCreate }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const previousActiveRef = useRef<Element | null>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      previousActiveRef.current = document.activeElement;
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      document.body.style.overflow = 'hidden';
    } else {
      setVisible(false);
      const timer = setTimeout(() => setMounted(false), 300);
      document.body.style.overflow = '';
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen && previousActiveRef.current instanceof HTMLElement) {
      previousActiveRef.current.focus();
    }
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  if (!mounted) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleBackdropClick}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ease-out ${
        visible ? 'bg-black/60 backdrop-blur-sm' : 'bg-transparent backdrop-blur-none pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-form-title"
    >
      <div
        className={`w-full max-w-2xl transition-all duration-300 ease-out ${
          visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'
        }`}
      >
        <div className="relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 text-slate-400 hover:text-white transition-colors p-2 rounded-full hover:bg-slate-800/60"
            aria-label="Close form"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <LetterForm
            onCreate={(recipient, content, unlockAt) => {
              onCreate(recipient, content, unlockAt);
              onClose();
            }}
            inModal
          />
        </div>
      </div>
    </div>
  );
};

export default LetterFormModal;
