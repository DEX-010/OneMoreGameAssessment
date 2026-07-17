# ERC-20 Integration Guide

## Table of Contents
1. [Core Application Functionalities](#core-functionalities)
2. [ERC-20 Implementation](#erc20-implementation)
3. [Contract Interaction Architecture](#contract-interaction)
4. [External Contract Requirements](#external-contract-requirements)
5. [Configuration & Deployment](#configuration--deployment)
6. [API Reference](#api-reference)
7. [Frontend Usage Examples](#frontend-usage-examples)
8. [Possible Shortcomings](#possible-shortcomings)

---

## Core Functionalities

This application is a **full-stack blockchain explorer and wallet interface** with the following core features:

### 1. **Backend (Express.js + Custom Blockchain)**
- **Blockchain Management**: Custom blockchain implementation with proof-of-work mining
- **Transaction Handling**: Create, validate, and persist transactions
- **Mining**: Solve PoW puzzles with configurable difficulty
- **Wallet System**: Generate and manage user addresses with balance tracking
- **State Persistence**: Save/restore blockchain state to JSON file
- **API Endpoints**: RESTful API for all blockchain operations
- **Rate Limiting & Security**: Request rate limiting, CORS, error handling

### 2. **Frontend (React)**
- **Blockchain Viewer**: Display blocks, transactions, and chain structure
- **Wallet Panel**: Show wallet balances and address management
- **Transaction Form**: Create new transactions
- **Stats Dashboard**: Display mining difficulty, rewards, total supply
- **Real-time Updates**: Polling-based updates of blockchain state
- **Error Boundaries**: User-friendly error handling

### 3. **External Smart Contract Integration (NEW)**
- **ERC-20 Token Support**: Connect to deployed ERC-20 contracts (OpenZeppelin-based)
- **Dual Integration Modes**:
  - **Server-side**: Backend holds wallet private key for automated transfers
  - **Client-side**: User wallets (MetaMask) sign transactions directly
- **Token Operations**: Transfer, balance queries, metadata (name, symbol, decimals)

---

## ERC-20 Implementation

### What is ERC-20?

**ERC-20** is the Ethereum token standard (OpenZeppelin-compliant). It defines:
- **Required Functions**:
  - `balanceOf(address)`: Get token balance
  - `transfer(address to, uint256 amount)`: Send tokens
  - `approve(address spender, uint256 amount)`: Allow spending
  - `transferFrom(address from, address to, uint256 amount)`: Transfer on behalf

- **Metadata Functions**:
  - `name()`: Token name (e.g., "AssessmentToken")
  - `symbol()`: Token symbol (e.g., "ATK")
  - `decimals()`: Decimal places (usually 18)
  - `totalSupply()`: Total tokens minted

- **Events**:
  - `Transfer(from, to, amount)`: Emitted on transfers
  - `Approval(owner, spender, amount)`: Emitted on approvals

### How it's Implemented in This App

#### Backend Service (`services/erc20.service.js`)
The service provides:
- **Initialization**: Connect to RPC + contract address
- **Read Operations**: Token info, balances (no signing needed)
- **Write Operations**: Transfer tokens (requires server private key)

```javascript
// Initialize
erc20Service.init({ rpc, contractAddress, privateKey });

// Get token info
const { name, symbol, decimals, totalSupply } = await erc20Service.getTokenInfo();

// Query balance
const balance = await erc20Service.balanceOf('0xUserAddress');

// Transfer (server-signed)
const txHash = await erc20Service.transfer('0xRecipient', '10.5');
```

#### Backend Controller & Routes (`controllers/erc20.controller.js`, `routes/erc20.routes.js`)
HTTP endpoints:
- `GET /api/erc20/info` → Token metadata
- `GET /api/erc20/balance/:address` → Balance query
- `POST /api/erc20/transfer` → Send tokens (requires server private key)

#### Frontend Helpers (`src/utils/erc20.js`)
User-facing utilities:
- `getTokenInfo()` → Fetch token metadata
- `getBalance(address)` → Check balance
- `connectWallet()` → MetaMask connection
- `getCurrentAccount()` → Get connected account
- `requestServerTransfer(to, amount)` → Server-side transfer
- `onAccountsChanged()` → Listen to wallet changes
- `switchNetwork(chainId)` → Change network

---

## Contract Interaction

### Architecture Layers

```
┌─────────────────────────────────────────┐
│  React Frontend (src/utils/erc20.js)   │
│  - User wallet connection               │
│  - UI for transfers/balances            │
│  - Event listeners                      │
└──────────────┬──────────────────────────┘
               │ HTTP API
┌──────────────▼──────────────────────────┐
│  Express API (routes/erc20.routes.js)  │
│  - GET /api/erc20/info                 │
│  - GET /api/erc20/balance/:address     │
│  - POST /api/erc20/transfer            │
└──────────────┬──────────────────────────┘
               │ ethers.js / JSON-RPC
┌──────────────▼──────────────────────────┐
│ ERC-20 Service (services/erc20.service.js)
│ - ethers Contract abstraction           │
│ - ABI parsing                           │
│ - Signer management                     │
└──────────────┬──────────────────────────┘
               │ JSON-RPC
┌──────────────▼──────────────────────────┐
│ RPC Node (Anvil, Hardhat, Infura, etc) │
│ - Reads contract state                  │
│ - Broadcasts transactions               │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  ERC-20 Smart Contract (on-chain)      │
│  - Token state (balances, allowances)   │
│  - Transfer logic & events              │
│  - OpenZeppelin implementation          │
└─────────────────────────────────────────┘
```

### Two Integration Modes

#### Mode 1: **Server-Side Signing** (Automated Transfers)
```
User → Frontend → /api/erc20/transfer (POST)
       ↓
Server (PRIVATE_KEY) → Sign & Broadcast → RPC → Contract
```
**Use Case**: Automated minting, rewards distribution
**Security**: Server stores private key (risk if compromised)
**Cost**: Server pays gas

#### Mode 2: **Client-Side Signing** (User Wallet)
```
User (MetaMask) → Sign Transaction → /api/erc20/* (GET)
       ↓
User's Wallet → Broadcast → RPC → Contract
```
**Use Case**: User-initiated transfers, approvals
**Security**: Wallet holds private key (secure)
**Cost**: User pays gas

---

## External Contract Requirements

Your ERC-20 contract **must meet these requirements** to work with this app:

### 1. **ABI Compliance**
The contract must implement the ERC-20 interface:
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract AssessmentToken is ERC20 {
    constructor() ERC20("AssessmentToken", "ATK") {
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }
}
```

### 2. **Contract Address**
- Must be deployed on the target network (Anvil, Hardhat, testnet, etc.)
- Address must be set in `.env`:
  ```
  CONTRACT_ADDRESS=0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519
  ```

### 3. **RPC Endpoint**
- The app needs access to an Ethereum RPC node (local or remote)
- Configure in `.env`:
  ```
  ANVIL_RPC_URL=http://127.0.0.1:8545
  # OR
  HARDHAT_RPC_URL=http://127.0.0.1:8545
  ```

### 4. **Network Configuration**
- **For Local Development**: Use Anvil or Hardhat
  ```bash
  # Terminal 1: Start Anvil
  anvil
  
  # Terminal 2: Deploy contract
  forge create --rpc-url http://127.0.0.1:8545 src/AssessmentToken.sol:AssessmentToken
  ```

- **For Testnet**: Use Sepolia, Mumbai, etc.
  ```
  RPC_URL=https://sepolia.infura.io/v3/YOUR_API_KEY
  CONTRACT_ADDRESS=0x...
  PRIVATE_KEY=0x... (for server-side signing)
  ```

---

## Configuration & Deployment

### Environment Variables

```bash
# Required
CONTRACT_ADDRESS=0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519
ANVIL_RPC_URL=http://127.0.0.1:8545

# Optional (for server-side transfers)
PRIVATE_KEY=0x1234...

# Backend port
PORT=5000
```

### Installation

```bash
# Install dependencies (already includes ethers v5)
npm install

# Copy environment file
cp .env.example .env

# Update .env with your contract address and RPC URL
```

### Running the App

**Terminal 1: Start RPC Node**
```bash
# With Anvil (Foundry)
anvil

# OR Hardhat
npx hardhat node
```

**Terminal 2: Deploy Contract (if not already deployed)**
```bash
# Foundry
forge create --rpc-url http://127.0.0.1:8545 src/AssessmentToken.sol:AssessmentToken

# Hardhat
npx hardhat run scripts/deploy.js --network localhost
```

**Terminal 3: Start Backend**
```bash
npm run dev
```

**Terminal 4: Start Frontend (optional separate build)**
```bash
npm start
```

---

## API Reference

### GET /api/erc20/info
Get token metadata (no authentication required)

**Response**:
```json
{
  "success": true,
  "data": {
    "name": "AssessmentToken",
    "symbol": "ATK",
    "decimals": 18,
    "totalSupply": "1000000000000000000000000"
  }
}
```

### GET /api/erc20/balance/:address
Get token balance for an address

**Example**: `/api/erc20/balance/0x1234567890...`

**Response**:
```json
{
  "success": true,
  "data": {
    "address": "0x1234...",
    "balance": "5000000000000000000"
  }
}
```

**Note**: Balance is in wei (raw units). Divide by 10^decimals for human-readable amount.

### POST /api/erc20/transfer
Transfer tokens from server wallet to recipient (requires server PRIVATE_KEY)

**Request**:
```json
{
  "to": "0xRecipientAddress",
  "amount": "10.5"
}
```

**Response**:
```json
{
  "success": true,
  "txHash": "0xabcdef123..."
}
```

**Error** (if PRIVATE_KEY not configured):
```json
{
  "success": false,
  "message": "Server-side PRIVATE_KEY not configured for signing transactions"
}
```

---

## Frontend Usage Examples

### Example 1: Display Token Balance

```jsx
import { useState, useEffect } from 'react';
import { getBalance, connectWallet, getCurrentAccount } from '../utils/erc20';

export function TokenBalance() {
  const [balance, setBalance] = useState(null);
  const [account, setAccount] = useState(null);

  useEffect(() => {
    const loadBalance = async () => {
      const acc = await getCurrentAccount();
      if (acc) {
        setAccount(acc);
        const bal = await getBalance(acc);
        setBalance(bal);
      }
    };
    loadBalance();
  }, []);

  return (
    <div>
      {account && <p>Account: {account}</p>}
      {balance && <p>Balance: {balance} wei</p>}
      <button onClick={connectWallet}>Connect Wallet</button>
    </div>
  );
}
```

### Example 2: Transfer Tokens via Server

```jsx
import { requestServerTransfer, getBalance } from '../utils/erc20';
import { useState } from 'react';

export function TransferForm() {
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const txHash = await requestServerTransfer(to, amount);
      alert(`Transfer sent! TX: ${txHash}`);
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleTransfer}>
      <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Recipient" />
      <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
      <button disabled={loading}>{loading ? 'Sending...' : 'Transfer'}</button>
    </form>
  );
}
```

### Example 3: Client-Side Signing (Advanced)

For user-signed transactions, you'd need ethers.js in the frontend:

```jsx
import { ethers } from 'ethers';
import { getTokenInfo } from '../utils/erc20';

export async function userSignedTransfer(recipientAddress, amountHuman) {
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  const signer = provider.getSigner();
  
  const tokenInfo = await getTokenInfo();
  const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS;
  const abi = [...]; // ERC20 ABI
  
  const contract = new ethers.Contract(contractAddress, abi, signer);
  const decimals = tokenInfo.decimals;
  const amount = ethers.utils.parseUnits(amountHuman, decimals);
  
  const tx = await contract.transfer(recipientAddress, amount);
  const receipt = await tx.wait();
  
  return receipt.transactionHash;
}
```

---

## Possible Shortcomings

### 1. **No Gas Price Estimation**
- **Issue**: App doesn't estimate gas fees or allow custom gas settings
- **Impact**: Transactions may fail if gas is insufficient
- **Fix**: Add `eth_estimateGas` call and gas price configuration

### 2. **No Transaction Status Tracking**
- **Issue**: After transfer, user doesn't know if it was mined (pending/confirmed)
- **Impact**: User uncertain if transfer succeeded
- **Fix**: Add transaction receipt polling and confirmation counting

### 3. **No Allowance Management**
- **Issue**: `approve()` and `transferFrom()` not exposed
- **Impact**: Can't delegate spending to another contract/account
- **Fix**: Add `/api/erc20/approve` and `/api/erc20/transferFrom` endpoints

### 4. **Server-Side PRIVATE_KEY Risk**
- **Issue**: Storing private key in `.env` is a security liability
- **Impact**: Compromised key = compromised assets
- **Fix**: Use AWS Secrets Manager, HashiCorp Vault, or hardware wallet signing

### 5. **No Event Listener / Real-Time Sync**
- **Issue**: Frontend polls manually; no WebSocket or event subscriptions
- **Impact**: Delays in UI updates, inefficient polling
- **Fix**: Add WebSocket layer or use ethers.js event listeners with `contract.on()`

### 6. **No Multi-Network Support**
- **Issue**: App only works with one RPC/contract at a time
- **Impact**: Can't switch between mainnet, testnet, Arbitrum, etc.
- **Fix**: Add dynamic network switching with `wallet_switchEthereumChain`

### 7. **Limited Error Handling**
- **Issue**: Generic error messages don't explain root cause
- **Impact**: Hard to debug (insufficient balance? nonce issue? network down?)
- **Fix**: Parse and display specific error codes (code 3, -32603, etc.)

### 8. **No Token Decimals in UI**
- **Issue**: Raw balance displayed (e.g., "5000000000000000000" instead of "5")
- **Impact**: Confusing for users unfamiliar with wei
- **Fix**: Format balance display: `balance / 10^decimals`

### 9. **No Nonce Management**
- **Issue**: Multiple rapid transfers may cause nonce conflicts
- **Impact**: Some transactions dropped
- **Fix**: Track and increment nonce per account

### 10. **No Approval Flow**
- **Issue**: If transferring someone else's tokens, need prior approval
- **Impact**: Unexpected "insufficient allowance" errors
- **Fix**: Detect allowance, prompt for approval, then transfer

---

## Next Steps

1. **Deploy your ERC-20 contract** to Anvil/Hardhat/testnet
2. **Copy contract address** to `.env` → `CONTRACT_ADDRESS`
3. **Start the app**:
   ```bash
   npm install  # Already done if ethers was added
   npm run dev
   npm start
   ```
4. **Test via `/api/erc20/info`** to verify connectivity
5. **Integrate frontend components** using examples above

---

## Summary Table

| Component | Purpose | File |
|-----------|---------|------|
| Service | Ethers.js abstraction, sign/send TX | `services/erc20.service.js` |
| Controller | Route handlers, validation | `controllers/erc20.controller.js` |
| Routes | HTTP endpoint definitions | `routes/erc20.routes.js` |
| Frontend Helper | Browser utilities, wallet connect | `src/utils/erc20.js` |
| Config | RPC URL, contract address, keys | `.env` |

