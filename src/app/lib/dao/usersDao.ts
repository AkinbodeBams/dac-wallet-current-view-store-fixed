import { Wallet } from "@prisma/client";
import prisma from "../db/prisma";

export async function getUsers() {
  try {
    const users = await prisma.user.findMany({
      include: { wallets: true, transactions: true },
    });

    return users;
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function getUser(id: string) {
  return prisma.user.findFirst({ where: { id } });
}

export async function updateUser(id: string, data: any) {
  try {
    return prisma.user.update({ where: { id }, data });
  } catch (error) {
    throw error;
  }
}
export async function updateWallet(
  walletId: string,
  userId: string,
  updateData: Partial<Wallet>
) {
  try {
    const updatedWallet = await prisma.wallet.update({
      where: {
        id: walletId,
        userId: userId,
      },
      data: {
        ...updateData,
        balance:
          updateData.balance !== undefined
            ? Number(updateData.balance).toFixed(8)
            : undefined,
        updatedAt: new Date(),
      },
    });

    return updatedWallet;
  } catch (error) {
    console.error("Error updating wallet in DAO:", error);
    throw error;
  }
}
