"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  CheckCircle,
  Copy,
  Download,
  Eye,
  EyeOff,
  Plus,
  Send,
  TrendingUp,
} from "lucide-react";
import { formatCrypto, formatCurrency, truncateAddress } from "@/app/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useAppStore } from "@/store/useApp";
import AddUserCrypto from "./AddUserCrypto";
import ReceiveModal from "./ReceiveModal";
import SendModal from "./SendModal";
import SwapModal from "./SwapModal";
import TransactionHistory from "./TransactionHistory";

const HIDDEN_BALANCE = "••••••";

type WalletAssetView = {
  id: string;
  symbol: string;
  name: string;
  logo: string;
  address?: string | null;
  network?: string | null;
  balance: number;
  value: number;
  price: number;
  change24h: number;
};

export default function WalletView() {
  const {
    isBalanceHidden,
    userWallets,
    totalBalance,
    rates,
    toggleBalanceVisibility,
    setShowAddCrypto,
    setShowReceive,
    setShowSend,
    setShowSwap,
    transactions,
    loadTransactions,
    cancelTransaction,
  } = useAppStore();

  const { user } = useAuth();
  const [selectedWalletId, setSelectedWalletId] = useState("");
  const [copiedAddress, setCopiedAddress] = useState("");

  useEffect(() => {
    if (user?.id) loadTransactions(user.id);
  }, [user?.id, loadTransactions]);

  const walletAssets = useMemo<WalletAssetView[]>(() => {
    return userWallets.map((wallet) => {
      const symbol = String(wallet.currency || "")
        .trim()
        .toUpperCase();
      const rateData = rates[symbol];
      const price = typeof rateData?.fiat === "number" ? rateData.fiat : 0;
      const change24h =
        typeof rateData?.change24h === "number" ? rateData.change24h : 0;
      const numericBalance =
        typeof wallet.balance === "number"
          ? wallet.balance
          : Number(String(wallet.balance || 0).replace(/,/g, ""));

      const safeBalance = Number.isFinite(numericBalance) ? numericBalance : 0;

      return {
        id: wallet.id,
        symbol,
        name: wallet.cryptoName || symbol,
        logo: wallet.logo || "🪙",
        address: wallet.address,
        network: wallet.network,
        balance: safeBalance,
        value: safeBalance * price,
        price,
        change24h,
      };
    });
  }, [userWallets, rates]);

  const effectiveSelectedWalletId = walletAssets.some(
    (asset) => asset.id === selectedWalletId,
  )
    ? selectedWalletId
    : "";

  const activeCrypto = useMemo(() => {
    return (
      walletAssets.find((asset) => asset.id === effectiveSelectedWalletId) ||
      null
    );
  }, [walletAssets, effectiveSelectedWalletId]);

  const walletTransactions = useMemo(() => {
    if (!effectiveSelectedWalletId) {
      return transactions.slice(0, 10);
    }

    return transactions
      .filter((tx) => tx.walletId === effectiveSelectedWalletId)
      .slice(0, 10);
  }, [transactions, effectiveSelectedWalletId]);

  const handleCopyAddress = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(address);
      setTimeout(() => setCopiedAddress(""), 2000);
    } catch (error) {
      console.error("Failed to copy address:", error);
    }
  };

  const isSendDisabled = userWallets.length === 0 || totalBalance <= 0;
  const isReceiveDisabled = userWallets.length === 0;
  const isSwapDisabled = userWallets.length < 2 || totalBalance <= 0;

  const portfolioDelta =
    walletAssets.length > 0
      ? walletAssets.reduce((acc, asset) => acc + (asset.change24h || 0), 0) /
        walletAssets.length
      : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-border bg-surface shadow-[var(--card-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 px-5 py-4 sm:px-7">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="my-2 text-xs uppercase tracking-wider text-muted">
                Active Asset
              </p>

              {walletAssets.length > 0 ? (
                <select
                  value={effectiveSelectedWalletId}
                  onChange={(e) => setSelectedWalletId(e.target.value)}
                  className="min-w-[220px] rounded-2xl border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none"
                >
                  <option value="">Portfolio Overview</option>
                  {walletAssets.map((crypto) => (
                    <option key={crypto.id} value={crypto.id}>
                      {crypto.name} ({crypto.symbol}
                      {crypto.network ? ` • ${crypto.network}` : ""})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="mt-1 text-sm text-muted">No assets added</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddCrypto(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-soft px-3 py-2 text-sm font-medium text-foreground transition hover:scale-[1.02]"
            >
              <Plus size={16} /> <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <p className="text-sm text-muted">
                {activeCrypto
                  ? `${activeCrypto.name} Balance`
                  : "Total Portfolio Balance"}
              </p>

              <div className="mt-2 flex items-center gap-3">
                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {isBalanceHidden
                    ? HIDDEN_BALANCE
                    : activeCrypto
                      ? formatCrypto(activeCrypto.balance, activeCrypto.symbol)
                      : formatCurrency(totalBalance, user?.currency)}
                </h2>

                <button
                  onClick={toggleBalanceVisibility}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-soft transition hover:bg-surface"
                >
                  {isBalanceHidden ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                <TrendingUp
                  size={14}
                  className={
                    activeCrypto?.change24h && activeCrypto.change24h < 0
                      ? "text-red-500"
                      : "text-green-500"
                  }
                />
                <span>
                  {activeCrypto ? (
                    <>
                      {activeCrypto.change24h >= 0 ? "+" : "-"}
                      {Math.abs(activeCrypto.change24h).toFixed(2)}%{" "}
                      {activeCrypto.symbol} movement
                    </>
                  ) : (
                    <>
                      {portfolioDelta >= 0 ? "+" : "-"}
                      {Math.abs(portfolioDelta).toFixed(2)}% market movement
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <button
                onClick={() => {
                  if (isSendDisabled) return;
                  setShowSend(true);
                }}
                disabled={isSendDisabled}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-soft px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} /> Send
              </button>
              <button
                onClick={() => {
                  if (isReceiveDisabled) return;
                  setShowReceive(true);
                }}
                disabled={isReceiveDisabled}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-soft px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download size={16} /> Receive
              </button>
              <button
                onClick={() => {
                  if (isSwapDisabled) return;
                  setShowSwap(true);
                }}
                disabled={isSwapDisabled}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-soft px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowUpDown size={16} /> Swap
              </button>
            </div>
          </div>

          {activeCrypto ? (
            <div className="rounded-2xl bg-gradient-to-br from-surface-soft to-surface p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-3xl shadow-sm">
                    {activeCrypto.logo}
                  </span>
                  <div>
                    <p className="text-xl font-semibold text-foreground">
                      {activeCrypto.name}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-sm">
                      <span className="text-muted">{activeCrypto.symbol}</span>
                      {activeCrypto.network && (
                        <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] text-foreground">
                          {activeCrypto.network}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${activeCrypto.change24h >= 0 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
                      >
                        {activeCrypto.change24h >= 0 ? (
                          <ArrowUpRight size={12} />
                        ) : (
                          <ArrowDownRight size={12} />
                        )}
                        {Math.abs(activeCrypto.change24h).toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-muted">
                    Holdings
                  </p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {isBalanceHidden
                      ? HIDDEN_BALANCE
                      : formatCrypto(activeCrypto.balance, activeCrypto.symbol)}
                  </p>
                </div>
                <div className="rounded-xl bg-surface px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-muted">
                    Value
                  </p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {isBalanceHidden
                      ? HIDDEN_BALANCE
                      : formatCurrency(activeCrypto.value, user?.currency)}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-surface px-3 py-2.5">
                <p className="text-[11px] uppercase tracking-wider text-muted">
                  Wallet Address
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="font-mono text-sm text-foreground">
                    {truncateAddress(activeCrypto.address || "No address")}
                  </p>
                  {activeCrypto.address && (
                    <button
                      onClick={() =>
                        handleCopyAddress(activeCrypto.address as string)
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-soft transition hover:bg-surface"
                    >
                      {copiedAddress === activeCrypto.address ? (
                        <CheckCircle size={14} className="text-green-500" />
                      ) : (
                        <Copy size={14} className="text-muted" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-gradient-to-br from-surface-soft to-surface p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xl font-semibold text-foreground">
                    Portfolio Overview
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Combined value of all your crypto assets
                  </p>
                </div>
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground">
                  {walletAssets.length} asset
                  {walletAssets.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-muted">
                    Total Assets
                  </p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {walletAssets.length}
                  </p>
                </div>
                <div className="rounded-xl bg-surface px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-muted">
                    Portfolio Value
                  </p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {isBalanceHidden
                      ? HIDDEN_BALANCE
                      : formatCurrency(totalBalance, user?.currency)}
                  </p>
                </div>
              </div>
              <div className="mt-3 rounded-xl bg-surface px-3 py-2.5">
                <p className="text-[11px] uppercase tracking-wider text-muted">
                  Market Movement
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${portfolioDelta >= 0 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
                  >
                    {portfolioDelta >= 0 ? (
                      <ArrowUpRight size={12} />
                    ) : (
                      <ArrowDownRight size={12} />
                    )}
                    {Math.abs(portfolioDelta).toFixed(2)}%
                  </span>
                  <span className="text-sm text-muted">
                    Average movement across your assets
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="rounded-[2rem] border border-border bg-surface shadow-[var(--card-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              All Assets
            </h3>
            <p className="text-xs text-muted">
              Click any asset to switch active view
            </p>
          </div>
          <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-medium text-muted">
            {walletAssets.length} assets
          </span>
        </div>

        {walletAssets.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-muted">
              No assets yet. Click &quot;Add&quot; to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
            {walletAssets.map((crypto) => {
              const isActive = activeCrypto?.id === crypto.id;
              return (
                <button
                  key={crypto.id}
                  onClick={() => setSelectedWalletId(crypto.id)}
                  className={`group rounded-xl border p-4 text-left transition-all ${isActive ? "border-primary bg-primary/5 shadow-md" : "border-border bg-surface-soft hover:border-primary/30 hover:shadow-sm"}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-xl">
                        {crypto.logo}
                      </span>
                      <div>
                        <p
                          className={`font-semibold ${isActive ? "text-primary" : "text-foreground"}`}
                        >
                          {crypto.name}
                        </p>
                        <p className="text-xs text-muted">
                          {crypto.symbol}
                          {crypto.network ? ` • ${crypto.network}` : ""}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${crypto.change24h >= 0 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
                    >
                      {crypto.change24h >= 0 ? (
                        <ArrowUpRight size={10} />
                      ) : (
                        <ArrowDownRight size={10} />
                      )}
                      {Math.abs(crypto.change24h).toFixed(2)}%
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Balance
                      </p>
                      <p className="text-sm font-medium text-foreground">
                        {isBalanceHidden
                          ? HIDDEN_BALANCE
                          : formatCrypto(crypto.balance, crypto.symbol)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Value
                      </p>
                      <p className="text-sm font-medium text-foreground">
                        {isBalanceHidden
                          ? HIDDEN_BALANCE
                          : formatCurrency(crypto.value, user?.currency)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-[2rem] border border-border bg-surface p-5 shadow-[var(--card-shadow)] sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-foreground">
              Transaction history
            </h3>
            <p className="text-sm text-muted">
              {activeCrypto
                ? `For ${activeCrypto.name}`
                : "Recent activity across your portfolio"}
            </p>
          </div>
          <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-medium text-muted">
            {walletTransactions.length} entries
          </span>
        </div>
        <div className="rounded-[2rem] max-h-95 overflow-y-auto ">
          <TransactionHistory
            transactions={walletTransactions}
            walletSymbol={activeCrypto?.symbol}
            onCancel={cancelTransaction}
          />
        </div>
      </section>

      <AddUserCrypto />
      <SendModal />
      <ReceiveModal />
      <SwapModal />
    </div>
  );
}
