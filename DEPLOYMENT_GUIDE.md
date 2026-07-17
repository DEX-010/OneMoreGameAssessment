# Foundry ERC-20 Deployment Guide

## Overview
This guide shows how to deploy the `AssessmentToken.sol` (ERC-20) using Foundry (forge).

## Prerequisites

### 1. Install Foundry
```bash
# On macOS / Linux
curl -L https://foundry.paradigm.xyz | bash
foundryup

# On Windows (using bash/WSL)
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

### 2. Verify Installation
```bash
forge --version
anvil --version
```

## Project Setup

### 1. Initialize Foundry Project (if new)
```bash
forge init AssessmentTokenProject
cd AssessmentTokenProject
```

### 2. Install OpenZeppelin Contracts
```bash
forge install OpenZeppelin/openzeppelin-contracts --no-commit
```

### 3. Add to `foundry.toml`
```toml
[dependencies]
openzeppelin-contracts = { git = "https://github.com/OpenZeppelin/openzeppelin-contracts", rev = "v4.9.3" }

[remappings]
@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/
```

### 4. Copy Contract Code
Place the Solidity code from `ERC20_DEPLOYMENT.md` → **Contract** section into:
```
contracts/AssessmentToken.sol
```

## Local Deployment (Anvil)

### Terminal 1: Start Anvil Local Node
```bash
anvil
# Output:
# Listening on 127.0.0.1:8545
# ...
# Account #0: 0x1234... (with 10000 ETH)
```

### Terminal 2: Compile Contract
```bash
forge build
```

### Terminal 3: Deploy Contract
```bash
forge create \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb3a748dfa01ef57 \
  contracts/AssessmentToken.sol:AssessmentToken

# Output:
# Deployed to: 0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519
# Transaction hash: 0xabcdef...
```

Save the deployed address. This is your `CONTRACT_ADDRESS`.

## Testnet Deployment (Sepolia)

### 1. Get Testnet ETH
- Visit [Sepolia Faucet](https://sepoliafaucet.com)
- Claim 0.5 testnet ETH

### 2. Get RPC Endpoint
- Sign up at [Infura](https://infura.io) or [Alchemy](https://alchemy.com)
- Copy your Sepolia RPC URL: `https://sepolia.infura.io/v3/YOUR_API_KEY`

### 3. Deploy to Sepolia
```bash
forge create \
  --rpc-url https://sepolia.infura.io/v3/YOUR_API_KEY \
  --private-key 0xYOUR_PRIVATE_KEY \
  --etherscan-api-key YOUR_ETHERSCAN_KEY \
  --verify \
  contracts/AssessmentToken.sol:AssessmentToken
```

## Verify Deployment

### Check Balance
```bash
cast call \
  0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519 \
  "balanceOf(address)(uint256)" \
  0x1234567890123456789012345678901234567890 \
  --rpc-url http://127.0.0.1:8545
```

### Check Token Info
```bash
# Get name
cast call 0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519 "name()(string)" \
  --rpc-url http://127.0.0.1:8545

# Get symbol
cast call 0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519 "symbol()(string)" \
  --rpc-url http://127.0.0.1:8545

# Get decimals
cast call 0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519 "decimals()(uint8)" \
  --rpc-url http://127.0.0.1:8545

# Get totalSupply
cast call 0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519 "totalSupply()(uint256)" \
  --rpc-url http://127.0.0.1:8545
```

## Hardhat Alternative Deployment

If you prefer Hardhat:

### 1. Install Hardhat
```bash
npm install --save-dev hardhat @nomiclabs/hardhat-ethers ethers
npx hardhat
```

### 2. Create Deploy Script (`scripts/deploy.js`)
```javascript
async function main() {
  const Token = await ethers.getContractFactory("AssessmentToken");
  const token = await Token.deploy();
  await token.deployed();
  console.log("AssessmentToken deployed to:", token.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### 3. Deploy
```bash
# Local Hardhat node
npx hardhat run scripts/deploy.js --network localhost

# Or Sepolia
npx hardhat run scripts/deploy.js --network sepolia
```

## Integration with Node.js App

### 1. Update `.env`
```env
CONTRACT_ADDRESS=0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519
ANVIL_RPC_URL=http://127.0.0.1:8545
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb3a748dfa01ef57
```

### 2. Test Connection
```bash
npm run dev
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

## Troubleshooting

### "Error: could not find Contract bytecode"
- Run `forge build` first to compile the contract

### "Error: account is missing nonce"
- Use the private key from anvil output (Account #0)

### "Error: network not configured"
- Add `--rpc-url` parameter or set `RPC_URL` env variable

### Gas Estimation Fails
- Anvil might not have enough gas configuration
- Try: `anvil --gas-limit 30000000`

## Common Operations

### Transfer Tokens (via Cast)
```bash
cast send 0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519 \
  "transfer(address,uint256)" \
  0x1234567890123456789012345678901234567890 \
  1000000000000000000 \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb3a748dfa01ef57
```

### Mint Tokens (Owner Only)
```bash
cast send 0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519 \
  "mint(address,uint256)" \
  0x1234567890123456789012345678901234567890 \
  1000000000000000000 \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb3a748dfa01ef57
```

## Next Steps

1. ✅ Deploy contract (Anvil or Sepolia)
2. ✅ Copy contract address to `.env` → `CONTRACT_ADDRESS`
3. ✅ Start app backend: `npm run dev`
4. ✅ Test connectivity: `curl http://localhost:5000/api/erc20/info`
5. ✅ Integrate into React frontend using `src/utils/erc20.js`

