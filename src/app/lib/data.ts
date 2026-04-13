// lib/data.ts

export interface Crypto {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  marketCap: number;
  volume: number;
  color: string;
  icon: string;
}

export interface Transaction {
  id: string;
  type: "send" | "receive" | "buy" | "sell";
  amount: number;
  cryptoId: string;
  fiatValue: number;
  timestamp: number;
  status: "pending" | "completed" | "failed";
  address: string;
}

export interface UserAsset {
  cryptoId: string;
  balance: number;
  address?: string;
}

export const mockTransactions: Transaction[] = [
  {
    id: "tx1",
    type: "receive",
    amount: 0.025,
    cryptoId: "bitcoin",
    fiatValue: 1710.8,
    timestamp: Date.now() - 3600000,
    status: "completed",
    address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  },
  {
    id: "tx2",
    type: "send",
    amount: 1.2,
    cryptoId: "ethereum",
    fiatValue: 4225.74,
    timestamp: Date.now() - 86400000,
    status: "completed",
    address: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1",
  },
  {
    id: "tx3",
    type: "buy",
    amount: 5.0,
    cryptoId: "solana",
    fiatValue: 714.35,
    timestamp: Date.now() - 172800000,
    status: "completed",
    address: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV",
  },
  {
    id: "tx4",
    type: "receive",
    amount: 1500,
    cryptoId: "cardano",
    fiatValue: 678.0,
    timestamp: Date.now() - 259200000,
    status: "completed",
    address: "addr1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  },
];
