export interface WalletNotification {
  id: string;
  message: string;
  read: boolean;
  timestamp: number;
}

export interface WalletSettings {
  currency: string;
  country: string;
  kycVerified: boolean;
  recoveryPhrase?: string;
  recoveryPhraseConfirmed?: boolean;
  twoFactorEnabled?: boolean;
  displayName: string;
}

export interface WalletSnapshot<TAsset, TTransaction> {
  profile: {
    id: string;
    displayName: string;
    email: string;
  };
  assets: TAsset[];
  transactions: TTransaction[];
  notifications: WalletNotification[];
  settings: WalletSettings;
}

export interface SendCryptoPayload {
  cryptoId: string;
  amount: number;
  address: string;
}

export interface ReceiveCryptoPayload {
  cryptoId: string;
  amount: number;
  address: string;
}

export interface SwapCryptoPayload {
  fromCryptoId: string;
  toCryptoId: string;
  fromAmount: number;
}
