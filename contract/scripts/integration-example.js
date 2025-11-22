// Example: How to integrate EncryptedTarot contract with your frontend

import { ethers } from 'ethers';
import EncryptedTarotABI from './artifacts/contracts/EncryptedTarot.sol/EncryptedTarot.json';

// Contract address after deployment
const CONTRACT_ADDRESS = "YOUR_DEPLOYED_CONTRACT_ADDRESS";

// Spread types enum (must match contract)
const SpreadType = {
  ONE_CARD: 0,
  THREE_CARD: 1,
  LOVE: 2,
  WEALTH: 3
};

/**
 * Initialize contract instance
 */
export async function getContract() {
  if (!window.ethereum) {
    throw new Error("MetaMask not detected");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  return new ethers.Contract(
    CONTRACT_ADDRESS,
    EncryptedTarotABI.abi,
    signer
  );
}

/**
 * Request a new tarot reading
 * @param {number} spreadType - Type of spread (0-3)
 * @returns {Promise<{readingId: number, randomness: Uint8Array, userSecret: Uint8Array}>}
 */
export async function requestTarotReading(spreadType) {
  const contract = await getContract();

  // Generate randomness and user secret
  const randomness = ethers.randomBytes(32);
  const userSecret = ethers.randomBytes(32);

  // Create commitment
  const commitment = ethers.keccak256(
    ethers.concat([randomness, userSecret])
  );

  console.log("Requesting reading with commitment:", commitment);

  // Request reading on-chain
  const tx = await contract.requestReading(spreadType, commitment);
  const receipt = await tx.wait();

  // Get reading ID from event
  const event = receipt.logs.find(
    log => log.fragment && log.fragment.name === "ReadingCreated"
  );

  const readingId = event.args[0];

  console.log("Reading requested! ID:", readingId.toString());

  // IMPORTANT: Store randomness and userSecret securely
  // You'll need them to reveal and decrypt the reading
  return {
    readingId: Number(readingId),
    randomness: ethers.hexlify(randomness),
    userSecret: ethers.hexlify(userSecret)
  };
}

/**
 * Reveal a tarot reading
 * @param {number} readingId - The reading ID
 * @param {string} randomness - Hex string of randomness
 * @param {string} userSecret - Hex string of user secret
 * @returns {Promise<string>} - Cipher text
 */
export async function revealTarotReading(readingId, randomness, userSecret) {
  const contract = await getContract();

  console.log("Revealing reading:", readingId);

  // Reveal reading
  const tx = await contract.revealReading(
    readingId,
    randomness,
    userSecret
  );
  await tx.wait();

  console.log("Reading revealed!");

  // Get cipher text for display
  const cipherText = await contract.getCipherText(readingId);

  return cipherText;
}

/**
 * Decrypt cards from a reading
 * @param {number} readingId - The reading ID
 * @param {string} randomness - Hex string of randomness (used as decryption key)
 * @returns {Promise<number[]>} - Array of card indices (0-21)
 */
export async function decryptCards(readingId, randomness) {
  const contract = await getContract();

  console.log("Decrypting cards for reading:", readingId);

  // Decrypt cards
  const cardIndices = await contract.decryptCards(readingId, randomness);

  // Convert BigInt array to number array
  const cards = cardIndices.map(idx => Number(idx));

  console.log("Decrypted cards:", cards);

  return cards;
}

/**
 * Get user's reading history
 * @param {string} userAddress - User's wallet address
 * @returns {Promise<number[]>} - Array of reading IDs
 */
export async function getUserReadings(userAddress) {
  const contract = await getContract();

  const readingIds = await contract.getUserReadings(userAddress);

  return readingIds.map(id => Number(id));
}

/**
 * Get reading details
 * @param {number} readingId - The reading ID
 * @returns {Promise<object>} - Reading details
 */
export async function getReadingDetails(readingId) {
  const contract = await getContract();

  const [user, spread, encryptedResult, timestamp, revealed] =
    await contract.getReading(readingId);

  return {
    user,
    spread: Number(spread),
    encryptedResult,
    timestamp: Number(timestamp),
    revealed
  };
}

// ============================================
// Complete Usage Example
// ============================================

/**
 * Complete flow: Request -> Reveal -> Decrypt
 */
export async function completeTarotReadingFlow() {
  try {
    console.log("=== Starting Tarot Reading Flow ===\n");

    // Step 1: Request reading
    console.log("Step 1: Requesting reading...");
    const { readingId, randomness, userSecret } = await requestTarotReading(
      SpreadType.THREE_CARD
    );

    // Store these securely! In a real app, use localStorage or state management
    console.log("\nIMPORTANT: Store these values:");
    console.log("Reading ID:", readingId);
    console.log("Randomness:", randomness);
    console.log("User Secret:", userSecret);

    // Step 2: Reveal reading (can be done immediately or later)
    console.log("\nStep 2: Revealing reading...");
    const cipherText = await revealTarotReading(readingId, randomness, userSecret);
    console.log("Cipher Text:", cipherText);

    // Step 3: Decrypt cards
    console.log("\nStep 3: Decrypting cards...");
    const cards = await decryptCards(readingId, randomness);
    console.log("Your cards:", cards);

    // Step 4: Get reading details
    console.log("\nStep 4: Getting reading details...");
    const details = await getReadingDetails(readingId);
    console.log("Reading details:", details);

    console.log("\n=== Reading Flow Complete ===");

    return {
      readingId,
      cipherText,
      cards,
      details
    };

  } catch (error) {
    console.error("Error in tarot reading flow:", error);
    throw error;
  }
}

// ============================================
// React Hook Example
// ============================================

/**
 * Example React hook for tarot readings
 */
export function useTarotReading() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentReading, setCurrentReading] = useState(null);

  const createReading = async (spreadType) => {
    setLoading(true);
    setError(null);

    try {
      const result = await requestTarotReading(spreadType);
      setCurrentReading(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const revealReading = async (readingId, randomness, userSecret) => {
    setLoading(true);
    setError(null);

    try {
      const cipherText = await revealTarotReading(readingId, randomness, userSecret);
      return cipherText;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCards = async (readingId, randomness) => {
    setLoading(true);
    setError(null);

    try {
      const cards = await decryptCards(readingId, randomness);
      return cards;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    currentReading,
    createReading,
    revealReading,
    getCards
  };
}
