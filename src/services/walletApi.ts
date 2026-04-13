import type { Transaction, UserAsset } from "../app/lib/data";
import type {
  ReceiveCryptoPayload,
  SendCryptoPayload,
  SwapCryptoPayload,
  WalletSettings,
  WalletSnapshot,
} from "@/types/wallet";
import { useAuth } from "@/hooks/useAuth";

async function apiRequest<T>(input: string, init?: RequestInit): Promise<T> {
  const token = useAuth.getState().token;

  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Wallet request failed");
  }

  return data as T;
}

export const walletApi = {
  getWalletSnapshot(): Promise<WalletSnapshot<UserAsset, Transaction>> {
    return apiRequest("/api/wallet/snapshot", { method: "GET" });
  },

  addAsset(cryptoId: string): Promise<WalletSnapshot<UserAsset, Transaction>> {
    return apiRequest("/api/wallet/assets", {
      method: "POST",
      body: JSON.stringify({ cryptoId }),
    });
  },

  async generateAddress(cryptoId: string): Promise<string> {
    const response = await apiRequest<{ address: string }>(
      "/api/wallet/address",
      {
        method: "POST",
        body: JSON.stringify({ cryptoId }),
      },
    );
    return response.address;
  },

  sendCrypto(
    payload: SendCryptoPayload,
  ): Promise<WalletSnapshot<UserAsset, Transaction>> {
    return apiRequest("/api/wallet/send", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  receiveCrypto(
    payload: ReceiveCryptoPayload,
  ): Promise<WalletSnapshot<UserAsset, Transaction>> {
    return apiRequest("/api/wallet/receive", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  swapCrypto(
    payload: SwapCryptoPayload & { userId: string; estimatedToAmount?: number; fromCurrency?: string; toCurrency?: string },
  ): Promise<{ success: boolean; data: unknown }> {
    return apiRequest("/api/wallet/swap", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateSettings(
    payload: Partial<WalletSettings>,
  ): Promise<WalletSnapshot<UserAsset, Transaction>> {
    return apiRequest("/api/wallet/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
};
