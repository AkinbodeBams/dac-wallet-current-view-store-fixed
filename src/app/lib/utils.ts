// lib/utils.ts

import { userWallet } from "@/types/appTypes";

export const formatCurrency = (
  value: number,
  currency: string = "USD",
): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export function formatCrypto(
  value: number | string | null | undefined,
  symbol?: string,
) {
  const numeric =
    typeof value === "number"
      ? value
      : Number(String(value ?? 0).replace(/,/g, ""));

  if (!Number.isFinite(numeric)) {
    return symbol ? `0 ${symbol}` : "0";
  }

  const abs = Math.abs(numeric);

  let decimals = 2;

  if (abs === 0) {
    decimals = 2;
  } else if (abs >= 1) {
    decimals = 2; // 12.45, 1.23
  } else if (abs >= 0.01) {
    decimals = 4; // 0.2541
  } else {
    decimals = 6; // 0.000412
  }

  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(numeric);

  return symbol ? `${formatted} ${symbol}` : formatted;
}

export const generateChartData = (
  cryptos: userWallet[],
  cryptoId: string,
  timeframe: "1D" | "1W" | "1M" | "3M" | "1Y",
) => {
  const crypto = cryptos.find((c) => c.id === cryptoId);
  const basePrice = 100;

  const pointsMap = {
    "1D": 24,
    "1W": 7,
    "1M": 30,
    "3M": 90,
    "1Y": 365,
  };
  const points = pointsMap[timeframe];
  const intervalMap = {
    "1D": 3600000, // 1 hour
    "1W": 86400000, // 1 day
    "1M": 86400000,
    "3M": 86400000 * 3,
    "1Y": 86400000 * 7, // weekly
  };
  const interval = intervalMap[timeframe];

  return Array.from({ length: points }, (_, i) => {
    const date = new Date(Date.now() - (points - i) * interval);
    // Simulate price movement
    const randomWalk =
      1 + (Math.sin(i * 0.3) * 0.05 + (Math.random() - 0.5) * 0.03);
    const price = basePrice * (0.8 + 0.4 * (i / points)) * randomWalk;
    return {
      date:
        timeframe === "1D"
          ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : date.toLocaleDateString([], { month: "short", day: "numeric" }),
      price: Number(price.toFixed(2)),
    };
  });
};

export const truncateAddress = (address: string): string => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};
