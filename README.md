# FHE.TAROT — Private, On‑Chain Tarot Readings

## Overview
FHE.TAROT combines **on-chain privacy** with **AI-generated readings**. Users connect a wallet, request a spread, and only encrypted results are written to the blockchain; decryption and the full AI text stay local, so only the user can see their destiny. A basic encrypted contract and an fhEVM (FHE) contract are both supported via a simple toggle.

## Highlights
- **End-to-end privacy:** Commitment–reveal plus XOR/FHE decryption. Only ciphertext is on-chain; card faces never leak.
- **Dual contract modes:** `EncryptedTarot.sol` (basic) and `EncryptedTarotFHE.sol` (Zama fhEVM). Switch with the `useFHE` flag.
- **Four spreads:** One Card Insight, Past/Present/Future, Love Arcana, Wealth Arcana.
- **Local AI readings:** DeepSeek (or Gemini) returns poetic interpretations; API keys live in your local `.env.local`.
- **Bilingual UI:** Instant EN/中文 switch; stage-by-stage flow (Gate of Identity → Gate of Inscription → Hall of Paths → Draw Room → Revelation Chamber).
- **Wallet UX:** Auto check/switch to Sepolia, short address display, disconnect/switch listeners.

## Repo Layout
- `frontend/`: React + Vite app (UI, wallet + contract interactions, DeepSeek integration).
- `contract/`: Hardhat project with basic & FHE contracts, deploy scripts, and tests.

## Quickstart — Frontend
1) Install dependencies  
   ```bash
   cd frontend
   npm install
   ```
2) Set API keys in `frontend/.env.local` (`VITE_DEEPSEEK_API_KEY` or `VITE_GEMINI_API_KEY`). Never commit real keys.
3) Choose contract mode in `frontend/services/contractConfig.ts`: set `useFHE` (`false` = basic, `true` = FHE) and update addresses if you redeploy.
4) Run the dev server  
   ```bash
   npm run dev
   ```
   MetaMask is required; the app will prompt to switch to Sepolia.

## Quickstart — Contracts (Hardhat)
1) Install dependencies  
   ```bash
   cd contract
   npm install
   ```
2) Configure `.env` (see `contract/README.md`): `PRIVATE_KEY`, `SEPOLIA_RPC_URL`, `ETHERSCAN_API_KEY`, etc.
3) Build and test  
   ```bash
   npm run compile
   npm test
   ```
4) Deploy  
   ```bash
   npm run deploy:sepolia        # basic contract
   npm run deploy:fhe:sepolia    # FHE version (fhEVM infra required)
   ```
   Deployment artifacts land in `contract/deployments/`; update the frontend config afterward.

## Typical User Flow
1. Connect wallet and confirm Sepolia.  
2. Gate of Inscription: create an encrypted reading request on-chain.  
3. Draw Room: submit a reveal tx to produce on-chain ciphertext.  
4. Revelation: decrypt locally, map card indices to faces, and generate an AI reading; results stay in local storage.  

## Security Notes
- Never commit real API keys or private keys (`.env*` should stay local).
- FHE mode needs the fhEVM gateway (`gatewayUrl` is configurable in the frontend).
- Reading secrets (randomness/userSecret) live only in local storage; clearing it means past readings cannot be re-decrypted.

For deeper commands and contract details, see `contract/README.md`; for local app instructions, see `frontend/README.md`. Safe travels—may the stars guide you.
