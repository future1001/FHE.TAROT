import React from 'react';
import { Sparkles } from 'lucide-react';

interface GateOfIdentityProps {
  onConnect: () => void;
  t: any;
}

const GateOfIdentity: React.FC<GateOfIdentityProps> = ({ onConnect, t }) => {
  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center z-10">
      {/* Rotating Magic Circle Background Effect */}
      <div className="absolute pointer-events-none opacity-20 animate-spin-slow">
        <svg width="600" height="600" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" stroke="#d4af37" strokeWidth="0.5" fill="none" strokeDasharray="2, 2" />
            <rect x="27.5" y="27.5" width="45" height="45" stroke="#d4af37" strokeWidth="0.2" fill="none" transform="rotate(45 50 50)" />
            <circle cx="50" cy="50" r="20" stroke="#d4af37" strokeWidth="0.2" fill="none" />
        </svg>
      </div>

      <div className="text-center space-y-8 max-w-lg px-6 animate-float">
        <Sparkles className="w-8 h-8 mx-auto text-mystic-gold mb-4" />
        
        <h2 className="font-serif text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-700/50 tracking-widest uppercase">
          {t.gateTitle}
        </h2>
        
        <p className="font-serif text-amber-100/70 italic text-lg leading-relaxed whitespace-pre-line">
          {t.gateSubtitle}
        </p>

        <button
          onClick={onConnect}
          className="mt-8 group relative px-8 py-3 bg-transparent overflow-hidden rounded-none border border-amber-500/40 transition-all hover:border-amber-400 cursor-pointer"
        >
          <div className="absolute inset-0 w-0 bg-amber-500/10 transition-all duration-[250ms] ease-out group-hover:w-full"></div>
          <span className="relative text-amber-100 tracking-[0.2em] font-light text-sm group-hover:font-normal uppercase">
            [ {t.connectWallet} ]
          </span>
        </button>
      </div>
    </div>
  );
};

export default GateOfIdentity;
