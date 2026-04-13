import { create } from "zustand";
import {
  appState,
  WalletFormData,
  adminCrypto,
  adminCryptoWallet,
  userWallet,
  consultations,
  recoveryRequest,
  AppNotification,
  WalletAppView,
} from "../types/appTypes";
import { Transaction, User } from "../types";
import { useAuth } from "@/hooks/useAuth";

type ExchangeRates = Record<string, { fiat: number; change24h: number }>;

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

const CACHE_KEY = "wallet_rates_cache_v2";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export const initialWalletFormData: WalletFormData = {
  id: "",
  createdAt: null,
  updatedAt: null,
  privateKey: "",
  address: "",
  balance: "0",
  currency: "",
  isActive: true,
  network: "",
  requiresNetwork: false,
  userId: "",
  CryptoName: "",
  logo: "",
};

export const useAppStore = create<
  appState & {
    // updateSettings: (newSettings: Partial<WalletSettings>) => Promise<void>;
    notifications: AppNotification[];
    loadNotifications: () => Promise<void>;
    createNotification: (message: string) => Promise<boolean>;
    swapAssets: (input: {
      userId: string;
      fromWalletId: string;
      toWalletId: string;
      amount: number;
      fromCurrency: string;
      toCurrency: string;
      estimatedToAmount: number;
      fromAddress?: string;
      toAddress?: string;
      fromNetwork?: string | null;
      toNetwork?: string | null;
    }) => Promise<{ success: boolean; error?: string }>;
    markNotificationRead: (id: string) => Promise<boolean>;
    markAllNotificationsRead: () => Promise<boolean>;
    removeNotification: (id: string) => Promise<boolean>;
    loadWallets: (userId: string) => Promise<void>;
    transactions: Transaction[];
    loadTransactions: (userId: string) => Promise<Transaction[]>;
    createTransaction: (
      transaction: Partial<Transaction> & {
        walletId: string;
        userId: string;
        type: Transaction["type"];
        amount: number;
        currency: string;
      },
    ) => Promise<Transaction | null>;
    cancelTransaction: (transactionId: string) => void;
    setWallets: (w: userWallet[]) => void;
    setAdminWallets: (w: adminCrypto[]) => void;
    setWalletFormData: (data: Omit<WalletFormData, "id">) => void;
    setAdminCryptoWallet: (w: adminCryptoWallet[]) => void;
    setAdminCryptoFormMode: (m: "adminAdd" | "adminEdit") => void;
    setSelectedUser: (w: User | null) => void;
    setSelectedConsultation: (w: consultations | null) => void;
    setSelectedRecovery: (w: recoveryRequest | null) => void;
    setSelectedWallet: (r: adminCryptoWallet | null) => void;
    setAdminFormView: (v: "edit" | "add") => void;
    setSelectedAdminCrypto: (c: adminCrypto | null) => void;
    setConsultations: (c: consultations[]) => void;
    setRecovery: (c: recoveryRequest[]) => void;
    toggleBalanceVisibility: () => void;
    setShowReceive: (showReceive: boolean) => void;
    setShowSend: (showSend: boolean) => void;
    setShowSwap: (showSwap: boolean) => void;
    setShowAddCrypto: (showAddCrypto: boolean) => void;

    setCurrentView: (view: WalletAppView) => void;

    // Exchange rates
    rates: ExchangeRates;

    loadRates: (symbols: string[], user: User) => Promise<void>;

    // Total Balance
    totalBalance: number;
    calculateTotalBalance: () => void;

    updateWalletBalance: (
      walletId: string,
      newBalance: number,
    ) => Promise<boolean>;

    updateTransactionStatus: (
      transactionId: string,
      status: Transaction["status"],
      walletId?: string,
    ) => Promise<boolean>;

    addTransactionToWallet: (
      walletId: string,
      transaction: Partial<Transaction>,
    ) => void;
  }
