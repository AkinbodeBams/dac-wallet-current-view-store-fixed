// app/types/transaction.ts
export type TransactionType = "sent" | "received" | "swap" | "fee";
export type TransactionStatus =
  | "pending"
  | "completed"
  | "failed"
  | "cancelled";

export interface Transaction {
  id: string;
  userId?: string;
  walletId?: string;
  type: TransactionType;
  amount: number;
  currency: string;
  toAddress?: string;
  fromAddress?: string;
  status: TransactionStatus;
  hash?: string;
  fee?: number;
  note?: string;
  metadata?: Record<string, any>;
  confirmedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTransactionDto {
  userId?: string;
  walletId?: string;
  type: TransactionType;
  amount: number;
  currency: string;
  toAddress?: string;
  fromAddress?: string;
  status?: TransactionStatus;
  hash?: string;
  fee?: number;
  note?: string;
  metadata?: Record<string, any>;
}

export interface UpdateTransactionDto {
  status?: TransactionStatus;
  hash?: string;
  confirmedAt?: Date;
  metadata?: Record<string, any>;
}
