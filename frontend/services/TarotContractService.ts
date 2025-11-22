import { ethers, BrowserProvider, Contract, Signer } from 'ethers';
import { CONTRACT_CONFIG, CONTRACT_ABI, SpreadType } from './contractConfig';
import { tarotContractFHE } from './TarotContractServiceFHE';

// Re-export the FHE service as default if FHE is enabled
const shouldUseFHE = CONTRACT_CONFIG.useFHE;

if (shouldUseFHE) {
  console.log('⚡ Using FHE-enabled contract service');
}

/**
 * Tarot Contract Service
 * Handles all blockchain interactions for encrypted tarot readings
 * Automatically uses FHE service if enabled in config
 */
export class TarotContractService {
  private provider: BrowserProvider | null = null;
  private contract: Contract | null = null;
  private signer: Signer | null = null;

  /**
   * Initialize the contract service
   */
  async initialize(): Promise<void> {
    if (!window.ethereum) {
      throw new Error('MetaMask not detected. Please install MetaMask.');
    }

    this.provider = new ethers.BrowserProvider(window.ethereum);

    // Check if we're on the correct network
    const network = await this.provider.getNetwork();
    if (Number(network.chainId) !== CONTRACT_CONFIG.chainId) {
      throw new Error(`Please switch to ${CONTRACT_CONFIG.chainName} network`);
    }

    this.signer = await this.provider.getSigner();
    this.contract = new ethers.Contract(
      CONTRACT_CONFIG.address,
      CONTRACT_ABI,
      this.signer
    );
  }

  /**
   * Switch to Sepolia network
   */
  async switchToSepoliaNetwork(): Promise<void> {
    if (!window.ethereum) {
      throw new Error('MetaMask not detected');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${CONTRACT_CONFIG.chainId.toString(16)}` }],
      });
    } catch (error: any) {
      // If network doesn't exist, add it
      if (error.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: `0x${CONTRACT_CONFIG.chainId.toString(16)}`,
            chainName: CONTRACT_CONFIG.chainName,
            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            rpcUrls: [CONTRACT_CONFIG.rpcUrl],
            blockExplorerUrls: [CONTRACT_CONFIG.blockExplorer]
          }]
        });
      } else {
        throw error;
      }
    }
  }

  /**
   * Request a new tarot reading
   * @param spreadType Type of spread (0-3)
   * @returns Reading data with ID and secrets
   */
  async requestReading(spreadType: SpreadType): Promise<{
    readingId: number;
    randomness: string;
    userSecret: string;
    commitment: string;
  }> {
    if (!this.contract) {
      await this.initialize();
    }

    // Generate randomness and user secret
    const randomness = ethers.randomBytes(32);
    const userSecret = ethers.randomBytes(32);

    // Create commitment
    const commitment = ethers.keccak256(
      ethers.concat([randomness, userSecret])
    );

    console.log('📝 Requesting reading...');
    console.log('Spread type:', spreadType);
    console.log('Commitment:', commitment);

    // Send transaction
    const tx = await this.contract!.requestReading(spreadType, commitment);
    console.log('⏳ Transaction sent:', tx.hash);

    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed:', receipt.hash);

    // Get reading ID from event
    const event = receipt.logs.find(
      (log: any) => {
        try {
          const parsed = this.contract!.interface.parseLog(log);
          return parsed?.name === 'ReadingCreated';
        } catch {
          return false;
        }
      }
    );

    if (!event) {
      throw new Error('ReadingCreated event not found');
    }

    const parsedEvent = this.contract!.interface.parseLog(event);
    const readingId = Number(parsedEvent!.args[0]);

    console.log('🎴 Reading created! ID:', readingId);

    // Return reading data (IMPORTANT: Store these securely!)
    return {
      readingId,
      randomness: ethers.hexlify(randomness),
      userSecret: ethers.hexlify(userSecret),
      commitment
    };
  }

  /**
   * Reveal a tarot reading
   * @param readingId The reading ID
   * @param randomness Hex string of randomness
   * @param userSecret Hex string of user secret
   * @returns Cipher text
   */
  async revealReading(
    readingId: number,
    randomness: string,
    userSecret: string
  ): Promise<string> {
    if (!this.contract) {
      await this.initialize();
    }

    console.log('🔓 Revealing reading:', readingId);

    // Send transaction
    const tx = await this.contract!.revealReading(
      readingId,
      randomness,
      userSecret
    );
    console.log('⏳ Transaction sent:', tx.hash);

    await tx.wait();
    console.log('✅ Reading revealed!');

    // Get cipher text
    const cipherText = await this.contract!.getCipherText(readingId);
    console.log('🔐 Cipher text:', cipherText);

    return cipherText;
  }

  /**
   * Decrypt cards from a reading
   * @param readingId The reading ID
   * @param randomness Hex string of randomness (used as decryption key)
   * @returns Array of card indices (0-21)
   */
  async decryptCards(
    readingId: number,
    randomness: string
  ): Promise<number[]> {
    if (!this.contract) {
      await this.initialize();
    }

    console.log('🔑 Decrypting cards for reading:', readingId);

    // Call view function
    const cardIndices = await this.contract!.decryptCards(readingId, randomness);

    // Convert BigInt array to number array
    const cards = cardIndices.map((idx: bigint) => Number(idx));

    console.log('🎴 Decrypted cards:', cards);

    return cards;
  }

  /**
   * Get user's reading history
   * @param userAddress User's wallet address
   * @returns Array of reading IDs
   */
  async getUserReadings(userAddress: string): Promise<number[]> {
    if (!this.contract) {
      await this.initialize();
    }

    const readingIds = await this.contract!.getUserReadings(userAddress);
    return readingIds.map((id: bigint) => Number(id));
  }

  /**
   * Get reading details
   * @param readingId The reading ID
   * @returns Reading details
   */
  async getReadingDetails(readingId: number): Promise<{
    user: string;
    spread: number;
    encryptedResult: string;
    timestamp: number;
    revealed: boolean;
  }> {
    if (!this.contract) {
      await this.initialize();
    }

    const [user, spread, encryptedResult, timestamp, revealed] =
      await this.contract!.getReading(readingId);

    return {
      user,
      spread: Number(spread),
      encryptedResult,
      timestamp: Number(timestamp),
      revealed
    };
  }

  /**
   * Get current user's address
   */
  async getCurrentUser(): Promise<string> {
    if (!this.signer) {
      await this.initialize();
    }
    return await this.signer!.getAddress();
  }

  /**
   * Get contract address
   */
  getContractAddress(): string {
    return CONTRACT_CONFIG.address;
  }

  /**
   * Get block explorer URL for a transaction
   */
  getTransactionUrl(txHash: string): string {
    return `${CONTRACT_CONFIG.blockExplorer}/tx/${txHash}`;
  }

  /**
   * Get block explorer URL for the contract
   */
  getContractUrl(): string {
    return `${CONTRACT_CONFIG.blockExplorer}/address/${CONTRACT_CONFIG.address}`;
  }
}

// Export singleton instance
// Use FHE service if enabled, otherwise use basic service
export const tarotContract = shouldUseFHE ? tarotContractFHE : new TarotContractService();
