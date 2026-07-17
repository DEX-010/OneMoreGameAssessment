/**
 * ERC20 service using ethers v5
 * Provides simple helpers for token metadata, balances and server-side transfers.
 */

const ethers = require('ethers');
const logger = require('../utils/logger');

const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'event Transfer(address indexed from, address indexed to, uint256 value)'
];

let provider = null;
let contract = null;
let signerWallet = null;

const getProvider = () => {
  if (!provider) {
    const rpc = process.env.ANVIL_RPC_URL || process.env.HARDHAT_RPC_URL || process.env.RPC_URL;
    if (!rpc) throw new Error('RPC URL not configured (set ANVIL_RPC_URL/HARDHAT_RPC_URL/RPC_URL)');
    provider = new ethers.providers.JsonRpcProvider(rpc);
  }
  return provider;
};

/**
 * Initialize the service explicitly (optional). Reads from env by default.
 * opts: { rpc, contractAddress, privateKey }
 */
const init = (opts = {}) => {
  const rpc = opts.rpc || process.env.ANVIL_RPC_URL || process.env.HARDHAT_RPC_URL || process.env.RPC_URL;
  const address = opts.contractAddress || process.env.CONTRACT_ADDRESS;

  if (!rpc) throw new Error('RPC URL required (ANVIL_RPC_URL/HARDHAT_RPC_URL/RPC_URL)');
  if (!address) throw new Error('CONTRACT_ADDRESS is required');

  provider = new ethers.providers.JsonRpcProvider(rpc);
  contract = new ethers.Contract(address, ERC20_ABI, provider);

  const pk = opts.privateKey || process.env.PRIVATE_KEY;
  if (pk) {
    signerWallet = new ethers.Wallet(pk, provider);
    contract = contract.connect(signerWallet);
  }

  logger.info(`ERC20 service initialized for ${address} (rpc: ${rpc})`);
};

const getContract = () => {
  if (!contract) init();
  return contract;
};

const getTokenInfo = async () => {
  const c = getContract();
  const [name, symbol, decimals, totalSupply] = await Promise.all([
    c.name(),
    c.symbol(),
    c.decimals(),
    c.totalSupply(),
  ]);

  return { name, symbol, decimals: Number(decimals), totalSupply: totalSupply.toString() };
};

const balanceOf = async (address) => {
  const c = getContract();
  const balance = await c.balanceOf(address);
  return balance.toString();
};

/**
 * Transfer tokens from the server-side configured wallet to `to`.
 * amountHuman should be a decimal string or number in human units (e.g. "1.25").
 */
const transfer = async (to, amountHuman) => {
  const c = getContract();
  if (!signerWallet) throw new Error('Server-side PRIVATE_KEY not configured for signing transactions');

  const decimals = Number(await c.decimals());
  const bnAmount = ethers.utils.parseUnits(String(amountHuman), decimals);
  const tx = await c.transfer(to, bnAmount);
  return tx.hash;
};

module.exports = { init, getTokenInfo, balanceOf, transfer, getContract };
