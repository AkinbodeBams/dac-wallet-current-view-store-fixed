"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Plus,
  Repeat,
  Send,
  Download,
  ShieldAlert,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useApp";
import { formatCrypto, formatCurrency } from "@/app/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import AddUserCrypto from "./AddUserCrypto";
import { useEffect, useMemo, useState } from "react";
import SendModal from "./SendModal";
import SwapModal from "./SwapModal";
import ReceiveModal from "./ReceiveModal";
import TransactionHistory from "./TransactionHistory";

const HIDDEN_BALANCE = "••••••";
const CACHE_KEY = "wallet_rates_cache_v2";
const KYC_BANNER_KEY = "home_kyc_banner_dismissed_v1";

type ExchangeRate = { fiat: number; change24h: number };
type ExchangeRates = Record<string, ExchangeRate>;

export default function HomeView() {
  const {
    isBalanceHidden,
    userWallets,
    totalBalance,
    toggleBalanceVisibility,
    setShowAddCrypto,
    setShowReceive,
    setShowSend,
    setShowSwap,
    rates,
    loadRates,
    transactions,
    loadTransactions,
    cancelTransaction,
    setCurrentView,
  } = useAppStore();

  const { user } = useAuth();
  const [cachedRates, setCachedRates] = useState<ExchangeRates>({});
  const [showKycBanner, setShowKycBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const rawCachedRates = localStorage.getItem(CACHE_KEY);
      if (!rawCachedRates) return;
      const parsed = JSON.parse(rawCachedRates);
      if (!parsed?.rates || typeof parsed.rates !== "object") return;
      setCachedRates(parsed.rates);
    } catch (error) {
      console.warn("Unable to read cached wallet rates:", error);
    }
  }, []);

  useEffect(() => {
    if (!user || userWallets.length === 0) return;
    const symbols = userWallets
      .map((wallet) => wallet.currency)
      .filter(Boolean);
    loadRates(symbols as string[], user);
  }, [user, userWallets, loadRates]);

  useEffect(() => {
    if (!user?.id) return;
    loadTransactions(user.id);
  }, [user?.id, loadTransactions]);

  const effectiveRates = useMemo<ExchangeRates>(() => {
    const storeRateCount = Object.keys(rates || {}).length;
    if (storeRateCount > 0) return rates;
    return cachedRates;
  }, [rates, cachedRates]);

  const portfolioDelta = userWallets.reduce((acc, wallet) => {
    const key = wallet.currency?.toUpperCase();
    const rate = key ? effectiveRates[key] : null;
    if (!rate) return acc;
    return acc + (rate.change24h || 0);
  }, 0);

  const summary = useMemo(
    () =>
      transactions.reduce(
        (acc, tx) => {
          if (tx.status === "completed") {
            if (tx.type === "received") acc.received += Number(tx.amount || 0);
            if (tx.type === "sent") acc.sent += Number(tx.amount || 0);
          }
          if (tx.status === "pending") acc.pending += 1;
          if (tx.status === "failed" || tx.status === "cancelled")
            acc.failed += 1;
          return acc;
        },
        { received: 0, sent: 0, pending: 0, failed: 0 },
      ),
    [transactions],
  );

  const isSendDisabled = userWallets.length === 0 || totalBalance <= 0;
  const isSwapDisabled = userWallets.length < 2 || totalBalance <= 0;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = localStorage.getItem(KYC_BANNER_KEY) === "true";
    setShowKycBanner(!dismissed && user?.kycStatus !== "verified");
  }, [user?.kycStatus]);

  const dismissKycBanner = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(KYC_BANNER_KEY, "true");
    }
    setShowKycBanner(false);
  };

  return (
    <div className="space-y-6">
      {showKycBanner ? (
        <section className="rounded-[1.75rem] border border-amber-500/20 bg-amber-500/10 p-4 shadow-[var(--card-shadow)] sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
                <ShieldAlert size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Complete your KYC verification
                </p>
                <p className="mt-1 text-sm text-muted">
                  Finish your KYC in Settings to keep your account fully ready
                  for approvals and withdrawals.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentView("settings")}
                className="inline-flex items-center rounded-xl bg-amber-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-600"
              >
                Go to Settings
              </button>
              <button
                onClick={dismissKycBanner}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted transition hover:bg-surface-soft"
                aria-label="Dismiss KYC reminder"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <div className="overflow-hidden rounded-[2rem] border border-border bg-surface shadow-[var(--card-shadow)]">
          <div className="bg-[linear-gradient(135deg,var(--hero-from),var(--hero-via),var(--hero-to))] p-6 text-white sm:p-7">
            <div className="mt-7 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-sm text-white/65">Total balance</p>
                <div className="mt-2 flex items-center gap-3">
                  <p className="text-4xl font-semibold tracking-tight sm:text-[2.2rem]">
                    {isBalanceHidden
                      ? HIDDEN_BALANCE
                      : formatCurrency(totalBalance, user?.currency)}
                  </p>
                  <button
                    onClick={toggleBalanceVisibility}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 transition hover:bg-white/15"
                  >
                    {isBalanceHidden ? <Eye size={18} /> : <EyeOff size={18} />}
                  </button>
                </div>
              </div>

              <div className="grid w-full grid-cols-4 gap-2 sm:w-auto sm:min-w-[260px] sm:gap-3">
                <button
                  onClick={() => {
                    if (!isSendDisabled) setShowSend(true);
                  }}
                  disabled={isSendDisabled}
                  className={`flex min-h-[58px] items-center justify-center rounded-[1.25rem] border px-2 py-3 text-center transition sm:block sm:px-3 sm:text-left ${
                    isSendDisabled
                      ? "cursor-not-allowed border-white/8 bg-white/5 text-white/45 opacity-60"
                      : "border-white/12 bg-white/10 hover:bg-white/15"
                  }`}
                >
                  <Send size={16} />
                  <p className="mt-0 hidden text-sm font-medium sm:mt-3 sm:block">
                    Send
                  </p>
                </button>

                <button
                  onClick={() => setShowReceive(true)}
                  className="flex min-h-[58px] items-center justify-center rounded-[1.25rem] border border-white/12 bg-white/10 px-2 py-3 text-center transition hover:bg-white/15 sm:block sm:px-3 sm:text-left"
                >
                  <Download size={16} />
                  <p className="mt-0 hidden text-sm font-medium sm:mt-3 sm:block">
                    Receive
                  </p>
                </button>

                <button
                  onClick={() => setShowSwap(true)}
                  className="flex min-h-[58px] items-center justify-center rounded-[1.25rem] border border-white/12 bg-white/10 px-2 py-3 text-center transition hover:bg-white/15 sm:block sm:px-3 sm:text-left"
                >
                  <Repeat size={16} />
                  <p className="mt-0 hidden text-sm font-medium sm:mt-3 sm:block">
                    Swap
                  </p>
                </button>

                <button
                  onClick={() => setShowAddCrypto(true)}
                  className="flex min-h-[58px] items-center justify-center rounded-[1.25rem] border border-white/12 bg-white/10 px-2 py-3 text-center transition hover:bg-white/15 sm:block sm:px-3 sm:text-left"
                >
                  <Plus size={16} />
                  <p className="mt-0 hidden text-sm font-medium sm:mt-3 sm:block">
                    Add Asset
                  </p>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-[var(--card-shadow)]">
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p
              className={`inline-flex items-center gap-2 text-3xl font-semibold ${portfolioDelta >= 0 ? "text-green-500" : "text-red-500"}`}
            >
              {portfolioDelta >= 0 ? (
                <ArrowUpRight size={22} />
              ) : (
                <ArrowDownRight size={22} />
              )}
              {Math.abs(portfolioDelta).toFixed(2)}%
            </p>
            <p className="mt-2 text-sm text-muted">24h Market Trend</p>
          </div>
          <div className="my-5 h-px w-full bg-border" />
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-muted">
              Assets
            </p>
            <p className="mt-2 text-3xl font-semibold text-foreground">
              {userWallets.length}
            </p>
            <p className="mt-1 text-sm text-muted">Coins in this wallet</p>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-border bg-surface p-5 shadow-[var(--card-shadow)] sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-foreground">
              Your assets
            </h3>
          </div>
          <button
            onClick={() => setShowAddCrypto(true)}
            className="inline-flex items-center gap-2 rounded-2xl border border-border bg-surface-soft px-4 py-2.5 text-sm font-medium text-foreground transition hover:scale-[1.01]"
          >
            <Plus size={16} /> Add asset
          </button>
        </div>

        <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
          {userWallets.map((asset) => {
            const symbol = String(asset.currency || "")
              .trim()
              .toUpperCase();
            const rateData = effectiveRates[symbol];
            const fiatRate =
              rateData && typeof rateData.fiat === "number"
                ? rateData.fiat
                : null;
            const numericBalance =
              typeof asset.balance === "number"
                ? asset.balance
                : Number(String(asset.balance).replace(/,/g, ""));
            const valueFiat =
              fiatRate !== null && Number.isFinite(numericBalance)
                ? numericBalance * fiatRate
                : null;
            const change = rateData?.change24h || 0;

            return (
              <div
                key={asset.id}
                className="grid items-center gap-4 rounded-[1.35rem] border border-border bg-[color-mix(in_srgb,var(--surface-soft)_60%,transparent)] px-4 py-3 lg:grid-cols-[minmax(0,1.2fr)_140px_170px_110px]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-2xl shadow-[var(--card-shadow)]">
                    {asset.logo}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">
                      {asset.cryptoName}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                      <span>{asset.network || asset.currency}</span>
                      <span
                        className={`inline-flex items-center ${change >= 0 ? "text-green-500" : "text-red-500"}`}
                      >
                        {change >= 0 ? (
                          <ArrowUpRight size={13} />
                        ) : (
                          <ArrowDownRight size={13} />
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                    Holdings
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {isBalanceHidden
                      ? HIDDEN_BALANCE
                      : formatCrypto(asset.balance, asset.currency)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                    Value
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {isBalanceHidden
                      ? HIDDEN_BALANCE
                      : valueFiat !== null
                        ? formatCurrency(valueFiat, user?.currency)
                        : "—"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                    Price
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {typeof fiatRate === "number"
                      ? formatCurrency(fiatRate, user?.currency)
                      : "—"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)]">
        <div className="rounded-[2rem] border border-border bg-surface p-5 shadow-[var(--card-shadow)] sm:p-6">
          <div className="mb-5">
            <h3 className="text-xl font-semibold text-foreground">
              Recent transactions
            </h3>
            <p className="text-sm text-muted">
              Your latest activity across all wallets
            </p>
          </div>
          <div className="rounded-[2rem] max-h-72 overflow-y-auto ">
            <TransactionHistory
              transactions={transactions.slice(0, 6)}
              onCancel={cancelTransaction}
            />
          </div>
        </div>

        <div className="rounded-[2rem] border border-border bg-surface p-5 shadow-[var(--card-shadow)] sm:p-6">
          <h3 className="text-xl font-semibold text-foreground">
            Transaction summary
          </h3>
          <div className="mt-5 grid gap-3">
            <div className="rounded-2xl border border-border bg-surface-soft p-4">
              <p className="text-xs uppercase tracking-wider text-muted">
                Completed received
              </p>
              <p className="mt-2 text-2xl font-semibold text-green-600">
                {formatCrypto(summary.received)}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface-soft p-4">
              <p className="text-xs uppercase tracking-wider text-muted">
                Completed sent
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {formatCrypto(summary.sent)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-orange-500/5 p-4">
                <p className="text-xs uppercase tracking-wider text-muted">
                  Pending
                </p>
                <p className="mt-2 text-2xl font-semibold text-orange-600">
                  {summary.pending}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-red-500/5 p-4">
                <p className="text-xs uppercase tracking-wider text-muted">
                  Failed / cancelled
                </p>
                <p className="mt-2 text-2xl font-semibold text-red-600">
                  {summary.failed}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AddUserCrypto />
      <SendModal />
      <SwapModal />
      <ReceiveModal />
    </div>
  );
}
