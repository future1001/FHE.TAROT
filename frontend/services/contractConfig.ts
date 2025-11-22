// Contract configuration
export const CONTRACT_CONFIG = {
  // Set useFHE to true to use FHE contract, false for basic encryption
  useFHE: false, // Toggle this to switch between contracts

  // Basic encryption contract (current deployment)
  basicAddress: "0x7Ea02E83eA304Bdd220a9CBf3Aef46Eb4a5812Df",

  // FHE contract (deploy EncryptedTarotFHE.sol and update this)
  fheAddress: "0x441d465D902604aE4154FFda7901271FD2221F93", // Deployed on Sepolia

  // Zama fhEVM infra (Sepolia)
  kmsContractAddress: "0x9D6891A6240D6130c54ae243d8005063D05fE14b",
  aclContractAddress: "0xFee8407e2f5e3Ee68ad77cAE98c434e637f516e5",

  // Get active contract address based on mode
  get address() {
    return this.useFHE ? this.fheAddress : this.basicAddress;
  },

  chainId: 11155111, // Sepolia
  chainName: "Sepolia",
  rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
  blockExplorer: "https://sepolia.etherscan.io",
  // Note: using http to avoid TLS handshake issues observed on some environments
  gatewayUrl: "http://gateway.sepolia.zama.xyz"
};

// Contract ABI (extracted from compiled contract)
export const CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "readingId", "type": "uint256" },
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "indexed": false, "internalType": "enum EncryptedTarot.SpreadType", "name": "spread", "type": "uint8" },
      { "indexed": false, "internalType": "bytes32", "name": "commitment", "type": "bytes32" }
    ],
    "name": "ReadingCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "readingId", "type": "uint256" },
      { "indexed": false, "internalType": "bytes32", "name": "encryptedResult", "type": "bytes32" }
    ],
    "name": "ReadingRevealed",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "TOTAL_CARDS",
    "outputs": [{ "internalType": "uint8", "name": "", "type": "uint8" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_readingId", "type": "uint256" },
      { "internalType": "bytes32", "name": "_decryptionKey", "type": "bytes32" }
    ],
    "name": "decryptCards",
    "outputs": [{ "internalType": "uint8[]", "name": "cardIndices", "type": "uint8[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_readingId", "type": "uint256" }],
    "name": "getCipherText",
    "outputs": [{ "internalType": "string", "name": "cipherText", "type": "string" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_readingId", "type": "uint256" }],
    "name": "getReading",
    "outputs": [
      { "internalType": "address", "name": "user", "type": "address" },
      { "internalType": "enum EncryptedTarot.SpreadType", "name": "spread", "type": "uint8" },
      { "internalType": "bytes32", "name": "encryptedResult", "type": "bytes32" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
      { "internalType": "bool", "name": "revealed", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "_user", "type": "address" }],
    "name": "getUserReadings",
    "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "readingCounter",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "enum EncryptedTarot.SpreadType", "name": "_spread", "type": "uint8" },
      { "internalType": "bytes32", "name": "_commitment", "type": "bytes32" }
    ],
    "name": "requestReading",
    "outputs": [{ "internalType": "uint256", "name": "readingId", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_readingId", "type": "uint256" },
      { "internalType": "bytes32", "name": "_randomness", "type": "bytes32" },
      { "internalType": "bytes32", "name": "_userSecret", "type": "bytes32" }
    ],
    "name": "revealReading",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

// Spread types enum (must match contract)
export enum SpreadType {
  ONE_CARD = 0,
  THREE_CARD = 1,
  LOVE = 2,
  WEALTH = 3
}

// Map frontend spread names to contract enum
export function getSpreadTypeValue(spread: string): SpreadType {
  switch(spread) {
    case 'One Card Insight':
      return SpreadType.ONE_CARD;
    case 'Past / Present / Future':
      return SpreadType.THREE_CARD;
    case 'Love Arcana':
      return SpreadType.LOVE;
    case 'Wealth Arcana':
      return SpreadType.WEALTH;
    default:
      return SpreadType.ONE_CARD;
  }
}

// FHE Contract ABI (for EncryptedTarotFHE.sol)
export const FHE_CONTRACT_ABI = [
  {
    "inputs": [
      { "internalType": "enum EncryptedTarotFHE.SpreadType", "name": "_spread", "type": "uint8" }
    ],
    "name": "requestReading",
    "outputs": [{ "internalType": "uint256", "name": "readingId", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_readingId", "type": "uint256" },
      { "internalType": "uint8", "name": "_cardIndex", "type": "uint8" }
    ],
    "name": "getEncryptedCard",
    "outputs": [{ "internalType": "euint8", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_readingId", "type": "uint256" }
    ],
    "name": "requestDecryption",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "_user", "type": "address" }
    ],
    "name": "getUserReadings",
    "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_readingId", "type": "uint256" }
    ],
    "name": "getReading",
    "outputs": [
      { "internalType": "address", "name": "user", "type": "address" },
      { "internalType": "enum EncryptedTarotFHE.SpreadType", "name": "spread", "type": "uint8" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
      { "internalType": "uint8", "name": "cardCount", "type": "uint8" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_readingId", "type": "uint256" }
    ],
    "name": "getEncryptedSum",
    "outputs": [{ "internalType": "euint8", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "readingId", "type": "uint256" },
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "indexed": false, "internalType": "enum EncryptedTarotFHE.SpreadType", "name": "spread", "type": "uint8" }
    ],
    "name": "ReadingCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "readingId", "type": "uint256" },
      { "indexed": false, "internalType": "uint8", "name": "cardCount", "type": "uint8" }
    ],
    "name": "ReadingReady",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "TOTAL_CARDS",
    "outputs": [{ "internalType": "uint8", "name": "", "type": "uint8" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "readingCounter",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];

// Get the appropriate ABI based on mode
export function getContractABI() {
  return CONTRACT_CONFIG.useFHE ? FHE_CONTRACT_ABI : CONTRACT_ABI;
}
