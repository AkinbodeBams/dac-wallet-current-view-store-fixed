"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { formatCrypto, formatCurrency } from "../app/lib/utils";
import { validateWalletAddress } from "@/app/lib/walletAddress";
import WalletModalShell from "./WalletModalShell";
import { useAppStore } from "@/store/useApp";
import { useAuth } from "@/hooks/useAuth";

type AmountMode = "crypto" | "fiat";

type WalletAssetOption = {
  id: string;
  cryptoId: string;
  symbol: string;
  name: string;
  network?: string | null;
  address?: string | null;
  balance: number;
  price: number;
};

export default function SendModal() {
  const {
    isBalanceHidden,
    userWallets,
    rates,
    showSend,
    setShowSend,
    createNotification,
    createTransaction,
  } = useAppStore();

  const { user } = useAuth();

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
        cryptoId: wallet.id,
        symbol,
        name: wallet.cryptoName || symbol,
        network: wallet.network,
        address: wallet.address,
        balance: Number.isFinite(numericBalance) ? numericBalance : 0,
        price: typeof rate?.fiat === "number" ? rate.fiat : 0,
      };
    });
  }, [userWallets, rates]);

  const [selectedWalletId, setSelectedWalletId] = useState("");
  const [amountCrypto, setAmountCrypto] = useState<number>(0);
  const [displayValue, setDisplayValue] = useState("");
  const [mode, setMode] = useState<AmountMode>("crypto");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!showSend) return;

    const fallbackWallet = walletAssets[0] || null;

    setSelectedWalletId(fallbackWallet?.id || "");
    setAmountCrypto(0);
    setDisplayValue("");
    setMode("crypto");
    setAddress("");
    setNote("");
    setError("");
    setSending(false);
  }, [showSend, walletAssets]);

  const selectedAsset = useMemo(() => {
    return (
      walletAssets.find((wallet) => wallet.id === selectedWalletId) || null
    );
  }, [walletAssets, selectedWalletId]);

  const addressValidation = useMemo(
    () =>
      validateWalletAddress(
        address,
        selectedAsset?.symbol,
        selectedAsset?.network,
      ),
    [address, selectedAsset?.symbol, selectedAsset?.network],
  );

  const balance = selectedAsset?.balance || 0;
  const price = selectedAsset?.price || 0;

  const toFiat = (cryptoAmount: number) => cryptoAmount * price;
  const toCrypto = (fiatAmount: number) => (price > 0 ? fiatAmount / price : 0);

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
    if (Number.isNaN(numeric) || numeric < 0) {
      setAmountCrypto(0);
      return;
    }

    setAmountCrypto(mode === "crypto" ? numeric : toCrypto(numeric));
  };

  const canSubmitSend =
    !!selectedAsset &&
    amountCrypto > 0 &&
    amountCrypto <= balance &&
    !!address.trim() &&
    addressValidation.valid &&
    !sending;

  const handleSend = async () => {
    if (!selectedAsset) {
      setError("Please select an asset");
      return;
    }

    if (!user?.id) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    if (amountCrypto <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    if (amountCrypto > balance) {
      setError("Insufficient balance");
      return;
    }

    if (!address.trim()) {
      setError("Please enter a recipient address");
      return;
    }

    if (!addressValidation.valid) {
      setError(addressValidation.message);
      return;
    }

    setError("");
    setSending(true);

    try {
      const tx = await createTransaction({
        userId: user.id,
        walletId: selectedAsset.id,
        type: "sent",
        amount: amountCrypto,
        currency: selectedAsset.symbol,
        toAddress: address.trim(),
        fromAddress: selectedAsset.address || undefined,
        note: note.trim() || undefined,
        status: "pending",
      });

      if (!tx) {
        throw new Error("Send request failed. Please try again.");
      }

      if (createNotification) {
        await createNotification(
          `Send request created for ${formatCrypto(amountCrypto, selectedAsset.symbol)} to ${address.trim().slice(0, 12)}...`,
        );
      }

      setShowSend(false);
    } catch (err) {
      console.error("Send error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Send request failed. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  if (walletAssets.length === 0) return null;

  const fiatEquivalent = toFiat(amountCrypto);
  const cryptoEquivalent = amountCrypto;

  return (
    <WalletModalShell
      isOpen={showSend}
      onClose={() => setShowSend(false)}
      title={`Send ${selectedAsset?.symbol || walletAssets[0]?.symbol || "Asset"}`}
      subtitle="Create a pending transfer request to another wallet address"
      maxWidthClassName="max-w-md"
    >
      <div className="space-y-4">
        {walletAssets.length > 1 ? (
          <div>
            <label className="mb-1.5 block text-sm text-muted">
              Select asset
            </label>
            <select
              value={selectedWalletId}
              onChange={(e) => {
                setSelectedWalletId(e.target.value);
                setError("");
                setAmountCrypto(0);
                setDisplayValue("");
                setAddress("");
              }}
              className="w-full rounded-2xl border border-border bg-surface-soft px-4 py-3 text-foreground outline-none transition focus:ring-2 focus:ring-primary"
            >
              {walletAssets.map((walletAsset) => (
                <option key={walletAsset.id} value={walletAsset.id}>
                  {walletAsset.name} ({walletAsset.symbol}
                  {walletAsset.network ? ` • ${walletAsset.network}` : ""})
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="rounded-[1.5rem] bg-surface-soft p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Available balance</span>
            <span className="font-medium text-foreground">
              {isBalanceHidden
                ? "••••••"
                : selectedAsset
                  ? formatCrypto(balance, selectedAsset.symbol)
                  : "—"}
            </span>
          </div>

          <p className="mt-2 text-sm text-muted">
            {isBalanceHidden
              ? "••••••"
              : selectedAsset
                ? formatCurrency(balance * price, user?.currency)
                : "—"}
          </p>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm text-muted">
              Amount (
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
            className="w-full rounded-2xl border border-border bg-surface-soft px-4 py-3 text-foreground outline-none transition focus:ring-2 focus:ring-primary"
          />

          {amountCrypto > 0 && selectedAsset ? (
            <p className="mt-2 text-xs text-muted">
              ≈ {mode === "crypto"
                ? formatCurrency(fiatEquivalent, user?.currency)
                : formatCrypto(cryptoEquivalent, selectedAsset.symbol)}
            </p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-muted">
            Recipient address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setError("");
            }}
            placeholder={`Enter ${selectedAsset?.symbol || "wallet"} address`}
            className={`w-full rounded-2xl border px-4 py-3 text-foreground outline-none transition focus:ring-2 focus:ring-primary ${
              address.length === 0
                ? "border-border bg-surface-soft"
                : addressValidation.valid
                  ? "border-green-500/40 bg-surface-soft"
                  : "border-red-500/40 bg-surface-soft"
            }`}
          />
          {selectedAsset?.network ? (
            <p className="mt-2 text-[11px] text-muted">
              Network: {selectedAsset.network}
            </p>
          ) : null}
          {address.length > 0 ? (
            <p
              className={`mt-2 text-xs ${
                addressValidation.valid ? "text-green-500" : "text-red-500"
              }`}
            >
              {addressValidation.message}
            </p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-muted">Note</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Add a short note (optional)"
            className="w-full rounded-2xl border border-border bg-surface-soft px-4 py-3 text-foreground outline-none transition focus:ring-2 focus:ring-primary"
          />
        </div>

        {error ? (
          <div className="flex items-start gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <button
          onClick={handleSend}
          disabled={!canSubmitSend}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Creating request...
            </>
          ) : (
            <>Create send request</>
          )}
        </button>
      </div>
    </WalletModalShell>
  );
}
