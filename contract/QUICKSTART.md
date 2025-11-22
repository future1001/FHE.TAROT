# Quick Start Guide - Encrypted Tarot Contract

## Overview

You've successfully created a privacy-preserving Tarot reading smart contract! Here's what's been built:

```
contract/
├── contracts/
│   └── EncryptedTarot.sol       # Main FHE-inspired smart contract
├── scripts/
│   ├── deploy.js                 # Deployment script
│   └── integration-example.js    # Frontend integration examples
├── test/
│   └── EncryptedTarot.test.js   # Comprehensive test suite (20 tests ✅)
├── hardhat.config.js             # Hardhat configuration
├── .env.example                  # Environment variables template
└── README.md                     # Full documentation
```

## Quick Commands

### 1. Compile Contract
```bash
cd contract
npm run compile
```
✅ **Status**: Successfully compiled!

### 2. Run Tests
```bash
npm test
```
✅ **Status**: All 20 tests passing!

### 3. Deploy Locally
```bash
# Terminal 1: Start local node
npm run node

# Terminal 2: Deploy
npm run deploy:local
```

### 4. Deploy to Testnet
```bash
# 1. Copy .env.example to .env
cp .env.example .env

# 2. Add your private key to .env
# PRIVATE_KEY=your_private_key_here

# 3. Deploy to Sepolia
npm run deploy:sepolia

# Or deploy to Zama testnet
npm run deploy:zama
```

## Contract Features

### 🔐 Privacy Features
- **Commitment Schemes**: Users commit to randomness before card draw
- **Encrypted Storage**: Card results stored in encrypted form (bytes32)
- **Owner-Only Access**: Only reading owner can view encrypted results
- **Privacy-Preserving Queries**: Non-owners see zero values

### 🎴 Tarot Spreads
1. **ONE_CARD** (0): Single card insight
2. **THREE_CARD** (1): Past/Present/Future
3. **LOVE** (2): Love reading (3 cards)
4. **WEALTH** (3): Wealth reading (3 cards)

### 📊 Key Functions

#### Request Reading
```solidity
function requestReading(SpreadType _spread, bytes32 _commitment)
    returns (uint256 readingId)
```

#### Reveal Reading
```solidity
function revealReading(
    uint256 _readingId,
    bytes32 _randomness,
    bytes32 _userSecret
)
```

#### Decrypt Cards
```solidity
function decryptCards(uint256 _readingId, bytes32 _decryptionKey)
    returns (uint8[] memory cardIndices)
```

## Frontend Integration

See [scripts/integration-example.js](scripts/integration-example.js) for:
- ✅ Complete integration code
- ✅ React hooks example
- ✅ Step-by-step usage flow

### Quick Integration Example

```javascript
import { ethers } from 'ethers';

// 1. Request reading
const randomness = ethers.randomBytes(32);
const userSecret = ethers.randomBytes(32);
const commitment = ethers.keccak256(
  ethers.concat([randomness, userSecret])
);

const tx = await contract.requestReading(SpreadType.THREE_CARD, commitment);
const receipt = await tx.wait();
const readingId = receipt.logs[0].args[0];

// 2. Reveal reading
await contract.revealReading(readingId, randomness, userSecret);

// 3. Get cipher text for display
const cipher = await contract.getCipherText(readingId);
console.log("Encrypted reading:", cipher); // 0x1234...

// 4. Decrypt cards
const cards = await contract.decryptCards(readingId, randomness);
console.log("Your cards:", cards); // [5, 12, 18]
```

## Project Structure Explained

### Smart Contract (`EncryptedTarot.sol`)
- **22 Major Arcana Cards** (0-21)
- **4 Spread Types** matching your frontend
- **Commitment-Reveal Pattern** for unpredictable draws
- **XOR-based Encryption** (simplified FHE concept)

### Test Suite (`EncryptedTarot.test.js`)
20 comprehensive tests covering:
- ✅ Deployment & initialization
- ✅ Reading creation with commitments
- ✅ Reveal validation
- ✅ Privacy features
- ✅ Card decryption
- ✅ All spread types
- ✅ Security edge cases

## Next Steps

### For Development
1. **Local Testing**
   ```bash
   npm run node       # Start local blockchain
   npm run deploy:local
   ```

2. **Connect Frontend**
   - Copy contract ABI from `artifacts/contracts/EncryptedTarot.sol/EncryptedTarot.json`
   - Use integration examples in `scripts/integration-example.js`
   - Update `CONTRACT_ADDRESS` after deployment

### For Production
1. **Testnet Deployment**
   ```bash
   # Configure .env with your keys
   npm run deploy:sepolia
   ```

2. **Verify Contract**
   - Automatic verification included in deploy script
   - Or manually: `npx hardhat verify --network sepolia CONTRACT_ADDRESS`

3. **Update Frontend**
   - Add contract address to frontend config
   - Import ABI
   - Implement the integration code

## Zama FHE Integration

### Current Implementation
This contract demonstrates **FHE concepts**:
- Commitment schemes
- Encrypted storage
- Privacy-preserving access control

### For Full Zama FHEVM
To use actual Zama FHEVM:

1. Install FHEVM packages:
   ```bash
   npm install fhevm-core-contracts
   ```

2. Import TFHE library:
   ```solidity
   import "fhevm/lib/TFHE.sol";
   ```

3. Use encrypted types:
   ```solidity
   euint8 encryptedCard = TFHE.asEuint8(cardIndex);
   ```

4. Deploy to Zama devnet:
   ```bash
   npm run deploy:zama
   ```

## Gas Costs (Estimated)

- **Request Reading**: ~80,000 gas
- **Reveal Reading**: ~60,000 gas
- **Decrypt Cards**: View function (free)
- **Get Cipher Text**: View function (free)

## Security Notes

✅ **Implemented**:
- Commitment-reveal prevents front-running
- Owner-only data access
- Double-reveal prevention
- Input validation

⚠️ **Remember**:
- This uses simplified FHE concepts
- For production, consider full Zama FHEVM
- Store decryption keys securely
- Test thoroughly on testnet first

## Support & Resources

- **Smart Contract**: [contracts/EncryptedTarot.sol](contracts/EncryptedTarot.sol)
- **Full README**: [README.md](README.md)
- **Integration Guide**: [scripts/integration-example.js](scripts/integration-example.js)
- **Tests**: [test/EncryptedTarot.test.js](test/EncryptedTarot.test.js)

## Matching Your Frontend

Your contract is designed to match your frontend exactly:

**Frontend Spread Types** → **Contract Spread Types**
- `ONE_CARD` → `SpreadType.ONE_CARD (0)`
- `THREE_CARD` → `SpreadType.THREE_CARD (1)`
- `LOVE` → `SpreadType.LOVE (2)`
- `WEALTH` → `SpreadType.WEALTH (3)`

**Frontend Flow** → **Contract Flow**
1. User clicks "Draw" → Call `requestReading()`
2. Show encryption animation → Call `revealReading()`
3. Display cipher → Call `getCipherText()`
4. Show cards → Call `decryptCards()`

---

**Built with ❤️ using Hardhat, Solidity 0.8.24, and Zama FHE concepts**

**All tests passing ✅ | Ready for deployment 🚀**
