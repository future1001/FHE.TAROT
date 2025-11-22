import React from 'react';
import { BookOpen } from 'lucide-react';

interface GateOfInscriptionProps {
  onProceed: () => void;
  t: any;
}

const GateOfInscription: React.FC<GateOfInscriptionProps> = ({ onProceed, t }) => {
  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center z-10">
      {/* Mystical Book Effect */}
      <div className="absolute pointer-events-none opacity-20 animate-pulse">
        <svg width="600" height="600" viewBox="0 0 100 100">
          <path
            d="M30 20 L70 20 L70 80 L50 70 L30 80 Z"
            stroke="#d4af37"
            strokeWidth="0.5"
            fill="none"
            strokeDasharray="2, 2"
          />
          <circle cx="50" cy="50" r="30" stroke="#d4af37" strokeWidth="0.2" fill="none" />
          <circle cx="50" cy="50" r="25" stroke="#d4af37" strokeWidth="0.2" fill="none" opacity="0.5" />
        </svg>
      </div>

      <div className="text-center space-y-8 max-w-lg px-6 animate-float">
        <BookOpen className="w-8 h-8 mx-auto text-mystic-gold mb-4" />

        <h2 className="font-serif text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-700/50 tracking-widest uppercase">
          {t.inscriptionTitle}
        </h2>

        <p className="font-serif text-amber-100/90 italic text-2xl leading-relaxed whitespace-pre-line">
          {t.inscriptionMessage}
        </p>

        <button
          onClick={onProceed}
          className="mt-8 group relative px-8 py-3 bg-transparent overflow-hidden rounded-none border border-amber-500/40 transition-all hover:border-amber-400 cursor-pointer"
        >
          <div className="absolute inset-0 w-0 bg-amber-500/10 transition-all duration-[250ms] ease-out group-hover:w-full"></div>
          <span className="relative text-amber-100 tracking-[0.2em] font-light text-sm group-hover:font-normal uppercase">
            [ {t.inscriptionButton} ]
          </span>
        </button>
      </div>
    </div>
  );
};

export default GateOfInscription;
