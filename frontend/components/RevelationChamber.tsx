import React, { useState } from 'react';
import { TarotCard, SpreadType, ReadingResult, Language } from '../types';
import { TAROT_DECK } from '../constants';
import { generateDeepSeekReading } from '../services/deepseekService';
import { tarotContract } from '../services/TarotContractService';
import { StorageService } from '../services/StorageService';
import { Lock, Unlock, RefreshCcw } from 'lucide-react';

interface RevelationChamberProps {
  cipher: string;
  readingId: number;
  spread: SpreadType;
  t: any;
  lang: Language;
}

const RevelationChamber: React.FC<RevelationChamberProps> = ({ cipher, readingId, spread, t, lang }) => {
  const [step, setStep] = useState<'LOCKED' | 'DECRYPTING' | 'REVEALED'>('LOCKED');
  const [result, setResult] = useState<ReadingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDecrypt = async () => {
    setStep('DECRYPTING');
    setError(null);

    try {
      // 1. Get reading data from localStorage
      const readingData = StorageService.getReading(readingId);
      if (!readingData) {
        throw new Error('Reading data not found. Please try again.');
      }

      console.log('🔑 Decrypting cards from blockchain...');

      // 2. Decrypt cards from smart contract
      // Check if FHE mode (no randomness means FHE)
      const isFHE = !readingData.randomness;

      let cardIndices: number[];

      if (isFHE) {
        console.log('🔐 Using FHE decryption...');
        // FHE decryption (no randomness needed)
        cardIndices = await tarotContract.decryptCards(readingId);
      } else {
        console.log('🔓 Using basic decryption...');
        // Basic XOR decryption
        cardIndices = await tarotContract.decryptCards(
          readingId,
          readingData.randomness
        );
      }

      console.log('🎴 Card indices:', cardIndices);

      // 3. Map indices to tarot cards
      const selectedCards: TarotCard[] = cardIndices.map(index => TAROT_DECK[index]);

      // 4. Save cards to localStorage
      StorageService.updateReading(readingId, { cards: cardIndices });

      // 5. Generate AI interpretation using DeepSeek
      console.log('🤖 Generating DeepSeek AI interpretation...');
      const interpretation = await generateDeepSeekReading(selectedCards, spread, lang);

      setResult({
        id: `#${readingId}`,
        cipher,
        cards: selectedCards,
        interpretation,
      });

      // 6. Wait for "Decryption" animation
      setTimeout(() => {
        setStep('REVEALED');
      }, 4000);

    } catch (err: any) {
      console.error('Error decrypting cards:', err);
      setError(err.message || 'Failed to decrypt cards');
      setStep('LOCKED');
    }
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col items-center justify-start pt-28 pb-20 z-10">

      {/* Error Display */}
      {error && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-md">
          <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <div className="text-red-400 text-xl">⚠️</div>
              <div className="flex-1">
                <h4 className="text-red-400 font-semibold mb-1">Decryption Error</h4>
                <p className="text-red-300/80 text-sm">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="mt-2 text-xs text-red-300/60 hover:text-red-300 underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 'LOCKED' && (
        <div className="max-w-lg w-full px-6 text-center animate-float">
           <div className="mb-6 flex justify-center">
             <Lock className="w-12 h-12 text-amber-500/50" />
           </div>
           <h2 className="font-serif text-2xl text-amber-100 tracking-widest mb-4 uppercase">
             {t.revealTitle}
           </h2>
           <p className="text-amber-100/60 mb-8 italic font-serif whitespace-pre-line">
             {t.revealDesc}
           </p>

           <div className="space-y-4">
             <button
                onClick={handleDecrypt}
                className="w-full py-4 bg-amber-900/20 border border-amber-500/20 text-amber-500 tracking-[0.2em] uppercase text-xs hover:bg-amber-500/10 hover:text-amber-300 transition-all cursor-pointer hover:shadow-[0_0_15px_rgba(212,175,55,0.2)]"
             >
               {t.revealBtn}
             </button>
           </div>
        </div>
      )}

      {step === 'DECRYPTING' && (
        <div className="text-center">
          <RefreshCcw className="w-12 h-12 text-mystic-gold animate-spin mb-6 mx-auto" />
          <h3 className="text-amber-100 font-serif tracking-widest text-xl animate-pulse uppercase">
            {t.decrypting}
          </h3>
          <p className="text-amber-100/40 mt-2 font-mono text-xs">
             {t.decryptingSub}
          </p>
        </div>
      )}

      {step === 'REVEALED' && result && (
        <div className="w-full max-w-4xl px-4 flex flex-col items-center animate-flicker">
            <div className="mb-8 flex items-center gap-2 text-green-400/80 text-xs tracking-widest border border-green-900/30 px-4 py-1 rounded-full bg-green-900/10 uppercase">
                <Unlock className="w-3 h-3" /> {t.decryptedSuccess}
            </div>

            {/* Cards Display */}
            <div className="flex flex-wrap justify-center gap-8 mb-12">
              {result.cards.map((card, idx) => (
                <div 
                  key={card.id} 
                  className="relative w-64 h-96 bg-mystic-800 rounded-lg shadow-[0_0_30px_rgba(212,175,55,0.15)] border border-amber-500/40 overflow-hidden group perspective"
                  style={{ 
                    animation: `float 6s ease-in-out ${idx * 2}s infinite` 
                  }}
                >
                   <img 
                      src={card.image} 
                      alt={card.name} 
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-[2s] opacity-80 group-hover:opacity-100"
                   />
                   <div className="absolute bottom-0 w-full bg-gradient-to-t from-black to-transparent p-6 pt-20 text-center">
                      <h4 className="font-serif text-xl text-amber-100 tracking-widest">
                        {lang === 'zh' && card.name_cn ? card.name_cn : card.name}
                      </h4>
                   </div>
                </div>
              ))}
            </div>

            {/* Interpretation Text */}
            <div className="max-w-2xl text-center bg-black/40 p-8 border-t border-b border-amber-500/10 rounded-lg">
                <p className="font-serif text-lg md:text-xl text-amber-100/90 leading-relaxed italic">
                  "{result.interpretation}"
                </p>
            </div>
            
            <div className="mt-8 text-center">
               <p className="text-amber-100/30 text-xs tracking-widest uppercase">
                 {t.privacyNote}
               </p>
            </div>
        </div>
      )}

    </div>
  );
};

export default RevelationChamber;
