import React from 'react';
import { Moon, Globe } from 'lucide-react';
import { Language } from '../types';

interface HeaderProps {
  walletAddress: string | null;
  onConnect: () => void;
  onLogoClick?: () => void;
  lang: Language;
  onToggleLanguage: () => void;
  t: any;
}

const Header: React.FC<HeaderProps> = ({ walletAddress, onConnect, onLogoClick, lang, onToggleLanguage, t }) => {
  return (
    <header className="fixed top-0 left-0 w-full flex justify-between items-center px-6 md:px-8 py-4 z-50 glass-panel border-b-0 border-b-amber-900/20">
      {/* Left: Logo */}
      <div
        className="flex items-center gap-2 text-amber-100 cursor-pointer hover:text-mystic-gold transition-colors group"
        onClick={onLogoClick}
      >
        <Moon className="w-6 h-6 text-mystic-gold animate-pulse-slow group-hover:scale-110 transition-transform" />
        <span className="font-serif text-lg md:text-xl tracking-widest font-bold">FHE.TAROT</span>
      </div>

      {/* Center: Title */}
      <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2">
        <h1 className="font-serif text-amber-100/60 tracking-[0.2em] text-xs md:text-sm uppercase whitespace-nowrap">
          {t.headerTitle}
        </h1>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-4">
        {/* Language Switcher */}
        <button 
          onClick={onToggleLanguage}
          className="flex items-center gap-1 text-amber-100/60 hover:text-mystic-gold transition-colors"
        >
          <Globe className="w-4 h-4" />
          <span className="text-xs font-serif uppercase">{lang === 'en' ? 'EN' : '中文'}</span>
        </button>

        {/* Wallet */}
        <button
          onClick={onConnect}
          disabled={!!walletAddress}
          className={`px-4 md:px-5 py-2 rounded-full text-xs tracking-widest transition-all duration-500 border ${
            walletAddress
              ? 'bg-mystic-gold/10 border-mystic-gold/50 text-mystic-gold cursor-default'
              : 'bg-mystic-800/80 border-amber-500/30 text-amber-100 hover:bg-mystic-gold hover:text-mystic-900 hover:shadow-[0_0_15px_rgba(212,175,55,0.4)] cursor-pointer'
          }`}
        >
          {walletAddress ? `${t.connected} ✓ ${walletAddress.slice(0, 4)}...` : t.connectWallet}
        </button>
      </div>
    </header>
  );
};

export default Header;
