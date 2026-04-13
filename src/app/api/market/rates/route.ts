import { NextResponse } from "next/server";

const COINGECKO_IDS: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  USDT: "tether",
  BNB: "binancecoin",
  SOL: "solana",
  XRP: "ripple",
  ADA: "cardano",
  DOGE: "dogecoin",
  AVAX: "avalanche-2",
  LTC: "litecoin",
  DOT: "polkadot",
  MATIC: "matic-network",
  TRX: "tron",
  BCH: "bitcoin-cash",
  LINK: "chainlink",
  XLM: "stellar",
  FIL: "filecoin",
  SHIB: "shiba-inu",
  NEAR: "near",
  ETC: "ethereum-classic",
  UNI: "uniswap",
  APT: "aptos",
  ATOM: "cosmos",
  HBAR: "hedera",
  ARB: "arbitrum",
  OP: "optimism",
  TON: "the-open-network",
};

type RatesResponse = {
  timestamp: number;
  currency: string;
  rates: Record<string, { fiat: number; change24h: number }>;
};

const cache = new Map<string, { timestamp: number; data: RatesResponse }>();
const TTL = 60 * 1000;

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const symbolsParam = url.searchParams.get("symbols");
    const currency = (url.searchParams.get("currency") || "usd").toLowerCase();

    if (!symbolsParam) {
      return NextResponse.json(
        { error: "Missing symbols query parameter" },
        { status: 400 },
      );
    }

    const normalizedSymbols = Array.from(
      new Set(
        symbolsParam
          .split(",")
          .map((symbol) => symbol.trim().toUpperCase())
          .filter(Boolean),
      ),
    );

    const validSymbols = normalizedSymbols.filter(
      (symbol) => COINGECKO_IDS[symbol],
    );

    if (validSymbols.length === 0) {
      return NextResponse.json({
        timestamp: Date.now(),
        currency,
        rates: {},
      });
    }

    const cacheKey = `${currency}:${validSymbols.sort().join(",")}`;
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < TTL) {
      return NextResponse.json(cached.data);
    }

    const ids = validSymbols.map((symbol) => COINGECKO_IDS[symbol]).join(",");

    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=${currency}&include_24hr_change=true`,
      {
        next: { revalidate: 60 },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch CoinGecko rates");
    }

    const raw = await response.json();

    const rates: Record<string, { fiat: number; change24h: number }> = {};

    for (const symbol of validSymbols) {
      const coinId = COINGECKO_IDS[symbol];
      const coin = raw[coinId];

      if (!coin) continue;

      rates[symbol] = {
        fiat: coin[currency] ?? 0,
        change24h: coin[`${currency}_24h_change`] ?? 0,
      };
    }

    const payload: RatesResponse = {
      timestamp: Date.now(),
      currency,
      rates,
    };

    cache.set(cacheKey, {
      timestamp: Date.now(),
      data: payload,
    });

    return NextResponse.json(payload);
  } catch (error) {
    console.error("Market rates API error:", error);

    return NextResponse.json(
      { error: "Failed to load market rates" },
      { status: 500 },
    );
  }
}
