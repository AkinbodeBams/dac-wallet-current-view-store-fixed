import { NextResponse } from "next/server";

const COINGECKO_IDS: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  USDT: "tether",
  BNB: "binancecoin",
  SOL: "solana",
  XRP: "ripple",
  DOGE: "dogecoin",
};

function getDays(tf: string) {
  switch (tf) {
    case "1D":
      return "1";
    case "1W":
      return "7";
    case "1M":
      return "30";
    case "3M":
      return "90";
    case "1Y":
      return "365";
    default:
      return "7";
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const symbol = url.searchParams.get("symbol");
    const timeframe = url.searchParams.get("timeframe") || "1W";

    if (!symbol) {
      return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
    }

    const coinId = COINGECKO_IDS[symbol.toUpperCase()];
    if (!coinId) {
      return NextResponse.json({ data: [] });
    }

    const days = getDays(timeframe);

    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`,
    );

    const json = await res.json();

    const prices: [number, number][] = json?.prices || [];

    const sampled =
      prices.length > 60
        ? prices.filter((_, i) => i % Math.ceil(prices.length / 60) === 0)
        : prices;

    const data = sampled.map(([t, p]) => ({
      time: new Date(t).toLocaleDateString(),
      price: p,
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Chart API error:", error);
    return NextResponse.json({ data: [] });
  }
}
