"use client";

import { Transaction } from "@/types";
import { formatCrypto } from "@/app/lib/utils";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  Clock3,
  XCircle,
} from "lucide-react";

type Props = {
  transactions: Transaction[];
  walletSymbol?: string;
  onCancel?: (transactionId: string) => void | Promise<void>;
};

function badgeClass(status: Transaction["status"]) {
  if (status === "completed")
    return "bg-green-500/10 text-green-600 border-green-500/20";
  if (status === "failed" || status === "cancelled")
    return "bg-red-500/10 text-red-600 border-red-500/20";
  return "bg-orange-500/10 text-orange-600 border-orange-500/20";
}

function statusLabel(tx: Transaction) {
  if (tx.status === "pending" && tx.type === "received") return "Listening";
  if (tx.status === "cancelled") return "Cancelled";
  return tx.status.charAt(0).toUpperCase() + tx.status.slice(1);
}

export default function TransactionHistory({
  transactions,
  walletSymbol,
  onCancel,
}: Props) {
  if (!transactions.length)
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface-soft px-4 py-6 text-center text-sm text-muted">
        No transactions yet.
      </div>
    );

  return (
    <div className="space-y-3">
      {transactions.map((tx) => {
        const incoming = tx.type === "received";
        const canCancel = tx.type === "received" && tx.status === "pending";
        return (
          <div
            key={tx.id}
            className=" rounded-2xl border border-border bg-[color-mix(in_srgb,var(--surface-soft)_55%,transparent)] p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-xl ${incoming ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"}`}
                >
                  {incoming ? (
                    <ArrowDownLeft size={18} />
                  ) : (
                    <ArrowUpRight size={18} />
                  )}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {incoming ? "Receive" : "Send"}{" "}
                    {walletSymbol || tx.currency}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span>
                      {new Date(tx.createdAt || Date.now()).toLocaleString()}
                    </span>
                    {(tx.toAddress || tx.fromAddress) && (
                      <span>
                        • {(tx.toAddress || tx.fromAddress || "").slice(0, 10)}
                        ...
                      </span>
                    )}
                  </div>
                  {tx.note && (
                    <p className="mt-2 text-xs text-muted">{tx.note}</p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-semibold ${incoming ? "text-green-600" : "text-red-600"}`}
                >
                  {incoming ? "+" : "-"}
                  {formatCrypto(
                    Number(tx.amount || 0),
                    walletSymbol || tx.currency,
                  )}
                </p>
                <span
                  className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${badgeClass(tx.status)}`}
                >
                  {tx.status === "pending" ? (
                    <Clock3 size={12} />
                  ) : tx.status === "failed" || tx.status === "cancelled" ? (
                    <XCircle size={12} />
                  ) : null}
                  {statusLabel(tx)}
                </span>
                {canCancel && tx.id && onCancel ? (
                  <button
                    onClick={() => onCancel(tx.id!)}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-medium text-orange-700 transition hover:bg-orange-100"
                  >
                    <Ban size={12} /> Cancel
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
