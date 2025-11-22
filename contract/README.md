# Encrypted Tarot - Smart Contract

Privacy-preserving Tarot reading smart contract using FHE (Fully Homomorphic Encryption) concepts with Zama.

## Overview

This smart contract enables encrypted on-chain tarot card readings where:
- Card draws are cryptographically committed before revelation
- Reading results are encrypted and only viewable by the owner
- Privacy is preserved through commitment schemes and encryption
- Supports multiple spread types: Single Card, Three Card, Love, and Wealth readings

## Features

### Core Functionality
- **Encrypted Card Selection**: Uses commitment schemes to ensure unpredictable card draws
- **Privacy Preservation**: Only the reading owner can view their encrypted results
- **Multiple Spread Types**: Supports 4 different tarot spreads
- **Reading History**: Track all readings per user with privacy protection
- **On-chain Verification**: All readings are verifiable on the blockchain

### FHE Concepts Applied
- **Commitment Schemes**: Users commit to randomness before revealing
- **Encrypted Storage**: Card results stored in encrypted form
- **Privacy-Preserving Queries**: Non-owners cannot see encrypted results
- **XOR-based Decryption**: Simplified FHE decryption for demonstration

## Architecture

```
EncryptedTarot.sol
├── Reading Struct
│   ├── user: address
│   ├── spread: SpreadType (enum)
│   ├── encryptedResult: bytes32
│   ├── commitment: bytes32
│   ├── timestamp: uint256
│   └── revealed: bool
│
├── Main Functions
│   ├── requestReading() - Create new reading with commitment
│   ├── revealReading() - Reveal and encrypt card selection
│   ├── decryptCards() - Decrypt cards (owner only)
│   ├── getCipherText() - Get hex cipher representation
│   └── getUserReadings() - Get user's reading history
│
└── Privacy Features
    ├── Commitment verification
    ├── Owner-only access to encrypted data
    └── Zero-knowledge reading results
```

## Setup

### Prerequisites
- Node.js v16+
- npm or yarn
- MetaMask or similar Web3 wallet

### Installation

```bash
cd contract
npm install
```

### Configuration

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Edit `.env` with your configuration:
```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://rpc.sepolia.org
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## Usage

### Compile Contracts

```bash
npm run compile
```

### Run Tests

```bash
npm test
```

### Deploy

Deploy to local Hardhat network:
```bash
npm run deploy:local
```

Deploy to Sepolia testnet:
```bash
npm run deploy:sepolia
```

Deploy to Zama fhEVM testnet:
```bash
npm run deploy:zama
```

### Start Local Node

```bash
npm run node
```

## Smart Contract Interface

### Request a Reading

```solidity
function requestReading(
    SpreadType _spread,
    bytes32 _commitment
) external returns (uint256 readingId)
```

**Parameters:**
- `_spread`: Type of tarot spread (0-3)
  - 0: ONE_CARD
  - 1: THREE_CARD
  - 2: LOVE
  - 3: WEALTH
- `_commitment`: keccak256(randomness || userSecret)

**Returns:** Reading ID

### Reveal a Reading

```solidity
function revealReading(
    uint256 _readingId,
    bytes32 _randomness,
    bytes32 _userSecret
) external
```

**Parameters:**
- `_readingId`: The reading to reveal
- `_randomness`: Original randomness from commitment
- `_userSecret`: User's secret from commitment

### Decrypt Cards

```solidity
function decryptCards(
    uint256 _readingId,
    bytes32 _decryptionKey
) external view returns (uint8[] memory cardIndices)
```

**Parameters:**
- `_readingId`: The reading ID
- `_decryptionKey`: Decryption key (derived from randomness)

**Returns:** Array of card indices (0-21 for Major Arcana)

### Get Cipher Text

```solidity
function getCipherText(uint256 _readingId)
    external view returns (string memory cipherText)
```

**Parameters:**
- `_readingId`: The reading ID

**Returns:** Hexadecimal cipher string (e.g., "0x1234...")

## Integration with Frontend

### Example Flow

1. **User requests reading:**
```javascript
// Generate randomness and commitment
const randomness = ethers.randomBytes(32);
const userSecret = ethers.randomBytes(32);
const commitment = ethers.keccak256(
  ethers.concat([randomness, userSecret])
);

// Request reading
const tx = await contract.requestReading(spreadType, commitment);
const receipt = await tx.wait();
```

2. **User reveals reading:**
```javascript
// Reveal reading
const tx = await contract.revealReading(readingId, randomness, userSecret);
await tx.wait();
```

3. **Get cipher text for display:**
```javascript
// Get cipher text to display to user
const cipherText = await contract.getCipherText(readingId);
console.log("Encrypted reading:", cipherText);
```

4. **Decrypt cards:**
```javascript
// Decrypt to get actual card indices
const cardIndices = await contract.decryptCards(readingId, randomness);
console.log("Cards drawn:", cardIndices);
```

## Testing

The contract includes comprehensive tests covering:
- ✅ Deployment and initialization
- ✅ Reading creation and commitment
- ✅ Reading revelation with validation
- ✅ Privacy features (owner-only access)
- ✅ Card decryption
- ✅ All spread types
- ✅ Edge cases and security

Run tests with coverage:
```bash
npm run test:coverage
```

## Security Considerations

### Implemented
- ✅ Commitment-reveal scheme prevents front-running
- ✅ Owner-only access to encrypted data
- ✅ Validation of commitment before reveal
- ✅ Double-reveal prevention
- ✅ Non-zero commitment requirement

### Important Notes
- This contract uses **simplified FHE concepts** for demonstration
- For production use, consider integrating actual Zama FHEVM libraries
- The randomness combines user input, block data, and commitment
- Store your decryption keys securely (they enable reading decryption)

## Zama FHE Integration

This contract demonstrates FHE concepts. For full Zama FHEVM integration:

1. Use actual FHEVM data types (euint8, euint32, etc.)
2. Import Zama's FHE libraries
3. Deploy to Zama's fhEVM testnet
4. Use FHEVM's native encryption/decryption functions

### Example with Zama FHEVM:

```solidity
// Full FHEVM version would use:
import "fhevm/lib/TFHE.sol";

euint8 encryptedCard = TFHE.asEuint8(cardIndex);
```

## Deployment Addresses

Deployment addresses are saved in `./deployments/` after deployment.

Example:
```json
{
  "network": "sepolia",
  "contractAddress": "0x...",
  "deployer": "0x...",
  "deploymentTime": "2024-...",
  "blockNumber": 12345
}
```

## Gas Optimization

The contract is optimized for gas efficiency:
- Uses `bytes32` for efficient storage
- Minimal storage slots per reading
- Efficient encryption/decryption algorithms
- Optimized loops and calculations

## Contributing

Contributions are welcome! Please ensure:
- All tests pass
- Code follows Solidity best practices
- Gas optimizations are considered
- Security is prioritized

## License

MIT License - see LICENSE file for details

## Resources

- [Zama fhEVM Documentation](https://docs.zama.ai/fhevm)
- [Hardhat Documentation](https://hardhat.org/docs)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Ethers.js Documentation](https://docs.ethers.org/)

## Support

For issues or questions:
1. Check existing issues on GitHub
2. Review the test suite for examples
3. Consult Zama's documentation for FHE specifics

---

Built with ❤️ using Hardhat, Solidity, and Zama FHE concepts