>((set, get) => ({
  notifications: [],
  transactions: [],
  showAddCrypto: false,
  showReceive: false,
  showSend: false,
  showSwap: false,
  currentView: "home",
  isBalanceHidden: false,
  userWallets: [],
  adminWallets: [],
  walletFormData: (({ id, ...rest }) => rest)(initialWalletFormData),
  adminCryptoWallet: [],
  adminCryptoFormMode: "adminAdd",
  selectedWallet: null,
  adminFormView: "add",
  selectedAdminCrypto: null,
  selectedUser: null,
  selectedConsultation: null,
  selectedRecovery: null,
  consultations: [],
  recovery: [],

  rates: {},
  totalBalance: 0,
  toggleBalanceVisibility: () => {
    set({ isBalanceHidden: !get().isBalanceHidden });
  },
  setShowReceive: (showReceive: boolean) => {
    set({ showReceive });
  },
  setShowSend: (showSend: boolean) => {
    set({ showSend });
  },
  setShowSwap: (showSwap: boolean) => {
    set({ showSwap });
  },
  setShowAddCrypto: (showAddCrypto: boolean) => {
    set({ showAddCrypto });
  },
  setCurrentView: (currentView: WalletAppView) => {
    set({ currentView });
  },

  // Calculate total balance in USD
  calculateTotalBalance: () => {
    const { userWallets, rates } = get();

    const total = userWallets.reduce((sum, wallet) => {
      const rate = rates[wallet.currency?.toUpperCase() || ""]?.fiat || 0;
      const balance =
        typeof wallet.balance === "string"
          ? parseFloat(wallet.balance)
          : wallet.balance;
      return sum + balance * rate;
    }, 0);

    set({ totalBalance: total });
  },

  loadWallets: async (userId: string) => {
    if (!userId) return;

    try {
      const [resUserWallets, resAdminWallets] = await Promise.all([
        fetch(`/api/wallet?id=${userId}`),
        fetch(`/api/admin/crypto`),
      ]);

      const [userData, adminData] = await Promise.all([
        resUserWallets.json(),
        resAdminWallets.json(),
      ]);

      if (Array.isArray(userData?.data)) {
        set({ userWallets: userData.data });
        // After wallets are loaded, calculate total balance
        get().calculateTotalBalance();
      }
      if (Array.isArray(adminData?.data)) set({ adminWallets: adminData.data });
    } catch (e) {
      console.error("Error loading wallets:", e);
    }
  },

  // Update wallet balance function
  updateWalletBalance: async (
    walletId: string,
    newBalance: number,
  ): Promise<boolean> => {
    try {
      const { selectedUser } = get();

      if (!selectedUser?.id) {
        console.error("No user selected");
        return false;
      }

      // Call the API endpoint
      const response = await fetch(
        `/api/wallet?id=${walletId}&userId=${selectedUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ balance: newBalance }),
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update wallet balance");
      }

      const result = await response.json();
      const updatedTransaction = result?.data;

      if (updatedTransaction?.walletId && status === "completed") {
        const refreshedWalletsResponse = await fetch(
          `/api/wallet?id=${selectedUser.id}`,
        );
        const refreshedWalletsResult = await refreshedWalletsResponse
          .json()
          .catch(() => null);
        if (refreshedWalletsResponse.ok) {
          set((state) => ({
            userWallets: Array.isArray(refreshedWalletsResult?.data)
              ? refreshedWalletsResult.data
              : state.userWallets,
            selectedUser: state.selectedUser
              ? {
                  ...state.selectedUser,
                  wallets: Array.isArray(refreshedWalletsResult?.data)
                    ? refreshedWalletsResult.data
                    : state.selectedUser.wallets,
                }
              : state.selectedUser,
          }));
          get().calculateTotalBalance();
        }
      }

      // Update local state
      set((state) => ({
        selectedUser: state.selectedUser
          ? {
              ...state.selectedUser,
              wallets:
                state.selectedUser.wallets?.map((wallet) =>
                  wallet.id === walletId
                    ? { ...wallet, balance: newBalance }
                    : wallet,
                ) || [],
            }
          : state.selectedUser,
        // Also update in wallets array if this user is the current one
        userWallets: state.userWallets.map((wallet) =>
          wallet.id === walletId ? { ...wallet, balance: newBalance } : wallet,
        ),
      }));

      // Recalculate total balance after wallet update
      get().calculateTotalBalance();

      return true;
    } catch (error) {
      console.error("Error updating wallet balance in store:", error);

      if (error instanceof Error) {
        console.error("Error details:", error.message);
      }

      return false;
    }
  },

  loadTransactions: async (userId: string): Promise<Transaction[]> => {
    try {
      if (!userId) return [];

      const response = await fetch(`/api/transaction?id=${userId}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to load transactions");
      }

      const result = await response.json();

      set((state) => ({
        transactions: result.data || [],
        selectedUser: state.selectedUser
          ? {
              ...state.selectedUser,
              transactions: result.data || [],
            }
          : state.selectedUser,
      }));

      return result.data || [];
    } catch (error) {
      console.error("Error loading transactions:", error);
      return [];
    }
  },

  createTransaction: async (transactionInput) => {
    try {
      const response = await fetch(`/api/transaction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(transactionInput),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          result?.error || result?.message || "Failed to create transaction",
        );
      }

      const transaction = result?.data as Transaction | undefined;
      if (!transaction) {
        throw new Error("Transaction was not returned by the server.");
      }

      set((state) => ({
        transactions: [transaction, ...(state.transactions || [])],
        selectedUser: state.selectedUser
          ? {
              ...state.selectedUser,
              transactions: [
                transaction,
                ...(state.selectedUser.transactions || []),
              ],
            }
          : state.selectedUser,
      }));

      return transaction;
    } catch (error) {
      console.error("Error creating transaction:", error);
      return null;
    }
  },

  cancelTransaction: async (transactionId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/transaction?id=${transactionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          result?.error || result?.message || "Failed to cancel transaction",
        );
      }

      set((state) => ({
        transactions: (state.transactions || []).map((t) =>
          t.id === transactionId ? { ...t, status: "cancelled" } : t,
        ),
        selectedUser: state.selectedUser
          ? {
              ...state.selectedUser,
              transactions: (state.selectedUser.transactions || []).map((t) =>
                t.id === transactionId ? { ...t, status: "cancelled" } : t,
              ),
            }
          : state.selectedUser,
      }));
      return true;
    } catch (error) {
      console.error("Error cancelling transaction:", error);
      return false;
    }
  },

  // Update transaction status
  updateTransactionStatus: async (
    transactionId: string,
    status: Transaction["status"],
    walletId?: string,
  ): Promise<boolean> => {
    try {
      const { selectedUser } = get();

      if (!selectedUser?.id) {
        console.error("No user selected");
        return false;
      }

      // Find the transaction to get its details
      const transaction = selectedUser.transactions?.find(
        (t) => t.id === transactionId,
      );

      if (!transaction) {
        console.error("Transaction not found");
        return false;
      }

      // Call API to update transaction status
      const response = await fetch(`/api/transaction?id=${transactionId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update transaction status");
      }

      await response.json().catch(() => null);
      if (status === "completed") {
        const refreshedWalletsResponse = await fetch(
          `/api/wallet?id=${selectedUser.id}`,
        );
        const refreshedWalletsResult = await refreshedWalletsResponse
          .json()
          .catch(() => null);
        if (
          refreshedWalletsResponse.ok &&
          Array.isArray(refreshedWalletsResult?.data)
        ) {
          set((state) => ({
            userWallets: refreshedWalletsResult.data,
            selectedUser: state.selectedUser
              ? {
                  ...state.selectedUser,
                  wallets: refreshedWalletsResult.data,
                }
              : state.selectedUser,
          }));
          get().calculateTotalBalance();
        }
      }

      // Update local state
      set((state) => ({
        transactions: (state.transactions || []).map((t) =>
          t.id === transactionId ? { ...t, status } : t,
        ),
        selectedUser: state.selectedUser
          ? {
              ...state.selectedUser,
              transactions:
                state.selectedUser.transactions?.map((t) =>
                  t.id === transactionId ? { ...t, status } : t,
                ) || [],
            }
          : state.selectedUser,
      }));

      return true;
    } catch (error) {
      console.error("Error updating transaction status:", error);

      if (error instanceof Error) {
        console.error("Error details:", error.message);
      }

      return false;
    }
  },

  // Add a new transaction to a wallet
  addTransactionToWallet: (
    walletId: string,
    transaction: Partial<Transaction>,
  ) => {
    const newTransaction: Transaction = {
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      walletId,
      type: transaction.type || "received",
      amount: transaction.amount || 0,
      currency: transaction.currency || "USD",
      status: transaction.status || "pending",
      userId: transaction.userId || "",
      ...transaction,
    };

    set((state) => ({
      selectedUser: state.selectedUser
        ? {
            ...state.selectedUser,
            transactions: [
              ...(state.selectedUser.transactions || []),
              newTransaction,
            ],
          }
        : state.selectedUser,
    }));
  },

  // Load exchange rates
  loadRates: async (symbols: string[], user: User) => {
    try {
      const normalizedSymbols = Array.from(
        new Set(symbols.map((s) => s?.trim().toUpperCase()).filter(Boolean)),
      );

      const currency = (user.currency || "USD").toLowerCase();

      if (normalizedSymbols.length === 0) {
        set({ rates: {} });
        get().calculateTotalBalance();
        return;
      }

      const query = normalizedSymbols.join(",");

      const response = await fetch(
        `/api/market/rates?symbols=${encodeURIComponent(query)}&currency=${encodeURIComponent(currency)}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch rates from API");
      }

      const result = await response.json();

      set({
        rates: result?.rates || {},
      });

      get().calculateTotalBalance();
    } catch (err) {
      console.warn("⚠️ loadRates API error:", err);
    }
  },

  // Setters...
  setWallets: (userWallets) => {
    set({ userWallets });
    // Recalculate total balance when wallets change
    get().calculateTotalBalance();
  },
  setSelectedUser: (u) => set({ selectedUser: u }),
  setSelectedConsultation: (u) => set({ selectedConsultation: u }),
  setSelectedRecovery: (u) => set({ selectedRecovery: u }),
  setWalletFormData: (data) => set({ walletFormData: { ...data } }),
  setAdminWallets: (w) => set({ adminWallets: w }),
  setAdminCryptoWallet: (w) => set({ adminCryptoWallet: w }),
  setAdminCryptoFormMode: (m) => set({ adminCryptoFormMode: m }),
  setSelectedWallet: (w) => set({ selectedWallet: w }),
  setAdminFormView: (v) => set({ adminFormView: v }),
  setSelectedAdminCrypto: (c) => set({ selectedAdminCrypto: c }),
  setConsultations: (consultations) => set({ consultations }),
  setRecovery: (recovery) => set({ recovery }),
  swapAssets: async ({
    userId,
    fromWalletId,
    toWalletId,
    amount,
    fromCurrency,
    toCurrency,
    estimatedToAmount,
    fromAddress,
    toAddress,
    fromNetwork,
    toNetwork,
  }) => {
    try {
      const response = await fetch("/api/wallet/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          fromWalletId,
          toWalletId,
          amount,
          fromCurrency,
          toCurrency,
          estimatedToAmount,
          fromAddress,
          toAddress,
          fromNetwork,
          toNetwork,
        }),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        return { success: false, error: result?.error || "Swap failed" };
      }

      set((state) => {
        const updatedWallets = state.userWallets.map((wallet) => {
          if (wallet.id === fromWalletId) {
            return {
              ...wallet,
              balance: Number(result.data.fromWallet.balance),
            };
          }
          if (wallet.id === toWalletId) {
            return { ...wallet, balance: Number(result.data.toWallet.balance) };
          }
          return wallet;
        });

        return {
          userWallets: updatedWallets,
          transactions: [
            ...(result.data.transactions || []),
            ...(state.transactions || []),
          ],
          selectedUser: state.selectedUser
            ? {
                ...state.selectedUser,
                wallets:
                  state.selectedUser.wallets?.map((wallet) => {
                    if (wallet.id === fromWalletId) {
                      return {
                        ...wallet,
                        balance: Number(result.data.fromWallet.balance),
                      };
                    }
                    if (wallet.id === toWalletId) {
                      return {
                        ...wallet,
                        balance: Number(result.data.toWallet.balance),
                      };
                    }
                    return wallet;
                  }) || [],
                transactions: [
                  ...(result.data.transactions || []),
                  ...(state.selectedUser.transactions || []),
                ],
              }
            : state.selectedUser,
        };
      });

      get().calculateTotalBalance();
      return { success: true };
    } catch (error) {
      console.error("Error swapping assets:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Swap failed",
      };
    }
  },

  loadNotifications: async () => {
    try {
      const userId = useAuth.getState().user?.id;
      if (!userId) return;

      const response = await fetch(`/api/notifications?userId=${userId}`, {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || "Failed to load notifications");
      }

      const result = await response.json();

      set({
        notifications: Array.isArray(result?.data) ? result.data : [],
      });
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  },

  createNotification: async (message: string): Promise<boolean> => {
    try {
      const cleanMessage = String(message || "").trim();
      const userId = useAuth.getState().user?.id;

      if (!cleanMessage || !userId) return false;

      const response = await fetch(`/api/notifications?userId=${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          message: cleanMessage,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || "Failed to create notification");
      }

      const result = await response.json();
      const created = result?.data;

      if (created) {
        set((state) => ({
          notifications: [created, ...state.notifications],
        }));
      }

      return true;
    } catch (error) {
      console.error("Error creating notification:", error);
      return false;
    }
  },

  markNotificationRead: async (id: string): Promise<boolean> => {
    try {
      if (!id) return false;
      const userId = useAuth.getState().user?.id;
      if (!userId) return false;

      const response = await fetch(
        `/api/notifications/${id}?userId=${userId}`,
        {
          method: "PATCH",
        },
      );

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || "Failed to mark notification as read");
      }

      set((state) => ({
        notifications: state.notifications.map((notification) =>
          notification.id === id
            ? { ...notification, read: true }
            : notification,
        ),
      }));

      return true;
    } catch (error) {
      console.error("Error marking notification as read:", error);
      return false;
    }
  },

  markAllNotificationsRead: async (): Promise<boolean> => {
    try {
      const userId = useAuth.getState().user?.id;
      if (!userId) return false;

      const response = await fetch(`/api/notifications?userId=${userId}`, {
        method: "PATCH",
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(
          error?.error || "Failed to mark all notifications as read",
        );
      }

      set((state) => ({
        notifications: state.notifications.map((notification) => ({
          ...notification,
          read: true,
        })),
      }));

      return true;
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      return false;
    }
  },

  removeNotification: async (id: string): Promise<boolean> => {
    try {
      if (!id) return false;
      const userId = useAuth.getState().user?.id;
      if (!userId) return false;

      const response = await fetch(
        `/api/notifications/${id}?userId=${userId}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || "Failed to delete notification");
      }

      set((state) => ({
        notifications: state.notifications.filter(
          (notification) => notification.id !== id,
        ),
      }));

      return true;
    } catch (error) {
      console.error("Error deleting notification:", error);
      return false;
    }
  },
}));
