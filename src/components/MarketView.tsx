"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ExternalLink,
  Flame,
  Plus,
} from "lucide-react";
import { formatCurrency } from "../app/lib/utils";
import { useAppStore } from "@/store/useApp";

type Timeframe = "1D" | "1W" | "1M" | "3M" | "1Y";

type ChartPoint = {
  time: string;
  price: number;
};

type CoinNewsItem = {
  title: string;
  url: string;
  source?: string;
  published_at?: string;
};

function formatNewsTime(value?: string) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

function MarketChart({
  data,
  isPositive,
}: {
  data: ChartPoint[];
  isPositive: boolean;
}) {
  const width = 1000;
  const height = 250;
  const padding = 16;

  if (!data.length) {
    return (
      <div className="flex h-[250px] items-center justify-center rounded-[1.25rem] bg-surface-soft text-sm text-muted">
        No chart data available
      </div>
    );
  }

  const prices = data.map((d) => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const coordinates = data.map((point, index) => {
    const x =
      padding + (index / Math.max(data.length - 1, 1)) * (width - padding * 2);
    const y =
      height - padding - ((point.price - min) / range) * (height - padding * 2);

    return { x, y, ...point };
  });

  const linePath = coordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const areaPath = [
    linePath,
    `L ${coordinates[coordinates.length - 1].x} ${height - padding}`,
    `L ${coordinates[0].x} ${height - padding}`,
    "Z",
  ].join(" ");

  const strokeColor = isPositive ? "#22c55e" : "#ef4444";
  const fillColor = isPositive
    ? "rgba(34,197,94,0.18)"
    : "rgba(239,68,68,0.16)";

  return (
    <div className="rounded-[1.25rem] bg-surface-soft p-3">
      <div className="h-[250px] w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-full w-full"
          preserveAspectRatio="none"
        >
          <path d={areaPath} fill={fillColor} />
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coordinates.length > 0 && (
            <circle
              cx={coordinates[coordinates.length - 1].x}
              cy={coordinates[coordinates.length - 1].y}
              r="4.5"
              fill={strokeColor}
            />
          )}
        </svg>
      </div>

      <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-muted">
        <span>{data[0]?.time}</span>
        <span>{data[data.length - 1]?.time}</span>
      </div>
    </div>
  );
}

