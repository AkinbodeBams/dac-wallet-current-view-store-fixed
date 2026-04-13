"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, CheckCircle, RefreshCw, Radio, PauseCircle } from "lucide-react";
import {
  formatCurrency,
  formatCrypto,
  truncateAddress,
} from "../app/lib/utils";
import WalletModalShell from "./WalletModalShell";
import { useAppStore } from "@/store/useApp";
import { useAuth } from "@/hooks/useAuth";

type AmountMode = "crypto" | "fiat";

type WalletAssetOption = {
  id: string;
  symbol: string;
  name: string;
  network?: string | null;
  address?: string | null;
  balance: number;
  price: number;
  logo?: string | null;
};

export default function ReceiveModal() {
  const {
    showReceive,
    setShowReceive,
    userWallets,
    rates,
    createNotification,
    transactions,
    createTransaction,
    cancelTransaction,
  } = useAppStore();

  const { user } = useAuth();

  const [selectedWalletId, setSelectedWalletId] = useState("");
  const [amountCrypto, setAmountCrypto] = useState<number>(0);
  const [displayValue, setDisplayValue] = useState("");
  const [mode, setMode] = useState<AmountMode>("crypto");
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const walletAssets = useMemo<WalletAssetOption[]>(() => {
    return userWallets.map((wallet) => {
      const symbol = String(wallet.currency || "")
        .trim()
        .toUpperCase();
      const rate = rates[symbol];
      const numericBalance =
        typeof wallet.balance === "number"
          ? wallet.balance
          : Number(String(wallet.balance || 0).replace(/,/g, ""));

      return {
        id: wallet.id,
        symbol,
        name: wallet.cryptoName || symbol,
        network: wallet.network,
        address: wallet.address,
        balance: Number.isFinite(numericBalance) ? numericBalance : 0,
        price: typeof rate?.fiat === "number" ? rate.fiat : 0,
        logo: wallet.logo,
      };
    });
  }, [userWallets, rates]);

  const effectiveSelectedWalletId = walletAssets.some(
    (wallet) => wallet.id === selectedWalletId,
  )
    ? selectedWalletId
    : (walletAssets[0]?.id ?? "");

  const selectedAsset = useMemo(() => {
    return (
      walletAssets.find((wallet) => wallet.id === effectiveSelectedWalletId) ||
      null
    );
  }, [walletAssets, effectiveSelectedWalletId]);

  const address = selectedAsset?.address || "";
  const price = selectedAsset?.price || 0;

  const toFiat = (cryptoAmount: number) => cryptoAmount * price;
  const toCrypto = (fiatAmount: number) => (price > 0 ? fiatAmount / price : 0);

  const activeListener = transactions.find(
    (tx) =>
      tx.walletId === effectiveSelectedWalletId &&
      tx.type === "received" &&
      tx.status === "pending",
  );

  const isListening = Boolean(activeListener);
  const hasValidAmount = amountCrypto > 0;
  const canListen =
    Boolean(address) && hasValidAmount && !isListening && !!user?.id;

  const handleModeToggle = () => {
    const nextMode: AmountMode = mode === "crypto" ? "fiat" : "crypto";

    if (amountCrypto <= 0) {
      setMode(nextMode);
      setDisplayValue("");
      return;
    }

    const nextDisplay =
      nextMode === "crypto"
        ? amountCrypto.toString()
        : toFiat(amountCrypto).toString();

    setMode(nextMode);
    setDisplayValue(nextDisplay);
  };

  const handleAmountChange = (value: string) => {
    setDisplayValue(value);

    const numeric = parseFloat(value);
    if (Number.isNaN(numeric) || numeric <= 0) {
      setAmountCrypto(0);
      return;
    }

    setAmountCrypto(mode === "crypto" ? numeric : toCrypto(numeric));
  };

  const copyAddress = async () => {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);

      if (createNotification) {
        await createNotification(
          `${selectedAsset?.symbol || "Wallet"} receive address copied`,
        );
      }
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const handleListen = async () => {
    if (!canListen || !user?.id || !selectedAsset) return;

    setIsSaving(true);
    try {
      const tx = await createTransaction({
        userId: user.id,
        walletId: effectiveSelectedWalletId,
        type: "received",
        amount: amountCrypto,
        currency: selectedAsset.symbol,
        toAddress: address,
        fromAddress: address,
        status: "pending",
        note: `${formatCrypto(amountCrypto, selectedAsset.symbol)}`,
        metadata: {
          kind: "listener",
          notifyByEmail: true,
          expectedAmount: amountCrypto,
          expectedCurrency: selectedAsset.symbol,
          network: selectedAsset.network || null,
        },
      });

      if (tx && createNotification) {
        await createNotification(
          `Listening for ${selectedAsset.symbol}. We will notify you via email once it is received.`,
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleStopListening = async () => {
    if (!activeListener?.id) return;
    await cancelTransaction(activeListener.id);
  };

  const handleClose = () => {
    setSelectedWalletId("");
    setAmountCrypto(0);
    setDisplayValue("");
    setMode("crypto");
    setCopied(false);
    setShowReceive(false);
  };

  if (walletAssets.length === 0) return null;

  const fiatEquivalent = toFiat(amountCrypto);
  const cryptoEquivalent = amountCrypto;

  return (
    <WalletModalShell
      isOpen={showReceive}
      onClose={handleClose}
      title={`Receive ${selectedAsset?.symbol || walletAssets[0]?.symbol || "Asset"}`}
      subtitle="Share your wallet address to receive payment"
      maxWidthClassName="max-w-xl"
    >
      <div className="space-y-5 py-5">
        {walletAssets.length > 1 && (
          <div>
            <label className="mb-1.5 block text-sm text-muted">
              Select asset
            </label>
            <select
              value={effectiveSelectedWalletId}
              onChange={(e) => {
                setSelectedWalletId(e.target.value);
                setAmountCrypto(0);
                setDisplayValue("");
                setCopied(false);
              }}
              className="w-full rounded-xl border border-border bg-surface-soft px-3 py-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            >
              {walletAssets.map((walletAsset) => (
                <option key={walletAsset.id} value={walletAsset.id}>
                  {walletAsset.name} ({walletAsset.symbol}
                  {walletAsset.network ? ` • ${walletAsset.network}` : ""})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-[220px_minmax(0,1fr)] md:items-start">
          <div className="flex justify-center">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <QRCodeSVG value={address || "No address"} size={180} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[1.5rem] bg-surface-soft p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Receive address</span>
                {selectedAsset?.network && (
                  <span className="rounded-full border border-border bg-background px-2 py-1 text-[11px] text-foreground">
                    {selectedAsset.network}
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Address
                  </p>
                  <p className="mt-1 truncate font-mono text-xs text-foreground">
                    {address
                      ? truncateAddress(address)
                      : "No address available"}
                  </p>
                </div>

                <button
                  onClick={copyAddress}
                  disabled={!address}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copied ? (
                    <CheckCircle size={16} className="text-green-500" />
                  ) : (
                    <Copy size={16} className="text-muted" />
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-background p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Payment listener
                  </p>
                  <p className="text-xs text-muted">
                    Enter an amount before starting the listener.
                  </p>
                </div>

                {!isListening ? (
                  <button
                    type="button"
                    onClick={handleListen}
                    disabled={!canListen || isSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-orange-300 disabled:text-white/80"
                  >
                    <Radio size={16} />
                    {isSaving ? "Starting..." : "Listen"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopListening}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-medium text-orange-700 transition hover:bg-orange-100"
                  >
                    <PauseCircle size={16} />
                    Cancel
                  </button>
                )}
              </div>

              <div className="mt-4">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-orange-100">
                  {isListening && (
                    <div className="relative h-full w-full overflow-hidden">
                      <div className="absolute inset-y-0 left-[-35%] w-1/3 rounded-full bg-orange-500 animate-[listenerSlide_1.2s_linear_infinite]" />
                    </div>
                  )}
                </div>

                <div className="mt-3 text-xs text-muted">
                  {isListening
                    ? "Listening for incoming payment. We will notify you via email once it is received."
                    : "Enter an amount and start the listener."}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm text-muted">
              Expected amount (
              {mode === "crypto"
                ? selectedAsset?.symbol || "CRYPTO"
                : user?.currency || "USD"}
              )
            </label>
            <button
              type="button"
              onClick={handleModeToggle}
              className="flex items-center gap-1 rounded-full bg-surface-soft px-2 py-1 text-xs text-muted transition hover:bg-surface"
            >
              <RefreshCw size={12} />
              Switch to {mode === "crypto" ? "fiat" : "crypto"}
            </button>
          </div>

          <input
            type="number"
            value={displayValue}
            onChange={(e) => handleAmountChange(e.target.value)}
            placeholder={`0.00 ${
              mode === "crypto"
                ? selectedAsset?.symbol || ""
                : user?.currency || "USD"
            }`}
            step="any"
            min="0"
            className="w-full rounded-xl border border-border bg-surface-soft px-3 py-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
          />

          {amountCrypto > 0 && selectedAsset && (
            <p className="mt-2 text-xs text-muted">
              ≈{" "}
              {mode === "crypto"
                ? formatCurrency(fiatEquivalent, user?.currency)
                : formatCrypto(cryptoEquivalent, selectedAsset.symbol)}
            </p>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes listenerSlide {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(420%);
          }
        }
      `}</style>
    </WalletModalShell>
  );
}
