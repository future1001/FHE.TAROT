import { ethers, BrowserProvider, Contract, Signer } from 'ethers';
import { CONTRACT_CONFIG, getContractABI, SpreadType } from './contractConfig';
import { FHEService } from './FHEService';

/**
 * FHE-enabled Tarot Contract Service
 * Handles blockchain interactions with FHE encryption support
 */
export class TarotContractServiceFHE {
  private provider: BrowserProvider | null = null;
  private contract: Contract | null = null;
  private signer: Signer | null = null;
  private useFHE: boolean = false;

  /**
   * Initialize the contract service
   */
  async initialize(): Promise<void> {
    if (!window.ethereum) {
      throw new Error('MetaMask not detected. Please install MetaMask.');
    }

    this.provider = new ethers.BrowserProvider(window.ethereum);

    // Check network
    const network = await this.provider.getNetwork();
    if (Number(network.chainId) !== CONTRACT_CONFIG.chainId) {
      throw new Error(`Please switch to ${CONTRACT_CONFIG.chainName} network`);
    }

    this.signer = await this.provider.getSigner();
    this.useFHE = CONTRACT_CONFIG.useFHE;

    // Get appropriate ABI
    const abi = getContractABI();

    this.contract = new ethers.Contract(
      CONTRACT_CONFIG.address,
      abi,
      this.signer
    );

    // Initialize FHE if enabled
    if (this.useFHE) {
      console.log('🔐 Initializing FHE support...');
      await FHEService.initialize(this.provider, CONTRACT_CONFIG.address);
    }

    console.log(`✅ Contract initialized (FHE: ${this.useFHE})`);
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
   * @returns Reading data with ID
   */
  async requestReading(spreadType: SpreadType): Promise<{
    readingId: number;
    randomness?: string;
    userSecret?: string;
    commitment?: string;
  }> {
    if (!this.contract) {
      await this.initialize();
    }

    if (this.useFHE) {
      return this.requestReadingFHE(spreadType);
    } else {
      return this.requestReadingBasic(spreadType);
    }
  }

  /**
   * Request reading with FHE (simplified - no commitment needed)
   */
  private async requestReadingFHE(spreadType: SpreadType): Promise<{
    readingId: number;
  }> {
    console.log('📝 Requesting FHE reading...');
    console.log('Spread type:', spreadType);

    // Send transaction (FHE contract generates encrypted cards automatically)
    const tx = await this.contract!.requestReading(spreadType);
    console.log('⏳ Transaction sent:', tx.hash);

    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed:', receipt.hash);

    // Get reading ID from event
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = this.contract!.interface.parseLog(log);
        return parsed?.name === 'ReadingCreated';
      } catch {
        return false;
      }
    });

    if (!event) {
      throw new Error('ReadingCreated event not found');
    }

    const parsedEvent = this.contract!.interface.parseLog(event);
    const readingId = Number(parsedEvent!.args[0]);

    console.log('🎴 FHE Reading created! ID:', readingId);

    return { readingId };
  }

  /**
   * Request reading with basic encryption (original method)
   */
  private async requestReadingBasic(spreadType: SpreadType): Promise<{
    readingId: number;
    randomness: string;
    userSecret: string;
    commitment: string;
  }> {
    const randomness = ethers.randomBytes(32);
    const userSecret = ethers.randomBytes(32);
    const commitment = ethers.keccak256(ethers.concat([randomness, userSecret]));

    console.log('📝 Requesting basic reading...');
    console.log('Spread type:', spreadType);

    const tx = await this.contract!.requestReading(spreadType, commitment);
    console.log('⏳ Transaction sent:', tx.hash);

    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed:', receipt.hash);

    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = this.contract!.interface.parseLog(log);
        return parsed?.name === 'ReadingCreated';
      } catch {
        return false;
      }
    });

    if (!event) {
      throw new Error('ReadingCreated event not found');
    }

    const parsedEvent = this.contract!.interface.parseLog(event);
    const readingId = Number(parsedEvent!.args[0]);

    console.log('🎴 Reading created! ID:', readingId);

    return {
      readingId,
      randomness: ethers.hexlify(randomness),
      userSecret: ethers.hexlify(userSecret),
      commitment
    };
  }

  /**
   * Reveal a tarot reading (Basic encryption only)
   */
  async revealReading(
    readingId: number,
    randomness: string,
    userSecret: string
  ): Promise<string> {
    if (!this.contract) {
      await this.initialize();
    }

    if (this.useFHE) {
      throw new Error('FHE mode does not use reveal - cards are auto-generated');
    }

    console.log('🔓 Revealing reading:', readingId);

    const tx = await this.contract!.revealReading(readingId, randomness, userSecret);
    console.log('⏳ Transaction sent:', tx.hash);

    await tx.wait();
    console.log('✅ Reading revealed!');

    const cipherText = await this.contract!.getCipherText(readingId);
    console.log('🔐 Cipher text:', cipherText);

    return cipherText;
  }

  /**
   * Decrypt cards from a reading
   */
  async decryptCards(
    readingId: number,
    randomness?: string
  ): Promise<number[]> {
    if (!this.contract) {
      await this.initialize();
    }

    if (this.useFHE) {
      return this.decryptCardsFHE(readingId);
    } else {
      return this.decryptCardsBasic(readingId, randomness!);
    }
  }

  /**
   * Decrypt cards using FHE reencryption
   */
  private async decryptCardsFHE(readingId: number): Promise<number[]> {
    console.log('🔑 Decrypting FHE cards for reading:', readingId);

    // Ensure FHE is initialized before reencryption
    if (!FHEService.isReady()) {
      await FHEService.initialize(this.provider!, CONTRACT_CONFIG.address);
    }

    // Get reading details to know card count
    const details = await this.getReadingDetails(readingId);
    const cardCount = details.cardCount || 3;

    const cards: number[] = [];
    const userAddress = await this.getCurrentUser();

    for (let i = 0; i < cardCount; i++) {
      // Get encrypted card from contract
      const encryptedCard = await this.contract!.getEncryptedCard(readingId, i);

      console.log(`🔐 Encrypted card ${i}:`, encryptedCard.toString());

      // Reencrypt for client-side decryption
      const decryptedValue = await FHEService.reencrypt(
        BigInt(encryptedCard),
        CONTRACT_CONFIG.address,
        userAddress,
        this.provider!
      );

      cards.push(decryptedValue);
      console.log(`🎴 Card ${i} decrypted:`, decryptedValue);
    }

    console.log('🎴 All FHE cards decrypted:', cards);
    return cards;
  }

  /**
   * Decrypt cards using basic XOR
   */
  private async decryptCardsBasic(
    readingId: number,
    randomness: string
  ): Promise<number[]> {
    console.log('🔑 Decrypting basic cards for reading:', readingId);

    const cardIndices = await this.contract!.decryptCards(readingId, randomness);
    const cards = cardIndices.map((idx: bigint) => Number(idx));

    console.log('🎴 Decrypted cards:', cards);
    return cards;
  }

  /**
   * Get user's reading history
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
   */
  async getReadingDetails(readingId: number): Promise<{
    user: string;
    spread: number;
    encryptedResult?: string;
    timestamp: number;
    revealed?: boolean;
    cardCount?: number;
  }> {
    if (!this.contract) {
      await this.initialize();
    }

    if (this.useFHE) {
      const [user, spread, timestamp, cardCount] = await this.contract!.getReading(readingId);
      return {
        user,
        spread: Number(spread),
        timestamp: Number(timestamp),
        cardCount: Number(cardCount)
      };
    } else {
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

  /**
   * Check if using FHE
   */
  isFHEEnabled(): boolean {
    return this.useFHE;
  }
}

// Export singleton instance
export const tarotContractFHE = new TarotContractServiceFHE();
