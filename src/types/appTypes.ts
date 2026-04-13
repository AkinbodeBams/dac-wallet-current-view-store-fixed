import { ReactNode } from "react";
import { User } from "../types";

export type WalletAppView = "home" | "wallet" | "market" | "settings";

export type appState = {
  userWallets: userWallet[];
  walletFormData: Omit<WalletFormData, "id">;
  adminWallets: adminCrypto[];
  adminCryptoWallet: adminCryptoWallet[];
  adminCryptoFormMode: "adminAdd" | "adminEdit";
  selectedWallet: adminCryptoWallet | null;
  adminFormView: "edit" | "add";
  selectedAdminCrypto: adminCrypto | null;
  selectedUser: User | null;
  selectedConsultation: consultations | null;
  selectedRecovery: recoveryRequest | null;
  consultations: consultations[];
  recovery: recoveryRequest[];
  isBalanceHidden: boolean;
  showSend: boolean;
  showReceive: boolean;
  showAddCrypto: boolean;
  showSwap: boolean;
  currentView: WalletAppView;
};

export type appContextValue = appState & {
  setWalletFormData: (data: Omit<WalletFormData, "id">) => void;
  setAdminCryptoFormMode: (view: "adminAdd" | "adminEdit") => void;
  setWallets: (walletData: userWallet[]) => void;
  setAdminWallets: (walletData: adminCrypto) => void;
  setAdminCryptoWallet: (walletData: adminCryptoWallet[]) => void;
  setSelectedWallet: (wallet: adminCryptoWallet | null) => void;
  setSelectedUser: (user: User | null) => void;
  setAdminFormView: (view: "edit" | "add") => void;
  setSelectedAdminCrypto: (crypto: adminCrypto) => void;
};

export type appContextProviderProps = {
  children: ReactNode;
};

export type WalletFormData = {
  id: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  CryptoName: string;
  logo: string | null;
  userId: string | null;
  address: string;
  currency: string;
  network: string;
  privateKey: string | null;
  balance: string | null;
  isActive: boolean | null;
  requiresNetwork: boolean | null;
};

export interface Network {
  id: string;
  name: string;
  symbol: string;
  chainId?: string;
}

export type reducerAction = {
  type: string;
  payload: any;
};

export type adminCrypto = {
  id: string;
  name: string;
  identifier: string;
  logo: string | null;
  networks: Network[];
  currency: string;
  color: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  wallets: adminCryptoWallet[];
};

export type adminCryptoWallet = {
  id: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  address: string;
  network: string;
  balance: number;
  requiresNetwork: boolean;
  adminCryptoId: string;
};

export interface Network {
  id: string;
  name: string;
  symbol: string;
  chainId?: string;
}

export interface userWallet {
  id: string;
  cryptoName: string;
  logo: string | null;
  userId: string | null;
  address: string;
  currency: string;
  network: string;
  privateKey: string | null;
  balance: number;
  isActive: boolean;
  requiresNetwork: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface consultations {
  createdAt: Date;
  id: string;
  name: string;
  email: string;
  phone: string;
  description: string;
  status: "finished" | "pending" | "answered" | "unanswered" | "canceled";
}
export interface recoveryRequest {
  createdAt: Date;
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  type: string;
  estimatedAmount: string;
  description: string;
  status: "finished" | "pending" | "answered" | "unanswered" | "canceled";
}
export type AppNotification = {
  id: string;
  message: string;
  read: boolean;
  timestamp: string | Date;
};
