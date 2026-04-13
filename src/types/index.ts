// types/index.ts
export interface User {
  name?: string;
  id: string;
  email: string;
  createdAt?: Date;
  avatar?: string;
  isVerified?: boolean;
  kycStatus: "unset" | "pending" | "verified" | "canceled";
  twoFactorEnabled: boolean;
  updatedAt?: Date;
  role?: "user" | "admin";
  isActive?: boolean;
  wallets?: Wallet[];
  transactions?: Transaction[];
  country?: string;
  idType?: string;
  currency: string;
  settings?: UserSettings;
}

export type UserSettings = {
  currency: string;
  country: string;
  twoFactorEnabled: boolean;
  kycVerified: boolean;
  recoveryPhrase?: string;
  recoveryPhraseConfirmed?: boolean;
};

// export interface Transaction {
//   id: string;
//   userId: string;
//   walletId: string;
//   type: string;
//   amount: number;
//   currency: string;
//   toAddress: string;
//   fromAddress: string;
//   status: string;
//   fee?: number;
//   note: string;
// }

export interface Wallet {
  id: string;
  CryptoName: string;
  address: string;
  balance: number;
  currency: string;
  isActive: boolean;
  logo: string | null;
  network: string;
  privateKey: string | null; // Encrypted in production
  requiresNetwork: boolean;
  userId: string;
}

export interface Transaction {
  id?: string;
  userId: string;
  walletId: string;
  type: "sent" | "received" | "swap" | "fee";
  amount: number;
  currency: string;
  toAddress?: string;
  fromAddress?: string;
  status: "pending" | "completed" | "failed" | "cancelled";
  hash?: string;
  fee?: number;
  note?: string;
  metadata?: any;
  confirmedAt?: Date;

  createdAt?: Date;
}

export interface CryptoCurrency {
  symbol: string;
  name: string;
  balance: number;
  valueUSD: number;
  icon: string;
}

export interface CryptoCurrencyArray {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  networks: Network[];
  requiresNetwork: boolean;
  color: string;
}

export interface Network {
  id: string;
  name: string;
  symbol: string;
  chainId?: string;
}

export interface CryptoCurrency {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  networks: Network[];
  requiresNetwork: boolean;
  color: string;
}

export interface Network {
  id: string;
  name: string;
  symbol: string;
  chainId?: string;
}

export interface WalletFormData {
  crypto: string;
  network: string;
  walletName: string;
  walletAddress: string;
  notes: string;
}

export interface Wallet extends WalletFormData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface CryptoWalletState {
  // Form state
  formData: WalletFormData;
  selectedCrypto: CryptoCurrency | null;
  availableNetworks: Network[];
  isSubmitting: boolean;
  isGenerating: boolean;
  generatedAddress: string | null;

  // Wallets collection
  wallets: Wallet[];
  selectedWalletId: string | null;

  // UI state
  isFormOpen: boolean;
  formMode: "create" | "edit";

  // Actions
  setFormData: (data: Partial<WalletFormData>) => void;
  setSelectedCrypto: (crypto: CryptoCurrency | null) => void;
  setAvailableNetworks: (networks: Network[]) => void;
  setIsSubmitting: (submitting: boolean) => void;
  setIsGenerating: (generating: boolean) => void;
  setGeneratedAddress: (address: string | null) => void;

  // Wallet management
  addWallet: (walletData: WalletFormData) => void;
  updateWallet: (walletId: string, updates: Partial<WalletFormData>) => void;
  deleteWallet: (walletId: string) => void;
  selectWallet: (walletId: string | null) => void;
  getWalletById: (walletId: string) => Wallet | undefined;

  // Form management
  openForm: (mode?: "create" | "edit", walletId?: string) => void;
  closeForm: () => void;
  resetForm: () => void;

  // Validation
  validateForm: (isAdmin: boolean) => boolean;
  validateAddress: (address: string) => boolean;

  // Utility functions
  generateAddress: (crypto: CryptoCurrency) => Promise<string>;
  copyToClipboard: (text: string) => Promise<void>;

  // Computed values
  getSelectedWallet: () => Wallet | undefined;
  getWalletsByCrypto: (cryptoId: string) => Wallet[];
  getActiveWallets: () => Wallet[];
}
