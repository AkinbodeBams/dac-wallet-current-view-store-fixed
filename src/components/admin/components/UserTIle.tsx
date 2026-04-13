"use client";

import { useAppStore } from "@/store/useApp";
import { Wallet, Transaction } from "@/types";
import {
  PencilIcon,
  CheckIcon,
  XIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertCircleIcon,
} from "lucide-react";
import { useState } from "react";

// Define a proper loading/empty state component
function LoadingState() {
  return (
    <div className="animate-pulse p-5">
      <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
      {[...Array(2)].map((_, i) => (
        <div key={i} className="h-16 bg-gray-200 rounded mb-2"></div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="p-5 text-center text-gray-500">
      <div className="mb-2">👤</div>
      <p>No user selected</p>
      <p className="text-sm">Select a user to view their information</p>
    </div>
  );
}

// Pending Transaction Component
function PendingTransactionCard({
  transaction,
  onApprove,
  onReject,
}: {
  transaction: Transaction;
  onApprove: (transaction: Transaction) => Promise<void>;
  onReject: (transactionId: string) => Promise<void>;
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  const handleApprove = async () => {
    setIsProcessing(true);
    setAction("approve");
    try {
      await onApprove(transaction);
    } finally {
      setIsProcessing(false);
      setAction(null);
    }
  };

  const handleReject = async () => {
    setIsProcessing(true);
    setAction("reject");
    try {
      await onReject(transaction.id as string);
    } finally {
      setIsProcessing(false);
      setAction(null);
    }
  };

  const isCredit = transaction.type === "received" || transaction.amount > 0;
  const transactionType =
    transaction.type === "received" ? "Deposit" : "Withdrawal";

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-2">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <ClockIcon className="w-4 h-4 text-amber-600" />
            <span className="text-sm font-medium text-amber-800">
              {transactionType} - Pending Approval
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-600">Amount:</span>
              <span
                className={`ml-1 font-semibold ${isCredit ? "text-green-600" : "text-red-600"}`}
              >
                {isCredit ? "+" : "-"}
                {Math.abs(transaction.amount).toFixed(4)} {transaction.currency}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Date:</span>
              <span className="ml-1">
                {new Date(transaction.createdAt as Date).toLocaleDateString()}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-gray-600">Transaction ID:</span>
              <span className="ml-1 text-gray-800 font-mono text-xs">
                {transaction.id?.slice(0, 8)}...
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 ml-3">
          <button
            onClick={handleApprove}
            disabled={isProcessing}
            className={`flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium
              ${
                isProcessing && action === "approve"
                  ? "bg-green-100 text-green-700"
                  : "bg-green-600 text-white hover:bg-green-700"
              } disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
          >
            {isProcessing && action === "approve" ? (
              <>
                <div className="w-3 h-3 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Approving...</span>
              </>
            ) : (
              <>
                <CheckCircleIcon className="w-4 h-4" />
                <span>Approve</span>
              </>
            )}
          </button>

          <button
            onClick={handleReject}
            disabled={isProcessing}
            className={`flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium
              ${
                isProcessing && action === "reject"
                  ? "bg-red-100 text-red-700"
                  : "bg-red-100 text-red-600 hover:bg-red-200"
              } disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
          >
            {isProcessing && action === "reject" ? (
              <>
                <div className="w-3 h-3 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Rejecting...</span>
              </>
            ) : (
              <>
                <XIcon className="w-4 h-4" />
                <span>Reject</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Extract wallet component for better reusability
function WalletCard({ wallet }: { wallet: Wallet }) {
  const { updateWalletBalance, selectedUser, updateTransactionStatus } =
    useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editBalance, setEditBalance] = useState(wallet.balance.toString());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Safe access to transactions with optional chaining
  const transactions =
    selectedUser?.transactions?.filter((t) => t.walletId === wallet.id) || [];

  const pendingTransactions = transactions.filter(
    (t) => t.status === "pending",
  );
  const hasPendingTransactions = pendingTransactions.length > 0;

  const formatBalance = (balance: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 8,
    }).format(balance);
  };

  const handleSave = async () => {
    const newBalance = parseFloat(editBalance);

    if (isNaN(newBalance) || newBalance < 0) {
      alert("Please enter a valid positive number");
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await updateWalletBalance(wallet.id, newBalance);

      if (success) {
        setIsEditing(false);
        console.log("Balance updated successfully!");
      } else {
        throw new Error("Failed to update balance");
      }
    } catch (error) {
      console.error("Failed to update balance:", error);
      setEditBalance(wallet.balance.toString());
      alert(
        error instanceof Error ? error.message : "Failed to update balance",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveTransaction = async (transaction: Transaction) => {
    try {
      // First, update the transaction status to "completed"
      const transactionSuccess = await updateTransactionStatus(
        transaction.id as string,
        "completed",
        wallet.id,
      );

      if (transactionSuccess) {
        console.log(`Transaction ${transaction.id} approved successfully`);

        // The wallet balance will be updated automatically in the updateTransactionStatus function
        // because we're passing wallet.id and it handles the balance update for completed transactions
      } else {
        throw new Error("Failed to update transaction status");
      }
    } catch (error) {
      console.error("Failed to approve transaction:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to approve transaction",
      );
    }
  };

  const handleRejectTransaction = async (transactionId: string) => {
    try {
      const success = await updateTransactionStatus(
        transactionId,
        "failed",
        wallet.id,
      );

      if (success) {
        console.log(`Transaction ${transactionId} rejected successfully`);
      } else {
        throw new Error("Failed to reject transaction");
      }
    } catch (error) {
      console.error("Failed to reject transaction:", error);
      alert(
        error instanceof Error ? error.message : "Failed to reject transaction",
      );
    }
  };

  const handleCancel = () => {
    setEditBalance(wallet.balance.toString());
    setIsEditing(false);
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setEditBalance(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isSubmitting) {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mr-3">
            <span className="text-sm font-bold text-blue-700">
              {wallet.currency?.slice(0, 2).toUpperCase() || "??"}
            </span>
          </div>
          <div>
            <span className="font-semibold text-gray-800">
              {wallet.currency || "Unknown Currency"}
            </span>
            <div className="text-xs text-gray-500 mt-0.5">
              ID: {wallet.id?.slice(0, 8) || "N/A"}...
            </div>
          </div>
        </div>

        <div className="text-lg font-semibold flex flex-col items-end space-y-2">
          <div className="flex items-center space-x-2">
            {isEditing ? (
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={editBalance}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  className="w-32 p-2 border border-gray-300 rounded-lg text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="0.00"
                  autoFocus
                  disabled={isSubmitting}
                />
                <div className="flex space-x-1">
                  <button
                    onClick={handleSave}
                    disabled={
                      isSubmitting ||
                      editBalance === "" ||
                      isNaN(parseFloat(editBalance))
                    }
                    className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Save changes"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <CheckIcon className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={isSubmitting}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                    title="Cancel"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <span className="min-w-[100px] text-right text-gray-800">
                  {formatBalance(wallet.balance || 0)}
                </span>
                <button
                  onClick={handleEditClick}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit balance"
                >
                  <PencilIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mb-3">
        <div className="text-sm text-gray-600 font-mono break-all bg-gray-50 p-3 rounded-lg text-xs border border-gray-200">
          {wallet.address || "No address available"}
        </div>
      </div>

      {/* Pending Transactions Section */}
      {hasPendingTransactions && (
        <div className="mt-4 pt-4 border-t border-amber-100">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircleIcon className="w-4 h-4 text-amber-600" />
            <h4 className="text-sm font-semibold text-amber-800">
              Pending Transactions ({pendingTransactions.length})
            </h4>
          </div>

          <div className="space-y-2">
            {pendingTransactions.map((transaction) => (
              <PendingTransactionCard
                key={transaction.id}
                transaction={transaction}
                onApprove={() => handleApproveTransaction(transaction)}
                onReject={handleRejectTransaction}
              />
            ))}
          </div>
        </div>
      )}

      {/* No Pending Transactions */}
      {transactions.length > 0 && !hasPendingTransactions && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircleIcon className="w-4 h-4" />
            <span className="text-sm">No pending transactions</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Main component
export default function UserCryptoTile() {
  const { selectedUser, setSelectedUser } = useAppStore();

  const [showVerifyStatus, setShowVerifyStatus] = useState(true);
  const [verificationStatus, setVerificationStatus] = useState<
    "unset" | "pending" | "verified" | "canceled" | undefined
  >(undefined);
  const [isSubmittingVerification, setIsSubmittingVerification] =
    useState(false);

  // Handle empty/no user selected state
  if (!selectedUser) {
    return <EmptyState />;
  }

  // Safe access with optional chaining
  const wallets = selectedUser?.wallets || [];
  const hasWallets = wallets.length > 0;

  // Calculate total balance safely
  const totalBalance = hasWallets
    ? wallets.reduce((sum, w) => sum + (w.balance || 0), 0)
    : 0;

  // Count total pending transactions
  const totalPendingTransactions =
    selectedUser?.transactions?.filter((t) => t.status === "pending").length ||
    0;

  function handleUpdateVerification() {
    setShowVerifyStatus(false);
  }

  async function handleSubmitVerification() {
    if (!verificationStatus) {
      alert("Please select a verification status");
      return;
    }

    try {
      setIsSubmittingVerification(true);

      const formData = new FormData();
      formData.append("userId", selectedUser?.id as string);
      formData.append("kycStatus", verificationStatus);

      const res = await fetch("/api/admin/update-verification", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to update verification status");
      }
      const newSelectedUser: any = {
        ...selectedUser,
        kycStatus: verificationStatus,
      };
      setSelectedUser(newSelectedUser);
      setShowVerifyStatus(true);
      setVerificationStatus(undefined);
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error ? error.message : "Verification update failed",
      );
    } finally {
      setIsSubmittingVerification(false);
    }
  }

  return (
    <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 border-b border-gray-200">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-gray-800 mb-1">
              User Information
            </h1>
            <p className="text-sm text-gray-600">
              Crypto wallet details and user profile
            </p>
          </div>
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2 mb-2">
              <div className="bg-white rounded-full w-10 h-10 flex items-center justify-center border border-gray-200">
                <span className="text-lg">👤</span>
              </div>
              {totalPendingTransactions > 0 && (
                <div className="relative">
                  <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                    {totalPendingTransactions}
                  </div>
                </div>
              )}
            </div>
            <div className="text-xs text-gray-600">
              {wallets.length} wallet{wallets.length !== 1 ? "s" : ""}
            </div>
          </div>
        </div>
      </div>

      {/* User Info Section */}
      <div className="p-5 space-y-4">
        {showVerifyStatus ? (
          <div className="flex flex-row justify-between">
            <h1>
              Verification Status:{" "}
              <span className="text-blue-500 capitalize">
                {selectedUser.kycStatus}
              </span>
            </h1>
            <button
              onClick={handleUpdateVerification}
              type="button"
              className="p-2 bg-red-500 rounded-lg text-white hover:text-red-500 hover:bg-gray-300 transition-all duration-700"
            >
              Update Verification
            </button>
          </div>
        ) : (
          <>
            <div className="bg-gray-200 p-2 flex flex-col space-y-2">
              <h1>Update Verification Status </h1>
              <select
                value={verificationStatus}
                onChange={(e) =>
                  setVerificationStatus(
                    e.target.value as
                      | "unset"
                      | "pending"
                      | "verified"
                      | "canceled"
                      | undefined,
                  )
                }
                className="p-2 rounded-lg"
              >
                <option value="">Select an Option</option>
                <option value="unset">Unset</option>
                <option value="verified">Verified</option>
                <option value="canceled">Canceled</option>
                <option value="pending">Pending</option>
              </select>

              <div className="flex flex-row-reverse">
                <div className="flex flex-row space-x-3">
                  <button
                    onClick={() => setShowVerifyStatus(true)}
                    className="bg-red-800 hover:bg-red-500 duration-500 delay-500 transition-all p-2 rounded-xl text-white "
                  >
                    Cancel
                  </button>
                  <button
                    className="bg-green-800 hover:bg-green-500 duration-500 delay-500 transition-all p-2 rounded-xl text-white "
                    onClick={handleSubmitVerification}
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </label>
            <div className="text-gray-800 font-medium flex items-center">
              <span className="mr-2">📧</span>
              {selectedUser.email || "No email provided"}
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Username
            </label>
            <div className="text-gray-800 font-medium flex items-center">
              <span className="mr-2">👤</span>@
              {selectedUser.name || "No username"}
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 py-3 bg-white rounded-lg border border-gray-200 px-4">
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Total Wallets</div>
            <div className="text-lg font-semibold text-gray-800">
              {wallets.length}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Total Balance</div>
            <div className="text-lg font-semibold text-gray-800">
              {/* {totalBalance.toFixed(4)} USD */}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">
              Active Transactions
            </div>
            <div className="text-lg font-semibold text-gray-800">
              {selectedUser?.transactions?.filter(
                (t) => t.status === "completed",
              ).length || 0}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Pending</div>
            <div
              className={`text-lg font-semibold ${totalPendingTransactions > 0 ? "text-amber-600" : "text-green-600"}`}
            >
              {totalPendingTransactions}
            </div>
          </div>
        </div>

        {/* Wallets Section */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Active Wallets
              </h2>
              <p className="text-sm text-gray-600">
                {hasWallets
                  ? `${wallets.length} wallet${wallets.length > 1 ? "s" : ""} found`
                  : "No wallets available"}
              </p>
            </div>
            {hasWallets && (
              <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                {wallets.length} Total
              </div>
            )}
          </div>

          {hasWallets ? (
            <div className="space-y-3">
              {wallets.map((wallet) => (
                <WalletCard key={wallet.id} wallet={wallet} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <div className="text-gray-400 mb-2">💳</div>
              <p className="text-gray-500 font-medium">No active wallets</p>
              <p className="text-sm text-gray-400 mt-1">
                This user hasn&apos;t added any crypto wallets yet
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Stats */}
      {hasWallets && (
        <div className="bg-gray-50 px-5 py-3 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm">
            <div className="text-gray-600">
              Click the <PencilIcon className="w-3 h-3 inline mx-1" /> icon to
              edit individual wallet balances
            </div>
            <div className="text-gray-600">
              Last updated:{" "}
              <span className="font-medium">
                {new Date().toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
