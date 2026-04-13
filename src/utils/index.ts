import { CryptoCurrency, CryptoCurrencyArray } from "../types";
import { adminCrypto } from "../types/appTypes";

export function getMyCrypto(id: string, wallet: adminCrypto[]) {
  return wallet.find((wlt) => {
    return wlt.id === id;
  });
}

export const CRYPTOCURRENCIES: CryptoCurrencyArray[] = [
  {
    id: "bitcoin",
    name: "Bitcoin",
    symbol: "BTC",
    logo: "₿",
    networks: [{ id: "bitcoin", name: "Bitcoin Mainnet", symbol: "BTC" }],
    requiresNetwork: false,
    color: "text-orange-500",
  },
  {
    id: "bitcoin-cash",
    name: "Bitcoin Cash",
    symbol: "BCH",
    logo: "Ƀ",
    networks: [
      { id: "bitcoin-cash", name: "Bitcoin Cash Mainnet", symbol: "BCH" },
    ],
    requiresNetwork: false,
    color: "text-green-600",
  },
  {
    id: "bitcoin-cash-sv",
    name: "Bitcoin SV",
    symbol: "BSV",
    logo: "Ɓ",
    networks: [
      { id: "bitcoin-cash-sv", name: "Bitcoin SV Mainnet", symbol: "BSV" },
    ],
    requiresNetwork: false,
    color: "text-yellow-600",
  },
  {
    id: "litecoin",
    name: "Litecoin",
    symbol: "LTC",
    logo: "Ł",
    networks: [{ id: "litecoin", name: "Litecoin Mainnet", symbol: "LTC" }],
    requiresNetwork: false,
    color: "text-gray-400",
  },
  {
    id: "dogecoin",
    name: "Dogecoin",
    symbol: "DOGE",
    logo: "Ð",
    networks: [{ id: "dogecoin", name: "Dogecoin Mainnet", symbol: "DOGE" }],
    requiresNetwork: false,
    color: "text-yellow-500",
  },
  {
    id: "ethereum",
    name: "Ethereum",
    symbol: "ETH",
    logo: "ξ",
    networks: [
      { id: "ethereum", name: "Ethereum Mainnet", symbol: "ETH", chainId: "1" },
      { id: "arbitrum", name: "Arbitrum One", symbol: "ETH", chainId: "42161" },
      { id: "optimism", name: "Optimism", symbol: "ETH", chainId: "10" },
      { id: "polygon", name: "Polygon", symbol: "MATIC", chainId: "137" },
    ],
    requiresNetwork: true,
    color: "text-purple-500",
  },
  {
    id: "ethereum-classic",
    name: "Ethereum Classic",
    symbol: "ETC",
    logo: "ξ",
    networks: [
      {
        id: "ethereum-classic",
        name: "Ethereum Classic Mainnet",
        symbol: "ETC",
      },
    ],
    requiresNetwork: false,
    color: "text-green-700",
  },
  {
    id: "tether",
    name: "Tether",
    symbol: "USDT",
    logo: "₮",
    networks: [
      { id: "ethereum", name: "Ethereum ERC20", symbol: "USDT", chainId: "1" },
      { id: "tron", name: "Tron TRC20", symbol: "USDT", chainId: "728126428" },
      { id: "solana", name: "Solana", symbol: "USDT", chainId: "101" },
      { id: "polygon", name: "Polygon", symbol: "USDT", chainId: "137" },
      {
        id: "binance",
        name: "Binance Smart Chain",
        symbol: "USDT",
        chainId: "56",
      },
    ],
    requiresNetwork: true,
    color: "text-green-500",
  },
  {
    id: "cardano",
    name: "Cardano",
    symbol: "ADA",
    logo: "₳",
    networks: [{ id: "cardano", name: "Cardano Mainnet", symbol: "ADA" }],
    requiresNetwork: false,
    color: "text-blue-500",
  },
  {
    id: "ripple",
    name: "XRP",
    symbol: "XRP",
    logo: "✕",
    networks: [{ id: "ripple", name: "XRP Ledger", symbol: "XRP" }],
    requiresNetwork: false,
    color: "text-blue-400",
  },
  {
    id: "solana",
    name: "Solana",
    symbol: "SOL",
    logo: "◎",
    networks: [{ id: "solana", name: "Solana Mainnet", symbol: "SOL" }],
    requiresNetwork: false,
    color: "text-teal-400",
  },
  {
    id: "polkadot",
    name: "Polkadot",
    symbol: "DOT",
    logo: "●",
    networks: [{ id: "polkadot", name: "Polkadot Relay Chain", symbol: "DOT" }],
    requiresNetwork: false,
    color: "text-pink-500",
  },
  {
    id: "dai",
    name: "Dai",
    symbol: "DAI",
    logo: "◈",
    networks: [
      { id: "ethereum", name: "Ethereum ERC20", symbol: "DAI", chainId: "1" },
      { id: "polygon", name: "Polygon", symbol: "DAI", chainId: "137" },
      { id: "arbitrum", name: "Arbitrum", symbol: "DAI", chainId: "42161" },
    ],
    requiresNetwork: true,
    color: "text-yellow-500",
  },
  {
    id: "algorand",
    name: "Algorand",
    symbol: "ALGO",
    logo: "Ⱥ",
    networks: [{ id: "algorand", name: "Algorand Mainnet", symbol: "ALGO" }],
    requiresNetwork: false,
    color: "text-green-600",
  },
  {
    id: "pepe",
    name: "Pepe",
    symbol: "PEPE",
    logo: "🐸︎",
    networks: [
      { id: "ethereum", name: "Ethereum ERC20", symbol: "PEPE", chainId: "1" },
    ],
    requiresNetwork: true,
    color: "text-green-700",
  },
  {
    id: "ecomi",
    name: "ECOMI",
    symbol: "OMI",
    logo: "Ο",
    networks: [{ id: "gochain", name: "GoChain", symbol: "OMI" }],
    requiresNetwork: false,
    color: "text-red-500",
  },
  {
    id: "internet-computer",
    name: "Internet Computer",
    symbol: "ICP",
    logo: "∞",
    networks: [{ id: "icp", name: "Internet Computer Mainnet", symbol: "ICP" }],
    requiresNetwork: false,
    color: "text-indigo-500",
  },
  {
    id: "monero",
    name: "Monero",
    symbol: "XMR",
    logo: "ɱ",
    networks: [{ id: "monero", name: "Monero Mainnet", symbol: "XMR" }],
    requiresNetwork: false,
    color: "text-orange-400",
  },
  {
    id: "filecoin",
    name: "Filecoin",
    symbol: "FIL",
    logo: "⨎",
    networks: [{ id: "filecoin", name: "Filecoin Mainnet", symbol: "FIL" }],
    requiresNetwork: false,
    color: "text-blue-500",
  },
  {
    id: "tezos",
    name: "Tezos",
    symbol: "XTZ",
    logo: "ꜩ",
    networks: [{ id: "tezos", name: "Tezos Mainnet", symbol: "XTZ" }],
    requiresNetwork: false,
    color: "text-blue-600",
  },
  {
    id: "iota",
    name: "Iota",
    symbol: "MIOTA",
    logo: "ɨ",
    networks: [{ id: "iota", name: "IOTA Mainnet", symbol: "MIOTA" }],
    requiresNetwork: false,
    color: "text-gray-500",
  },
  {
    id: "eos",
    name: "EOS",
    symbol: "EOS",
    logo: "ε",
    networks: [{ id: "eos", name: "EOS Mainnet", symbol: "EOS" }],
    requiresNetwork: false,
    color: "text-gray-300",
  },
  {
    id: "maker",
    name: "Maker",
    symbol: "MKR",
    logo: "Μ",
    networks: [
      { id: "ethereum", name: "Ethereum ERC20", symbol: "MKR", chainId: "1" },
      { id: "polygon", name: "Polygon", symbol: "MKR", chainId: "137" },
    ],
    requiresNetwork: true,
    color: "text-green-700",
  },
  {
    id: "zcash",
    name: "Zcash",
    symbol: "ZEC",
    logo: "ⓩ",
    networks: [{ id: "zcash", name: "Zcash Mainnet", symbol: "ZEC" }],
    requiresNetwork: false,
    color: "text-yellow-500",
  },
  {
    id: "dash",
    name: "Dash",
    symbol: "DASH",
    logo: "Đ",
    networks: [{ id: "dash", name: "Dash Mainnet", symbol: "DASH" }],
    requiresNetwork: false,
    color: "text-blue-400",
  },
  {
    id: "nano",
    name: "Nano",
    symbol: "XNO",
    logo: "Ӿ",
    networks: [{ id: "nano", name: "Nano Mainnet", symbol: "XNO" }],
    requiresNetwork: false,
    color: "text-blue-300",
  },
  {
    id: "augur",
    name: "Augur",
    symbol: "REP",
    logo: "Ɍ",
    networks: [
      { id: "ethereum", name: "Ethereum ERC20", symbol: "REP", chainId: "1" },
    ],
    requiresNetwork: true,
    color: "text-purple-400",
  },
  {
    id: "steem",
    name: "Steem",
    symbol: "STEEM",
    logo: "ȿ",
    networks: [{ id: "steem", name: "Steem Mainnet", symbol: "STEEM" }],
    requiresNetwork: false,
    color: "text-blue-500",
  },
];

export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    // You could add a toast notification here
    console.log("Address copied to clipboard!");
  } catch (err) {
    console.error("Failed to copy address: ", err);
  }
}

export function getCryptoColor(symbol: string): string {
  const crypto = CRYPTOCURRENCIES.find(
    (c) => c.symbol.toUpperCase() === symbol.toUpperCase(),
  );

  if (!crypto?.color) return "gray"; // fallback color

  const match = crypto.color.match(/text-([a-z]+)-\d+/);
  return match ? match[1] : "gray";
}

export function getWalletAddress(
  selectedWallet: { currency: string } | undefined,
  adminWallets: adminCrypto[],
): string {
  if (!selectedWallet || !selectedWallet.currency || !adminWallets) return "";

  const matchedAdmin = adminWallets.find(
    (itm) => itm?.currency === selectedWallet.currency,
  );

  return matchedAdmin?.wallets[0].address ?? "";
}
