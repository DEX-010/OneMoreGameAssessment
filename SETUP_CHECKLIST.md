# ERC-20 Integration Setup Checklist

## ✅ What Has Been Done

### 1. **Dependencies Added**
- ✅ `ethers@^5.7.2` installed via npm

### 2. **Backend Infrastructure Created**

| File | Purpose |
|------|---------|
| `services/erc20.service.js` | Ethers.js abstraction layer for contract interaction |
| `controllers/erc20.controller.js` | Route handlers (getInfo, getBalance, postTransfer) |
| `routes/erc20.routes.js` | HTTP endpoint definitions for ERC-20 |
| `routes/index.js` | **Updated** to include `/api/erc20` routes |

### 3. **Frontend Integration Scaffolded**
- ✅ `src/utils/erc20.js` - Helper utilities for:
  - Token metadata fetching
  - Balance queries
  - Wallet connection (MetaMask)
  - Account/network switching
  - Event listeners

### 4. **Documentation Provided**
- ✅ `ERC20_INTEGRATION.md` - Comprehensive 15KB guide covering:
  - Core app functionalities
  - ERC-20 standard explanation
  - Architecture & integration modes
  - Contract requirements
  - Configuration & deployment steps
  - Full API reference with examples
  - Frontend usage examples (React components)
  - 10 identified shortcomings with fixes

- ✅ `.env.erc20.example` - Configuration template

---

## 📋 What You Need to Do

### Step 1: Deploy Your ERC-20 Contract
If not already deployed, deploy using Foundry or Hardhat:

```bash
# Option A: Using Foundry
anvil  # Terminal 1: Start local node
forge create --rpc-url http://127.0.0.1:8545 src/AssessmentToken.sol:AssessmentToken

# Option B: Using Hardhat
npx hardhat node  # Terminal 1
npx hardhat run scripts/deploy.js --network localhost
```

**Result**: You'll get a `CONTRACT_ADDRESS` like `0x5b73...`

### Step 2: Update Environment Variables

Edit `.env` and add/update:

```env
CONTRACT_ADDRESS=0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519
ANVIL_RPC_URL=http://127.0.0.1:8545

# Optional (for server-side transfers only):
PRIVATE_KEY=0x1234567890abcdef...
```

### Step 3: Verify Setup

Start the backend and test the ERC-20 endpoint:

```bash
npm run dev
```

Then test connectivity:
```bash
curl http://localhost:5000/api/erc20/info
```

Expected response:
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

### Step 4: Frontend Integration (Optional)

To add ERC-20 UI components to your React app:

```jsx
import { getTokenInfo, getBalance, connectWallet } from './utils/erc20';

// Example in a component:
useEffect(() => {
  const loadToken = async () => {
    const info = await getTokenInfo();
    console.log(`Token: ${info.name} (${info.symbol})`);
  };
  loadToken();
}, []);
```

See `ERC20_INTEGRATION.md` for full component examples.

### Step 5: Test Transfers (if server PRIVATE_KEY is set)

```bash
curl -X POST http://localhost:5000/api/erc20/transfer \
  -H "Content-Type: application/json" \
  -d '{"to": "0x1234567890123456789012345678901234567890", "amount": "10.5"}'
```

---

## 🔧 API Endpoints Ready to Use

All endpoints are now available at `/api/erc20/`:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/erc20/info` | Fetch token metadata |
| GET | `/api/erc20/balance/:address` | Check balance (any address) |
| POST | `/api/erc20/transfer` | Send tokens (requires server PRIVATE_KEY) |

---

## 🚀 Running the Full Stack

### Terminal 1: Start RPC Node
```bash
anvil
# OR
npx hardhat node
```

### Terminal 2: Start Backend
```bash
npm run dev
```

### Terminal 3: Start Frontend (optional)
```bash
npm start
```

The app will be available at `http://localhost:3000`

---

## 📚 Documentation Files

- **`ERC20_INTEGRATION.md`** (15KB)
  - Complete integration guide
  - Architecture diagrams
  - Frontend/backend examples
  - Troubleshooting & shortcomings

- **`.env.erc20.example`**
  - Configuration template with explanations

- **This file** (`SETUP_CHECKLIST.md`)
  - Quick reference for setup status

---

## ⚠️ Important Notes

### Security Considerations
1. **Never commit `.env` to Git** — add to `.gitignore`
2. **PRIVATE_KEY in production** — Use AWS Secrets Manager, Vault, or Hardware Wallet instead
3. **Rate limiting** — Already enabled on `/api` routes to prevent abuse

### Network Compatibility
- Works with **any ERC-20 contract** that inherits from OpenZeppelin's implementation
- Works on **local nodes** (Anvil, Hardhat) and **testnets** (Sepolia, Mumbai, etc.)
- RPC endpoint must be **publicly accessible** or **configured locally**

### Testing
Test the setup with these curl commands:

```bash
# Get token info
curl http://localhost:5000/api/erc20/info

# Check balance
curl http://localhost:5000/api/erc20/balance/0x1234567890123456789012345678901234567890

# Transfer (if PRIVATE_KEY set)
curl -X POST http://localhost:5000/api/erc20/transfer \
  -H "Content-Type: application/json" \
  -d '{"to": "0x...", "amount": "10"}'
```

---

## 🎯 Next Steps

1. ✅ Dependencies installed (ethers@^5.7.2)
2. ✅ Backend service/controller/routes created and wired
3. ✅ Frontend utilities scaffolded
4. ✅ Documentation provided
5. 📌 **YOU**: Deploy your ERC-20 contract
6. 📌 **YOU**: Update `.env` with contract address & RPC URL
7. 📌 **YOU**: Start backend and test `/api/erc20/info`
8. 📌 **YOU**: Integrate UI components as needed

---

## 📞 Troubleshooting

**Q: "RPC URL not configured" error**
- A: Set `ANVIL_RPC_URL`, `HARDHAT_RPC_URL`, or `RPC_URL` in `.env`

**Q: "CONTRACT_ADDRESS is required" error**
- A: Set `CONTRACT_ADDRESS` in `.env`

**Q: "cannot estimate gas" or transaction fails**
- A: Ensure your wallet has enough balance/gas on that network

**Q: Server transfer fails with "not configured for signing"**
- A: Set `PRIVATE_KEY` in `.env` for server-side signing

**Q: MetaMask won't connect**
- A: Ensure MetaMask is installed and app is served over localhost (not 127.0.0.1 for security)

---

See `ERC20_INTEGRATION.md` for detailed documentation.
