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
export interface CoinGeckoNewsItem {
  title: string;
  url: string;
  image: string;
  author: string;
  created_at?: number; // unix seconds
  published_at?: number | string;
  updated_at?: number | string;
  news_site?: string;
  source_name?: string;
  type?: "news" | "guide";
}

export interface CoinGeckoNewsResponse {
  data: CoinGeckoNewsItem[];
}

function toMs(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    // CoinGecko returns unix seconds here
    return value < 1e12 ? value * 1000 : value;
  }

  if (typeof value === "string" && value.trim()) {
    const numeric = Number(value);
    if (Number.isFinite(numeric)) {
      return numeric < 1e12 ? numeric * 1000 : numeric;
    }

    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : NaN;
  }

  return NaN;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const symbol = String(url.searchParams.get("symbol") || "")
      .trim()
      .toUpperCase();

    if (!symbol) {
      return NextResponse.json({ data: [] });
    }

    const coinId = COINGECKO_IDS[symbol];
    if (!coinId) {
      return NextResponse.json({ data: [] });
    }

    const response = await fetch(
      `https://api.coingecko.com/api/v3/news?coin_id=${coinId}&page=1&per_page=20`,
      {
        next: { revalidate: 300 },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch CoinGecko news");
    }

    const json: CoinGeckoNewsResponse = await response.json();
    const rawItems = Array.isArray(json?.data) ? json.data : [];

    const now = Date.now();
    const fourteenDaysAgo = now - 14 * 24 * 60 * 60 * 1000;

    const items = rawItems
      .map((item: any) => {
        const publishedMs = toMs(
          item?.created_at ?? item?.published_at ?? item?.updated_at,
        );

        return {
          title: String(item?.title || "").trim(),
          url: String(item?.url || "").trim(),
          source:
            String(
              item?.news_site || item?.author || item?.source_name || "",
            ).trim() || undefined,
          published_at: Number.isFinite(publishedMs)
            ? new Date(publishedMs).toISOString()
            : undefined,
          publishedMs,
        };
      })
      .filter(
        (item) =>
          item.title &&
          item.url &&
          Number.isFinite(item.publishedMs) &&
          item.publishedMs >= fourteenDaysAgo,
      )
      .sort((a, b) => b.publishedMs - a.publishedMs)
      .slice(0, 4)
      .map(({ publishedMs, ...rest }) => rest);

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error("News API error:", error);
    return NextResponse.json({ data: [] }, { status: 200 });
  }
}
