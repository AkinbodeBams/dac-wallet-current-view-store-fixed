export interface NetworkOption {
  id: string;
  name: string;
  symbol: string;
  chainId?: string;
}

export interface CryptoCatalogItem {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  networks: NetworkOption[];
  requiresNetwork: boolean;
  color: string;
}

export const CRYPTO_CATALOG: CryptoCatalogItem[] = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', logo: '₿', networks: [{ id: 'bitcoin', name: 'Bitcoin Mainnet', symbol: 'BTC' }], requiresNetwork: false, color: 'text-orange-500' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', logo: 'Ξ', networks: [
    { id: 'ethereum', name: 'Ethereum Mainnet', symbol: 'ETH', chainId: '1' },
    { id: 'arbitrum', name: 'Arbitrum One', symbol: 'ETH', chainId: '42161' },
    { id: 'optimism', name: 'Optimism', symbol: 'ETH', chainId: '10' },
    { id: 'polygon', name: 'Polygon', symbol: 'MATIC', chainId: '137' },
  ], requiresNetwork: true, color: 'text-indigo-500' },
  { id: 'tether', name: 'Tether', symbol: 'USDT', logo: '₮', networks: [
    { id: 'ethereum', name: 'Ethereum ERC20', symbol: 'USDT', chainId: '1' },
    { id: 'tron', name: 'Tron TRC20', symbol: 'USDT', chainId: '728126428' },
    { id: 'solana', name: 'Solana', symbol: 'USDT', chainId: '101' },
    { id: 'polygon', name: 'Polygon', symbol: 'USDT', chainId: '137' },
    { id: 'binance', name: 'Binance Smart Chain', symbol: 'USDT', chainId: '56' },
  ], requiresNetwork: true, color: 'text-green-500' },
  { id: 'solana', name: 'Solana', symbol: 'SOL', logo: '◎', networks: [{ id: 'solana', name: 'Solana Mainnet', symbol: 'SOL' }], requiresNetwork: false, color: 'text-violet-500' },
  { id: 'cardano', name: 'Cardano', symbol: 'ADA', logo: '₳', networks: [{ id: 'cardano', name: 'Cardano Mainnet', symbol: 'ADA' }], requiresNetwork: false, color: 'text-blue-500' },
  { id: 'ripple', name: 'XRP', symbol: 'XRP', logo: '✕', networks: [{ id: 'ripple', name: 'XRP Ledger', symbol: 'XRP' }], requiresNetwork: false, color: 'text-slate-500' },
  { id: 'binancecoin', name: 'BNB', symbol: 'BNB', logo: '◇', networks: [{ id: 'binance', name: 'BNB Smart Chain', symbol: 'BNB', chainId: '56' }], requiresNetwork: false, color: 'text-yellow-500' },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE', logo: 'Ð', networks: [{ id: 'dogecoin', name: 'Dogecoin Mainnet', symbol: 'DOGE' }], requiresNetwork: false, color: 'text-amber-500' },
];

export function getCatalogCrypto(id: string) {
  return CRYPTO_CATALOG.find((item) => item.id === id) || null;
}
