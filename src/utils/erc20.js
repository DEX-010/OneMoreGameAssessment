/**
 * Frontend ERC-20 helper utilities
 * Connects to user wallets (MetaMask, etc.) to read balances and sign transfers
 */

const API_BASE = '/api';

/**
 * Get token info (name, symbol, decimals, totalSupply)
 */
export const getTokenInfo = async () => {
  const res = await fetch(`${API_BASE}/erc20/info`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Failed to fetch token info');
  return json.data;
};

/**
 * Get token balance for an address (read-only, no wallet required)
 */
export const getBalance = async (address) => {
  const res = await fetch(`${API_BASE}/erc20/balance/${address}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Failed to fetch balance');
  return json.data.balance;
};

/**
 * Get connected MetaMask/wallet provider
 */
export const getProvider = () => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask or other Ethereum wallet not detected');
  }
  return window.ethereum;
};

/**
 * Request wallet connection and return user's account address
 */
export const connectWallet = async () => {
  const provider = getProvider();
  const accounts = await provider.request({ method: 'eth_requestAccounts' });
  return accounts[0];
};

/**
 * Sign and send a transfer transaction from the user's wallet
 * Requires: ethers or web3.js in the frontend (or manually construct tx)
 *
 * For now, this shows how to send via the server:
 * Server-side transfer is available at POST /api/erc20/transfer
 * For client-side signing, use ethers.Contract with user's wallet provider
 */
export const requestServerTransfer = async (to, amount) => {
  const res = await fetch(`${API_BASE}/erc20/transfer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, amount }),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Transfer failed');
  return json.txHash;
};

/**
 * Get user's current account from their connected wallet
 */
export const getCurrentAccount = async () => {
  const provider = getProvider();
  const accounts = await provider.request({ method: 'eth_accounts' });
  return accounts?.[0] || null;
};

/**
 * Switch wallet network (chainId hex string, e.g. '0x1' for Ethereum mainnet)
 */
export const switchNetwork = async (chainId) => {
  const provider = getProvider();
  try {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId }],
    });
  } catch (err) {
    if (err.code === 4902) {
      throw new Error('Network not added to wallet. Add it first via wallet_addEthereumChain');
    }
    throw err;
  }
};

/**
 * Listen for account changes
 */
export const onAccountsChanged = (callback) => {
  const provider = getProvider();
  provider.on('accountsChanged', callback);
  return () => provider.removeListener('accountsChanged', callback);
};

/**
 * Listen for network/chain changes
 */
export const onChainChanged = (callback) => {
  const provider = getProvider();
  provider.on('chainChanged', callback);
  return () => provider.removeListener('chainChanged', callback);
};
