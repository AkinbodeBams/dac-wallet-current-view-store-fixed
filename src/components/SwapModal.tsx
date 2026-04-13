"use client";

import { FC, useEffect, useMemo, useState } from "react";
import { ArrowUpDown, ArrowRightLeft } from "lucide-react";
import { useAppStore } from "@/store/useApp";
import WalletModalShell from "./WalletModalShell";
import { formatCrypto } from "@/app/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const SwapModal: FC = () => {
  const {
    showSwap,
    setShowSwap,
    userWallets,
    rates,
    createNotification,
    swapAssets,
  } = useAppStore();
  const { user } = useAuth();

  const [swapFrom, setSwapFrom] = useState("");
  const [swapTo, setSwapTo] = useState("");
  const [swapAmount, setSwapAmount] = useState("");
  const [swapFeedback, setSwapFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!showSwap) return;

    const fromWallet = userWallets[0];
    const toWallet = userWallets.find((wallet) => wallet.id !== fromWallet?.id);

    setSwapFrom(fromWallet?.id || "");
    setSwapTo(toWallet?.id || "");
    setSwapAmount("");
    setSwapFeedback("");
    setIsSubmitting(false);
  }, [showSwap, userWallets]);

  const fromWallet = useMemo(
    () => userWallets.find((wallet) => wallet.id === swapFrom) || null,
    [userWallets, swapFrom],
  );

  const toWalletOptions = useMemo(
    () => userWallets.filter((wallet) => wallet.id !== swapFrom),
    [userWallets, swapFrom],
  );

  const toWallet = useMemo(
    () => toWalletOptions.find((wallet) => wallet.id === swapTo) || null,
    [toWalletOptions, swapTo],
  );

  useEffect(() => {
    if (!toWalletOptions.some((wallet) => wallet.id === swapTo)) {
      setSwapTo(toWalletOptions[0]?.id || "");
    }
  }, [toWalletOptions, swapTo]);

  const fromSymbol = String(fromWallet?.currency || "").trim().toUpperCase();
  const toSymbol = String(toWallet?.currency || "").trim().toUpperCase();

  const fromRate = rates[fromSymbol]?.fiat || 0;
  const toRate = rates[toSymbol]?.fiat || 0;

  const numericFromBalance =
    typeof fromWallet?.balance === "number"
      ? fromWallet.balance
      : Number(String(fromWallet?.balance || 0).replace(/,/g, ""));

  const numericSwapAmount = Number(swapAmount);
  const swapEstimate =
    numericSwapAmount > 0 && fromRate > 0 && toRate > 0
      ? (numericSwapAmount * fromRate) / toRate
      : 0;

  const canSubmit =
    !!user?.id &&
    !!fromWallet &&
    !!toWallet &&
    !Number.isNaN(numericSwapAmount) &&
    numericSwapAmount > 0 &&
    Number.isFinite(numericFromBalance) &&
    numericSwapAmount <= numericFromBalance &&
    fromWallet?.id !== toWallet?.id &&
    fromRate > 0 &&
    toRate > 0 &&
    !isSubmitting;

  const submitSwap = async () => {
    if (!user?.id || !fromWallet || !toWallet) {
      setSwapFeedback("Please select both assets.");
      return;
    }

    if (!swapAmount || Number.isNaN(numericSwapAmount) || numericSwapAmount <= 0) {
      setSwapFeedback("Please enter a valid amount.");
      return;
    }

    if (!Number.isFinite(numericFromBalance) || numericSwapAmount > numericFromBalance) {
      setSwapFeedback("Insufficient balance.");
      return;
    }

    if (fromWallet.id === toWallet.id) {
      setSwapFeedback("Choose different assets to swap.");
      return;
    }

    if (fromRate <= 0 || toRate <= 0 || swapEstimate <= 0) {
      setSwapFeedback("Swap pricing is unavailable right now.");
      return;
    }

    setIsSubmitting(true);
    setSwapFeedback("");

    try {
      const result = await swapAssets({
        userId: user.id,
        fromWalletId: fromWallet.id,
        toWalletId: toWallet.id,
        amount: numericSwapAmount,
        estimatedToAmount: swapEstimate,
        fromCurrency: fromSymbol,
        toCurrency: toSymbol,
        fromAddress: fromWallet.address,
        toAddress: toWallet.address,
        fromNetwork: fromWallet.network || null,
        toNetwork: toWallet.network || null,
      });

      if (!result.success) {
        setSwapFeedback(result.error || "Swap failed. Please try again.");
        return;
      }

      if (createNotification) {
        await createNotification(
          `Swap completed: ${formatCrypto(numericSwapAmount, fromSymbol)} → ${formatCrypto(swapEstimate, toSymbol)}`,
        );
      }

      setSwapFeedback("Swap completed successfully.");
      setTimeout(() => {
        setShowSwap(false);
      }, 800);
    } catch (error) {
      console.error("Swap error:", error);
      setSwapFeedback("Swap failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (userWallets.length < 2) return null;

  return (
    <WalletModalShell
      isOpen={showSwap}
      onClose={() => setShowSwap(false)}
      title="Swap coins"
      subtitle="Convert one asset into another inside the wallet"
      maxWidthClassName="max-w-lg"
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm text-muted">
            <span>From asset</span>
            <select
              value={swapFrom}
              onChange={(e) => {
                setSwapFrom(e.target.value);
                setSwapFeedback("");
              }}
              className="w-full rounded-xl border border-border bg-surface-soft px-3 py-3 text-foreground outline-none focus:border-primary"
            >
              {userWallets.map((crypto) => (
                <option className="text-black" key={crypto.id} value={crypto.id}>
                  {crypto.cryptoName} ({String(crypto.currency || "").toUpperCase()}
                  {crypto.network ? ` • ${crypto.network}` : ""})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm text-muted">
            <span>To asset</span>
            <select
              value={swapTo}
              onChange={(e) => {
                setSwapTo(e.target.value);
                setSwapFeedback("");
              }}
              className="w-full rounded-xl border border-border bg-surface-soft px-3 py-3 text-foreground outline-none focus:border-primary"
            >
              {toWalletOptions.map((crypto) => (
                <option className="text-black" key={crypto.id} value={crypto.id}>
                  {crypto.cryptoName} ({String(crypto.currency || "").toUpperCase()}
                  {crypto.network ? ` • ${crypto.network}` : ""})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              const nextFrom = swapTo;
              const nextTo = swapFrom;
              setSwapFrom(nextFrom);
              setSwapTo(nextTo);
              setSwapFeedback("");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-soft px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface"
          >
            <ArrowRightLeft size={14} /> Reverse pair
          </button>
        </div>

        <label className="space-y-2 text-sm text-muted">
          <span>Amount</span>
          <input
            type="number"
            value={swapAmount}
            onChange={(e) => {
              setSwapAmount(e.target.value);
              setSwapFeedback("");
            }}
            placeholder={`0.00 ${fromSymbol || ""}`}
            min="0"
            step="any"
            className="w-full rounded-xl border border-border bg-surface-soft px-4 py-3 text-foreground outline-none focus:border-primary"
          />
          {fromWallet && (
            <p className="text-xs text-muted">
              Available: {formatCrypto(numericFromBalance, fromSymbol)}
            </p>
          )}
        </label>

        <div className="rounded-xl bg-surface-soft px-4 py-4 text-sm">
          <p className="text-muted">Estimated you will receive</p>
          <p className="mt-1 font-semibold text-foreground">
            {swapEstimate > 0 && toWallet ? formatCrypto(swapEstimate, toSymbol) : "Enter amount"}
          </p>
          {fromRate > 0 && toRate > 0 ? (
            <p className="mt-2 text-xs text-muted">
              Rate: 1 {fromSymbol} ≈ {(fromRate / toRate).toFixed(6)} {toSymbol}
            </p>
          ) : null}
        </div>

        {swapFeedback && (
          <p
            className={`text-sm ${
              swapFeedback.toLowerCase().includes("success") ||
              swapFeedback.toLowerCase().includes("completed")
                ? "text-green-500"
                : "text-red-500"
            }`}
          >
            {swapFeedback}
          </p>
        )}

        <button
          onClick={submitSwap}
          disabled={!canSubmit}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ArrowUpDown size={16} />
          {isSubmitting ? "Processing..." : "Confirm swap"}
        </button>
      </div>
    </WalletModalShell>
  );
};

export default SwapModal;
