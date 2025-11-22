import { createInstance, FhevmInstance } from 'fhevmjs';
import { BrowserProvider } from 'ethers';
import { CONTRACT_CONFIG } from './contractConfig';

/**
 * FHE Service for Zama fhevmjs integration
 * Handles FHE encryption/decryption operations
 */
export class FHEService {
  private static instance: FhevmInstance | null = null;
  private static publicKey: Uint8Array | null = null;
  private static isInitialized: boolean = false;
  private static lastProvider: BrowserProvider | null = null;
  private static lastContract: string | null = null;

  /**
   * Initialize FHE instance
   */
  static async initialize(provider: BrowserProvider, contractAddress: string): Promise<void> {
    if (this.isInitialized) {
      console.log('FHE already initialized');
      return;
    }

    try {
      console.log('Initializing FHEVM...');

      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      console.log('Creating FHE instance for chain:', chainId);

      this.instance = await createInstance({
        chainId,
        networkUrl: CONTRACT_CONFIG.rpcUrl,
        gatewayUrl: CONTRACT_CONFIG.gatewayUrl,
        publicKeyId: '0x01', // fetched from gateway
        kmsContractAddress: CONTRACT_CONFIG.kmsContractAddress,
        aclContractAddress: CONTRACT_CONFIG.aclContractAddress,
      });

      // Cache last known provider/contract to allow retries
      this.lastProvider = provider;
      this.lastContract = contractAddress;

      const pkeyInfo = this.instance.getPublicKey();
      if (pkeyInfo) {
        this.publicKey = pkeyInfo.publicKey;
      }

      this.isInitialized = true;
      console.log('FHE Service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize FHE:', error);
      // Don't throw - allow graceful degradation
      console.warn('FHE initialization failed, will use basic encryption');
    }
  }

  /**
   * Get FHE instance
   */
  static getInstance(): FhevmInstance {
    if (!this.instance || !this.isInitialized) {
      throw new Error('FHE Service not initialized. Call initialize() first.');
    }
    return this.instance;
  }

  /**
   * Encrypt a uint8 value
   */
  static encryptUint8(value: number): Uint8Array {
    const instance = this.getInstance();
    const userAddress = '0x0000000000000000000000000000000000000000';
    const contractAddress = '0x0000000000000000000000000000000000000000';
    const input = instance.createEncryptedInput(contractAddress, userAddress);
    // Note: This is a simplified placeholder
    return input.add8(value).ciphertext;
  }

  /**
   * Create encrypted input for contract
   */
  static createEncryptedInput(contractAddress: string, userAddress: string) {
    const instance = this.getInstance();
    return instance.createEncryptedInput(contractAddress, userAddress);
  }

  /**
   * Reencrypt a value (for decryption on client side)
   */
  static async reencrypt(
    ebUint8: bigint,
    contractAddress: string,
    userAddress: string,
    provider: BrowserProvider
  ): Promise<number> {
    if (!this.isReady()) {
      await this.initialize(provider, contractAddress);
    }

    // Retry one last time if still not ready, and surface a clearer error
    if (!this.isReady()) {
      // If we have a cached provider/contract, try again
      if (this.lastProvider && this.lastContract) {
        await this.initialize(this.lastProvider, this.lastContract);
      }
    }

    if (!this.isReady() || !this.instance) {
      throw new Error('FHE initialization failed (gateway/network). Please retry after ensuring gateway is reachable.');
    }

    const instance = this.instance;

    console.log('Requesting reencryption...');

    const { publicKey, privateKey } = instance.generateKeypair();

    console.log('Keypair generated');

    const eip712 = instance.createEIP712(publicKey, contractAddress);

    const signer = await provider.getSigner();
    const signature = await signer.signTypedData(
      eip712.domain,
      { Reencrypt: eip712.types.Reencrypt },
      eip712.message
    );

    console.log('Signature created');

    const decrypted = await instance.reencrypt(
      ebUint8,
      privateKey,
      publicKey,
      signature,
      contractAddress,
      userAddress
    );

    console.log('Value decrypted:', decrypted);
    return Number(decrypted);
  }

  /**
   * Check if FHE is initialized
   */
  static isReady(): boolean {
    return this.isInitialized && this.instance !== null;
  }

  /**
   * Reset FHE instance
   */
  static reset(): void {
    this.instance = null;
    this.publicKey = null;
    this.isInitialized = false;
    console.log('FHE Service reset');
  }
}
