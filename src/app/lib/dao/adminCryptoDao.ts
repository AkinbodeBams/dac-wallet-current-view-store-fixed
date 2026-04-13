import prisma from "../db/prisma";

// ✅ Create a single AdminCrypto
export async function createAdminCrypto(data: any) {
  const inserted = await prisma.adminCrypto.create({
    data,
  });
  return inserted;
}

// ✅ Get all AdminCrypto with related wallets
export async function getAllAdminCrypto() {
  return await prisma.adminCrypto.findMany({
    include: {
      wallets: true,
    },
  });
}

export async function findByName(name: string) {
  return await prisma.adminCrypto.findUnique({ where: { name } });
}

// ✅ Get all AdminCryptoWallets
export async function getAllAdminWallets() {
  return await prisma.adminCryptoWallet.findMany();
}

export async function createAdminCryptoWithWallets(data: any) {
  return await prisma.$transaction(async (tx) => {
    // 1️⃣ Try to find existing crypto by name
    let existingCrypto = await findByName(data.name);

    // 2️⃣ Create it if it doesn't exist
    if (!existingCrypto) {
      existingCrypto = await tx.adminCrypto.create({
        data: {
          name: data.name,
          currency: data.currency,
          networks: data.networks,
          logo: data.logo,
          color: data.color,
          isActive: data.isActive ?? true,
          identifier: data.identifier,
        },
      });
    }

    // 3️⃣ Create new wallets linked to this crypto
    if (data.wallets?.length) {
      const walletValues = data.wallets.map((wallet: any) => ({
        ...wallet,
        adminCryptoId: existingCrypto.id,
      }));

      await tx.adminCryptoWallet.createMany({
        data: walletValues,
      });
    }

    // 4️⃣ Return full structure (new or existing crypto)
    const wallets = await tx.adminCryptoWallet.findMany({
      where: { adminCryptoId: existingCrypto.id },
    });

    return {
      ...existingCrypto,
      wallets,
    };
  });
}

export async function updateAdminCrypto(id: string, data: any) {
  try {
    const { wallets, ...cryptoData } = data;

    // ✅ Fetch current wallets in DB
    const existing = await prisma.adminCrypto.findUnique({
      where: { id },
      include: { wallets: true },
    });

    if (!existing) throw new Error("Admin Crypto not found");

    const existingWalletIds = existing.wallets.map((w) => w.id);
    const incomingWalletIds = wallets.map((w: any) => w.id);

    // ✅ Identify deleted wallets
    const deletedWallets = existingWalletIds.filter(
      (id) => !incomingWalletIds.includes(id)
    );

    // ✅ Perform update with upsert + delete
    const crypt = await prisma.adminCrypto.update({
      where: { id },
      data: {
        ...cryptoData,
        wallets: {
          // remove wallets that were deleted in the UI
          deleteMany: {
            id: { in: deletedWallets },
          },
          // update or create the rest
          upsert: wallets.map((w: any) => ({
            where: { id: w.id },
            update: {
              address: w.address,
              network: w.network,
              balance: Number(w.balance ?? 0),
              isActive: w.isActive ?? true,
              requiresNetwork: w.requiresNetwork ?? false,
            },
            create: {
              id: w.id,
              address: w.address,
              network: w.network,
              balance: Number(w.balance ?? 0),
              isActive: w.isActive ?? true,
              requiresNetwork: w.requiresNetwork ?? false,
            },
          })),
        },
      },
      include: { wallets: true },
    });

    return { status: 200, data: crypt };
  } catch (error: any) {
    console.error("❌ Prisma update error:", error);
    throw new Error("Unable to update Admin Crypto: " + error.message);
  }
}
