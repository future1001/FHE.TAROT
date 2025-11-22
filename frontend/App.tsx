import React, { useState, useEffect } from 'react';
import { AppStage, SpreadType, Language } from './types';
import { TRANSLATIONS } from './constants';
import { WalletService } from './services/WalletService';
import StarField from './components/StarField';
import Header from './components/Header';
import GateOfIdentity from './components/GateOfIdentity';
import GateOfInscription from './components/GateOfInscription';
import HallOfPaths from './components/HallOfPaths';
import DrawRoom from './components/DrawRoom';
import RevelationChamber from './components/RevelationChamber';
import Footer from './components/Footer';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>(AppStage.GATE);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [selectedSpread, setSelectedSpread] = useState<SpreadType>(SpreadType.ONE_CARD);
  const [encryptedCipher, setEncryptedCipher] = useState<string>('');
  const [currentReadingId, setCurrentReadingId] = useState<number>(0);
  const [lang, setLang] = useState<Language>('en');
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  // Check for existing wallet connection on mount
  useEffect(() => {
    checkExistingConnection();
    setupWalletListeners();

    return () => {
      WalletService.removeAllListeners();
    };
  }, []);

  const checkExistingConnection = async () => {
    try {
      const account = await WalletService.getCurrentAccount();
      if (account) {
        setWalletAddress(account);
        // Don't automatically go to HALL, let user click to continue
      }
    } catch (error) {
      console.error('Error checking existing connection:', error);
    }
  };

  const setupWalletListeners = () => {
    // Listen for account changes
    WalletService.onAccountsChanged((accounts: string[]) => {
      if (accounts.length === 0) {
        // User disconnected wallet
        setWalletAddress(null);
        setStage(AppStage.GATE);
        console.log('👛 Wallet disconnected');
      } else {
        // User switched account
        setWalletAddress(accounts[0]);
        console.log('👛 Account switched:', accounts[0]);
      }
    });

    // Listen for network changes
    WalletService.onChainChanged((chainId: string) => {
      console.log('🔄 Network changed:', chainId);
      // Reload the page when network changes to avoid issues
      window.location.reload();
    });
  };

  const handleConnectWallet = async () => {
    setConnectionError(null);

    try {
      console.log('🔗 Initiating wallet connection...');

      // Connect wallet and auto-switch to Sepolia
      const address = await WalletService.connectWallet();

      setWalletAddress(address);
      setStage(AppStage.INSCRIPTION);

      console.log('✅ Wallet connected and ready!');

    } catch (error: any) {
      console.error('Connection error:', error);
      setConnectionError(error.message || 'Failed to connect wallet');

      // Show error alert
      const errorMsg = lang === 'zh'
        ? `连接失败: ${error.message}`
        : `Connection failed: ${error.message}`;

      alert(errorMsg);
    }
  };

  const handleSelectSpread = (spread: SpreadType) => {
    setSelectedSpread(spread);
    setStage(AppStage.DRAW);
  };

  const handleProceedToHall = () => {
    setStage(AppStage.HALL);
  };

  const handleDrawComplete = (cipher: string, readingId: number) => {
    setEncryptedCipher(cipher);
    setCurrentReadingId(readingId);
    setStage(AppStage.REVELATION);
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'zh' : 'en');
  };

  const handleLogoClick = () => {
    // Return to gate if wallet is connected, otherwise stay
    if (walletAddress) {
      setStage(AppStage.HALL);
    }
  };

  return (
    <div className="min-h-screen w-full bg-mystic-900 text-slate-200 font-sans overflow-x-hidden selection:bg-amber-500/30">
      <StarField />

      <Header
        walletAddress={walletAddress}
        onConnect={handleConnectWallet}
        onLogoClick={handleLogoClick}
        lang={lang}
        onToggleLanguage={toggleLanguage}
        t={t}
      />

      <main className="relative z-10 w-full min-h-screen flex flex-col">
        {stage === AppStage.GATE && (
          <GateOfIdentity
            onConnect={handleConnectWallet}
            t={t}
          />
        )}

        {stage === AppStage.INSCRIPTION && (
          <GateOfInscription
            onProceed={handleProceedToHall}
            t={t}
          />
        )}

        {stage === AppStage.HALL && (
          <HallOfPaths
            onSelectSpread={handleSelectSpread}
            t={t}
            lang={lang}
          />
        )}

        {stage === AppStage.DRAW && (
          <DrawRoom 
            spread={selectedSpread} 
            onDrawComplete={handleDrawComplete} 
            t={t}
          />
        )}

        {stage === AppStage.REVELATION && (
          <RevelationChamber
            cipher={encryptedCipher}
            readingId={currentReadingId}
            spread={selectedSpread}
            t={t}
            lang={lang}
          />
        )}
      </main>

      <Footer t={t} />
    </div>
  );
};

export default App;
