import prisma from "../db/prisma";

export async function createUserWallet(walletData: any) {
  const { userId, ...rest } = walletData; // remove userId from direct data

  const wallet = await prisma.wallet.create({
    data: {
      ...rest,
      user: {
        connect: { id: userId }, // ✅ Proper relational link
      },
    },
  });

  return wallet;
}

// ✅ Find all wallets by user ID (ordered by createdAt DESC)
export async function findByUserId(userId: string) {
  return await prisma.wallet.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function findAll() {
  return await prisma.wallet.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function update(id: string, walletData: any) {
  const wallet = await prisma.wallet.update({
    where: { id },
    data: {
      ...walletData,
      updatedAt: new Date(),
    },
  });
  return wallet;
}
