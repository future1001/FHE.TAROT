import { CONTRACT_CONFIG } from './contractConfig';

/**
 * Wallet Service
 * Handles wallet connection and network switching
 */
export class WalletService {
  /**
   * Check if MetaMask is installed
   */
  static isMetaMaskInstalled(): boolean {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  }

  /**
   * Get current network chain ID
   */
  static async getCurrentChainId(): Promise<number> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask not detected');
    }

    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    return parseInt(chainId, 16);
  }

  /**
   * Switch to Sepolia network
   */
  static async switchToSepolia(): Promise<void> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask not detected. Please install MetaMask.');
    }

    const targetChainId = `0x${CONTRACT_CONFIG.chainId.toString(16)}`;

    try {
      // Try to switch to the network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: targetChainId }],
      });

      console.log('✅ Switched to Sepolia network');
    } catch (error: any) {
      // This error code indicates that the chain has not been added to MetaMask
      if (error.code === 4902) {
        try {
          // Add the network
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: targetChainId,
              chainName: CONTRACT_CONFIG.chainName,
              nativeCurrency: {
                name: 'Sepolia ETH',
                symbol: 'ETH',
                decimals: 18
              },
              rpcUrls: [CONTRACT_CONFIG.rpcUrl],
              blockExplorerUrls: [CONTRACT_CONFIG.blockExplorer]
            }]
          });

          console.log('✅ Sepolia network added and switched');
        } catch (addError) {
          console.error('Failed to add Sepolia network:', addError);
          throw new Error('Failed to add Sepolia network. Please add it manually.');
        }
      } else {
        console.error('Failed to switch network:', error);
        throw new Error('Failed to switch to Sepolia network. Please switch manually.');
      }
    }
  }

  /**
   * Connect wallet and switch to Sepolia
   * @returns Connected wallet address
   */
  static async connectWallet(): Promise<string> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask not detected. Please install MetaMask from https://metamask.io');
    }

    try {
      console.log('🔗 Connecting wallet...');

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please unlock MetaMask.');
      }

      const address = accounts[0];
      console.log('✅ Wallet connected:', address);

      // Check current network
      const currentChainId = await this.getCurrentChainId();
      console.log('Current chain ID:', currentChainId);

      // Switch to Sepolia if not already on it
      if (currentChainId !== CONTRACT_CONFIG.chainId) {
        console.log(`⚠️ Wrong network detected. Switching to ${CONTRACT_CONFIG.chainName}...`);
        await this.switchToSepolia();
      } else {
        console.log(`✅ Already on ${CONTRACT_CONFIG.chainName} network`);
      }

      return address;

    } catch (error: any) {
      console.error('Wallet connection error:', error);

      if (error.code === 4001) {
        throw new Error('Connection rejected. Please approve the connection in MetaMask.');
      } else if (error.code === -32002) {
        throw new Error('Connection request pending. Please check MetaMask.');
      } else {
        throw error;
      }
    }
  }

  /**
   * Listen for account changes
   */
  static onAccountsChanged(callback: (accounts: string[]) => void): void {
    if (!this.isMetaMaskInstalled()) return;

    window.ethereum.on('accountsChanged', callback);
  }

  /**
   * Listen for network changes
   */
  static onChainChanged(callback: (chainId: string) => void): void {
    if (!this.isMetaMaskInstalled()) return;

    window.ethereum.on('chainChanged', callback);
  }

  /**
   * Remove all listeners
   */
  static removeAllListeners(): void {
    if (!this.isMetaMaskInstalled()) return;

    window.ethereum.removeAllListeners('accountsChanged');
    window.ethereum.removeAllListeners('chainChanged');
  }

  /**
   * Get current account
   */
  static async getCurrentAccount(): Promise<string | null> {
    if (!this.isMetaMaskInstalled()) return null;

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_accounts'
      });

      return accounts && accounts.length > 0 ? accounts[0] : null;
    } catch (error) {
      console.error('Error getting current account:', error);
      return null;
    }
  }

  /**
   * Format address for display (0x1234...5678)
   */
  static formatAddress(address: string): string {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  }
}

// Type declarations for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
