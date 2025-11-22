import React, { useState, useEffect } from 'react';
import { RANDOM_HEX } from '../constants';
import { SpreadType } from '../types';
import { tarotContract } from '../services/TarotContractService';
import { getSpreadTypeValue } from '../services/contractConfig';
import { StorageService } from '../services/StorageService';

interface DrawRoomProps {
  spread: SpreadType;
  onDrawComplete: (cipher: string, readingId: number) => void;
  t: any;
}

const DrawRoom: React.FC<DrawRoomProps> = ({ spread, onDrawComplete, t }) => {
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [cipherStream, setCipherStream] = useState<string[]>([]);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [finalCipher, setFinalCipher] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Breathing state for mobile/auto animation
  const [isBreathing, setIsBreathing] = useState(false);

  // Create deck fan visuals
  const totalCards = 22;
  const fanAngle = 60; // degrees

  // Start breathing animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBreathing(prev => !prev);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleDraw = async () => {
    if (isEncrypting) return;
    setIsEncrypting(true);
    setError(null);

    try {
      // Get spread type value for contract
      const spreadTypeValue = getSpreadTypeValue(spread);

      // Step 1: Request reading from blockchain
      console.log('🎴 Requesting reading from blockchain...');
      const readingData = await tarotContract.requestReading(spreadTypeValue);

      const rId = "#" + readingData.readingId;
      setReadingId(rId);

      // Save reading data to localStorage
      StorageService.saveReading({
        readingId: readingData.readingId,
        randomness: readingData.randomness || '',
        userSecret: readingData.userSecret || '',
        commitment: readingData.commitment || '',
        spreadType: spreadTypeValue,
        timestamp: Date.now()
      });

      // Wait for animation (2 seconds)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Check if contract supports FHE or basic encryption
      const isFHE = !readingData.randomness; // FHE mode doesn't have randomness

      if (!isFHE) {
        // Step 2: Reveal reading on blockchain (Basic encryption only)
        console.log('🔓 Revealing reading...');
        const cipherText = await tarotContract.revealReading(
          readingData.readingId,
          readingData.randomness!,
          readingData.userSecret!
        );

        setFinalCipher(cipherText);

        // Update localStorage with cipher
        StorageService.updateReading(readingData.readingId, { cipherText });

        // Wait for animation (2 seconds)
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Step 3: Complete with cipher text
        onDrawComplete(cipherText, readingData.readingId);
      } else {
        // FHE mode: Cards are already encrypted on-chain
        console.log('✅ FHE reading created - cards encrypted on-chain');
        setFinalCipher('FHE_ENCRYPTED');

        // Complete immediately
        await new Promise(resolve => setTimeout(resolve, 2000));
        onDrawComplete('FHE_ENCRYPTED', readingData.readingId);
      }

    } catch (err: any) {
      console.error('Error drawing cards:', err);
      setError(err.message || 'Failed to draw cards');
      setIsEncrypting(false);
    }
  };

  // Animation effect for cipher text
  useEffect(() => {
    if (!isEncrypting) return;

    const interval = setInterval(() => {
      const newLines = Array.from({ length: 5 }, () => 
        Array.from({ length: 40 }, () => RANDOM_HEX[Math.floor(Math.random() * 16)]).join("")
      );
      setCipherStream(newLines);
    }, 100);

    return () => clearInterval(interval);
  }, [isEncrypting]);

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center z-10 overflow-hidden">

      {/* Error Display */}
      {error && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-md">
          <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <div className="text-red-400 text-xl">⚠️</div>
              <div className="flex-1">
                <h4 className="text-red-400 font-semibold mb-1">Error</h4>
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

      {!isEncrypting ? (
        /* Interactive Deck State */
        <div className="relative w-full max-w-3xl h-96 flex justify-center items-center cursor-pointer group" onClick={handleDraw}>
          <div className="absolute top-[-100px] text-amber-100/70 font-serif tracking-[0.2em] animate-pulse text-center">
            <p className="text-xl mb-2 uppercase">{t.drawFocus}</p>
            <p className="text-sm opacity-50">{t.drawTouch}</p>
          </div>

          {/* The Fan */}
          {Array.from({ length: totalCards }).map((_, i) => {
            // Calculate base position
            const angleBase = (i - totalCards / 2) * (fanAngle / totalCards);
            // Breathing effect: Expand and contract angle slightly
            const angleMultiplier = isBreathing ? 1.2 : 0.8; 
            const currentAngle = angleBase * angleMultiplier;
            
            const yOffset = Math.abs(currentAngle) * 2;
            
            return (
              <div
                key={i}
                className="absolute w-32 h-56 rounded-lg border border-amber-900/50 bg-mystic-800 shadow-lg transition-all duration-[2000ms] ease-in-out origin-bottom"
                style={{
                  transform: `rotate(${currentAngle}deg) translateY(${yOffset}px)`,
                  left: `calc(50% - 4rem + ${currentAngle * 2}px)`, // Slight x-spread
                  backgroundImage: 'repeating-linear-gradient(45deg, #1a1630 0, #1a1630 10px, #0f0c1d 10px, #0f0c1d 20px)'
                }}
              >
                {/* Card Back Pattern */}
                <div className="absolute inset-2 border border-amber-500/20 rounded opacity-50"></div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Encryption State */
        <div className="w-full max-w-2xl text-center relative">
          {/* Central Portal */}
          <div className="relative w-64 h-64 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full border border-amber-500/30 animate-ping"></div>
            <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 animate-spin-slow"></div>
            <div className="absolute inset-4 rounded-full border border-dashed border-amber-500/40 animate-spin-reverse"></div>
            
            {/* Cipher Stream Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-full bg-black/50 backdrop-blur-sm">
              {cipherStream.map((line, i) => (
                <div key={i} className="text-[10px] font-mono text-green-500/60 whitespace-nowrap opacity-70">
                  {line}
                </div>
              ))}
            </div>
          </div>

          <h3 className="text-amber-100 font-serif text-2xl tracking-widest animate-pulse mb-4 uppercase">
            {t.encrypting}
          </h3>
          <p className="text-amber-100/50 font-serif italic text-sm">
            {t.encryptingSub}
          </p>

          {finalCipher && (
            <div className="mt-8 p-4 border border-amber-500/20 bg-black/40 rounded animate-float">
               <div className="text-xs text-amber-500 uppercase tracking-widest mb-1">{t.readingId}: {readingId}</div>
               <div className="font-mono text-xs text-amber-100/60 break-all">{finalCipher.substring(0, 40)}...</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DrawRoom;