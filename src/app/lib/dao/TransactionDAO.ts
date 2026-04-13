import { PrismaClient, Transaction } from "@prisma/client";

const prisma = new PrismaClient();

export interface TransactionFilters {
  userId?: string;
  walletId?: string;
  type?: "sent" | "received";
  status?: "pending" | "completed" | "failed";
  currency?: string;
  startDate?: Date;
  endDate?: Date;
}

export async function createTransaction(
  transactionData: any
): Promise<Transaction> {
  const transaction = await prisma.transaction.create({
    data: transactionData,
  });
  return transaction;
}

export async function updateTransaction(
  transactionId: string,
  transactionData: any
): Promise<Transaction | null> {
  const transaction = await prisma.transaction.update({
    where: { id: transactionId },
    data: {
      ...transactionData,
      updatedAt: new Date(),
    },
  });
  return transaction;
}

export async function findByUserId(userId: string): Promise<Transaction[]> {
  return await prisma.transaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}
// export class TransactionDAO {
//   // ✅ Create
//   async create(transactionData: any): Promise<Transaction> {
//     const transaction = await prisma.transaction.create({
//       data: transactionData,
//     });
//     return transaction;
//   }

//   // ✅ Find by ID
//   async findById(id: string): Promise<Transaction | null> {
//     return await prisma.transaction.findUnique({
//       where: { id },
//     });
//   }

//   // ✅ Find by hash
//   async findByHash(hash: string): Promise<Transaction | null> {
//     return await prisma.transaction.findUnique({
//       where: { hash },
//     });
//   }

//   // ✅ Find by user with filters, pagination, and ordering
//   async findByUserId(
//     userId: string,
//     filters: Partial<TransactionFilters> = {},
//     limit: number = 50,
//     offset: number = 0
//   ): Promise<Transaction[]> {
//     const where: any = { userId };

//     if (filters.type) where.type = filters.type;
//     if (filters.status) where.status = filters.status;
//     if (filters.currency) where.currency = filters.currency;

//     if (filters.startDate && filters.endDate) {
//       where.createdAt = {
//         gte: filters.startDate,
//         lte: filters.endDate,
//       };
//     }

//     return await prisma.transaction.findMany({
//       where,
//       take: limit,
//       skip: offset,
//       orderBy: { createdAt: "desc" },
//     });
//   }

//   // ✅ Update transaction status (with optional hash)
//   async updateStatus(
//     transactionId: string,
//     status: "pending" | "completed" | "failed",
//     hash?: string
//   ): Promise<Transaction | null> {
//     const updateData: any = {
//       status,
//       updatedAt: new Date(),
//     };

//     if (hash) updateData.hash = hash;
//     if (status === "completed") updateData.confirmedAt = new Date();

//     const transaction = await prisma.transaction.update({
//       where: { id: transactionId },
//       data: updateData,
//     });

//     return transaction;
//   }

//   // ✅ Update any transaction fields
//   async update(
//     transactionId: string,
//     transactionData: any
//   ): Promise<Transaction | null> {
//     const transaction = await prisma.transaction.update({
//       where: { id: transactionId },
//       data: {
//         ...transactionData,
//         updatedAt: new Date(),
//       },
//     });
//     return transaction;
//   }

//   // ✅ Get user transaction statistics
//   async getTransactionStats(userId: string): Promise<{
//     totalSent: number;
//     totalReceived: number;
//     pendingCount: number;
//   }> {
//     const [totals, pendingCount] = await Promise.all([
//       prisma.transaction.groupBy({
//         by: ["type"],
//         _sum: { amount: true },
//         where: { userId },
//       }),
//       prisma.transaction.count({
//         where: { userId, status: "pending" },
//       }),
//     ]);

//     const totalSent = Number(
//       totals.find((t) => t.type === "sent")?._sum.amount ?? 0
//     );
//     const totalReceived = Number(
//       totals.find((t) => t.type === "received")?._sum.amount ?? 0
//     );

//     return {
//       totalSent,
//       totalReceived,
//       pendingCount,
//     };
//   }

//   // ✅ Count transactions for a user (with optional filters)
//   async count(
//     userId: string,
//     filters: Partial<TransactionFilters> = {}
//   ): Promise<number> {
//     const where: any = { userId };

//     if (filters.type) where.type = filters.type;
//     if (filters.status) where.status = filters.status;

//     return await prisma.transaction.count({ where });
//   }
// }