export default function MarketView() {
  const { adminWallets, userWallets, rates, setShowAddCrypto } = useAppStore();

  const [selectedCryptoId, setSelectedCryptoId] = useState("");
  const [timeframe, setTimeframe] = useState<Timeframe>("1W");
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [loadingChart, setLoadingChart] = useState(false);
  const [news, setNews] = useState<CoinNewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);

  const marketAssets = useMemo(() => {
    return adminWallets.map((crypto) => {
      const symbol = String(crypto.identifier || "")
        .trim()
        .toUpperCase();
      const rateData = rates[symbol];

      return {
        id: crypto.id,
        symbol,
        name: crypto.name || symbol,
        icon: crypto.logo || "🪙",
        price: typeof rateData?.fiat === "number" ? rateData.fiat : 0,
        change24h:
          typeof rateData?.change24h === "number" ? rateData.change24h : 0,
      };
    });
  }, [adminWallets, rates]);

  const effectiveSelectedCryptoId = marketAssets.some(
    (asset) => asset.id === selectedCryptoId,
  )
    ? selectedCryptoId
    : marketAssets[0]?.id || "";

  const crypto = useMemo(() => {
    return (
      marketAssets.find((item) => item.id === effectiveSelectedCryptoId) || null
    );
  }, [marketAssets, effectiveSelectedCryptoId]);

  const isInWallet = useMemo(() => {
    if (!crypto) return false;

    return userWallets.some(
      (wallet) =>
        String(wallet.currency || "")
          .trim()
          .toUpperCase() === crypto.symbol,
    );
  }, [userWallets, crypto]);

  useEffect(() => {
    let active = true;

    async function loadChart() {
      if (!crypto) {
        setChartData([]);
        return;
      }

      try {
        setLoadingChart(true);

        const url = `/api/market/chart?symbol=${crypto.symbol}&timeframe=${timeframe}`;
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Failed to load market chart");
        }

        const result = await response.json();

        const nextData: ChartPoint[] = Array.isArray(result?.data)
          ? result.data
              .map((point: any) => ({
                time: String(point?.time || ""),
                price: Number(point?.price),
              }))
              .filter(
                (point: ChartPoint) =>
                  point.time && Number.isFinite(point.price),
              )
          : [];

        if (active) {
          setChartData(nextData);
        }
      } catch (error) {
        console.error("Chart load error:", error);
        if (active) {
          setChartData([]);
        }
      } finally {
        if (active) {
          setLoadingChart(false);
        }
      }
    }

    loadChart();

    return () => {
      active = false;
    };
  }, [crypto, timeframe]);

  useEffect(() => {
    let active = true;

    async function loadNews() {
      if (!crypto) {
        setNews([]);
        return;
      }

      try {
        setLoadingNews(true);

        const response = await fetch(
          `/api/market/news?symbol=${crypto.symbol}`,
        );

        if (!response.ok) {
          throw new Error("Failed to load news");
        }

        const result = await response.json();
        const rawItems = Array.isArray(result?.data) ? result.data : [];

        const items: CoinNewsItem[] = rawItems
          .map((item: any) => ({
            title: String(item?.title || "").trim(),
            url: String(item?.url || "").trim(),
            source: item?.source || item?.author || item?.news_site || "",
            published_at:
              item?.published_at || item?.created_at || item?.updated_at || "",
          }))
          .filter((item: CoinNewsItem) => item.title && item.url);

        if (active) {
          setNews(items);
        }
      } catch (error) {
        console.error("News load error:", error);
        if (active) {
          setNews([]);
        }
      } finally {
        if (active) {
          setLoadingNews(false);
        }
      }
    }

    loadNews();

    return () => {
      active = false;
    };
  }, [crypto]);

  if (marketAssets.length === 0) {
    return (
      <div className="rounded-[2rem] border border-border bg-surface p-6 shadow-[var(--card-shadow)]">
        <p className="text-sm text-muted">No market assets available yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-border bg-surface p-5 shadow-[var(--card-shadow)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              Market overview
            </p>

            <p className="mt-2 text-sm text-muted">Choose a coin</p>
          </div>

          {!isInWallet && (
            <button
              onClick={() => setShowAddCrypto(true)}
              className="inline-flex items-center justify-center gap-2 rounded-[1.25rem] bg-surface-soft px-4 py-3 text-sm font-medium text-foreground transition hover:bg-background"
            >
              <Plus size={16} /> Add to wallet
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="text-sm text-muted">Asset</label>
          <select
            value={effectiveSelectedCryptoId}
            onChange={(e) => setSelectedCryptoId(e.target.value)}
            className="min-w-[220px] rounded-2xl border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none"
          >
            {marketAssets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.symbol})
              </option>
            ))}
          </select>
        </div>

        {crypto && (
          <>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-soft text-3xl">
                  {crypto.icon}
                </span>
                <div>
                  <h4 className="text-2xl font-semibold text-foreground">
                    {crypto.name}
                  </h4>
                  <p className="text-muted">{crypto.symbol}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-3xl font-semibold text-foreground">
                  {crypto.price > 0 ? formatCurrency(crypto.price, "USD") : "—"}
                </p>
                <p
                  className={`mt-1 inline-flex items-center justify-end gap-1 text-sm ${
                    crypto.change24h >= 0 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {crypto.change24h >= 0 ? (
                    <ArrowUpRight size={14} />
                  ) : (
                    <ArrowDownRight size={14} />
                  )}
                  {Math.abs(crypto.change24h).toFixed(2)}% (24h)
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {(["1D", "1W", "1M", "3M", "1Y"] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-full px-3 py-1.5 text-sm transition hover:text-green-300 ${
                    timeframe === tf
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-soft text-foreground"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <div className="mt-5">
              {loadingChart ? (
                <div className="flex h-[250px] items-center justify-center rounded-[1.25rem] bg-surface-soft text-sm text-muted">
                  Loading chart...
                </div>
              ) : (
                <MarketChart
                  data={chartData}
                  isPositive={crypto.change24h >= 0}
                />
              )}
            </div>

            <div className="mt-6 rounded-[1.5rem] border border-border bg-surface-soft p-4">
              <div className="mb-4 flex items-center gap-2">
                <Flame
                  size={16}
                  className={
                    crypto.change24h >= 0 ? "text-green-500" : "text-red-500"
                  }
                />
                <h4 className="text-lg font-semibold text-foreground">
                  Trending
                </h4>
              </div>

              {loadingNews ? (
                <div className="text-sm text-muted">Loading headlines...</div>
              ) : news.length === 0 ? (
                <div className="text-sm text-muted">
                  No headlines available for this asset right now.
                </div>
              ) : (
                <div className="space-y-3">
                  {news.map((item, index) => (
                    <a
                      key={`${item.url}-${index}`}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 transition hover:border-primary/30 hover:bg-background"
                    >
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-medium text-foreground hover:underline">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {[item.source, formatNewsTime(item.published_at)]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </div>

                      <ExternalLink
                        size={15}
                        className="mt-0.5 shrink-0 text-muted"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
