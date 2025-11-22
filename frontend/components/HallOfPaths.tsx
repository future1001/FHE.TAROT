import React from 'react';
import { SpreadType, Language } from '../types';
import { Eye, Clock, Heart, Coins } from 'lucide-react';

interface HallOfPathsProps {
  onSelectSpread: (spread: SpreadType) => void;
  t: any;
  lang: Language;
}

const HallOfPaths: React.FC<HallOfPathsProps> = ({ onSelectSpread, t, lang }) => {
  
  // Helper to get translated title and desc
  const getPathData = (type: SpreadType) => {
    switch (type) {
      case SpreadType.ONE_CARD: return { ...t.paths.oneCard, icon: Eye, symbol: '☉' };
      case SpreadType.THREE_CARD: return { ...t.paths.threeCard, icon: Clock, symbol: '☽' };
      case SpreadType.LOVE: return { ...t.paths.love, icon: Heart, symbol: '♀' };
      case SpreadType.WEALTH: return { ...t.paths.wealth, icon: Coins, symbol: '♃' };
      default: return { title: type, desc: '', icon: Eye, symbol: '?' };
    }
  };

  const paths = [SpreadType.ONE_CARD, SpreadType.THREE_CARD, SpreadType.LOVE, SpreadType.WEALTH];

  return (
    <div className="relative w-full min-h-screen flex flex-col items-center justify-center z-10 py-20">
      <div className="text-center mb-12 animate-flicker mt-10">
        <h2 className="font-serif text-2xl text-amber-100 tracking-widest mb-2 uppercase">{t.hallTitle}</h2>
        <div className="h-px w-24 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-8 max-w-6xl">
        {paths.map((type, idx) => {
          const data = getPathData(type);
          return (
            <div
              key={type}
              onClick={() => onSelectSpread(type)}
              className="group cursor-pointer relative w-60 h-80 perspective"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              {/* Card Container */}
              <div className="w-full h-full glass-panel rounded-lg border border-amber-500/20 flex flex-col items-center justify-center transition-all duration-500 transform group-hover:-translate-y-4 group-hover:shadow-[0_0_25px_rgba(212,175,55,0.15)] group-hover:border-amber-500/40">
                
                {/* Back Symbol Watermark */}
                <span className="absolute top-4 right-4 text-6xl text-amber-900/20 font-serif select-none group-hover:text-amber-500/10 transition-colors">
                  {data.symbol}
                </span>

                <div className="mb-6 p-4 rounded-full border border-amber-500/10 group-hover:border-amber-500/30 transition-colors">
                  <data.icon className="w-8 h-8 text-amber-200/80" />
                </div>

                <h3 className="font-serif text-lg text-amber-100 tracking-widest text-center px-4">
                  {data.title}
                </h3>
                <p className="mt-2 text-xs text-amber-100/40 font-sans tracking-wide uppercase">
                  {data.desc}
                </p>

                {/* Hover Glow */}
                <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HallOfPaths;
