import prisma from "../db/prisma";

export async function getAllAdminCryptoWallet() {
  return await prisma.adminCryptoWallet.findMany();
}

export async function createAdminWallet(cryptoId: string, walletData: any) {
  const { userId, ...rest } = walletData; // remove userId from direct data

  const wallet = await prisma.wallet.create({
    data: {
      ...rest,
      crypto: {
        connect: { id: cryptoId },
      },
    },
  });

  return wallet;
}
