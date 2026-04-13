import { NextRequest, NextResponse } from "next/server";
import prisma from "@/app/lib/db/prisma";
import { z } from "zod";

const swapSchema = z.object({
  userId: z.string().min(1),
  fromWalletId: z.string().min(1),
  toWalletId: z.string().min(1),
  amount: z.coerce.number().positive(),
  estimatedToAmount: z.coerce.number().positive(),
  fromCurrency: z.string().min(1),
  toCurrency: z.string().min(1),
  fromAddress: z.string().optional(),
  toAddress: z.string().optional(),
  fromNetwork: z.string().nullable().optional(),
  toNetwork: z.string().nullable().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = swapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid swap payload" }, { status: 400 });
    }

    const { userId, fromWalletId, toWalletId, amount, estimatedToAmount, fromCurrency, toCurrency, fromAddress, toAddress, fromNetwork, toNetwork } = parsed.data;

    if (fromWalletId === toWalletId) {
      return NextResponse.json({ error: "Choose different assets to swap" }, { status: 400 });
    }

    const [fromWallet, toWallet] = await Promise.all([
      prisma.wallet.findFirst({ where: { id: fromWalletId, userId } }),
      prisma.wallet.findFirst({ where: { id: toWalletId, userId } }),
    ]);

    if (!fromWallet || !toWallet) {
      return NextResponse.json({ error: "Wallet not found or unauthorized" }, { status: 404 });
    }

    const currentFromBalance = Number(fromWallet.balance.toString());
    if (!Number.isFinite(currentFromBalance) || currentFromBalance < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const swapGroupId = crypto.randomUUID();

    const result = await prisma.$transaction(async (tx) => {
      const updatedFromWallet = await tx.wallet.update({
        where: { id: fromWalletId },
        data: {
          balance: { decrement: amount },
          updatedAt: new Date(),
        },
      });

      const updatedToWallet = await tx.wallet.update({
        where: { id: toWalletId },
        data: {
          balance: { increment: estimatedToAmount },
          updatedAt: new Date(),
        },
      });

      const sentTx = await tx.transaction.create({
        data: {
          userId,
          walletId: fromWalletId,
          type: "sent",
          amount,
          currency: fromCurrency,
          fromAddress: fromAddress || fromWallet.address,
          toAddress: toAddress || toWallet.address,
          status: "completed",
          note: `Swapped ${fromCurrency} to ${toCurrency}`,
          metadata: {
            kind: "swap",
            direction: "from",
            swapGroupId,
            counterpartWalletId: toWalletId,
            counterpartCurrency: toCurrency,
            counterpartAmount: estimatedToAmount,
            fromNetwork,
            toNetwork,
          },
          confirmedAt: new Date(),
        },
      });

      const receivedTx = await tx.transaction.create({
        data: {
          userId,
          walletId: toWalletId,
          type: "received",
          amount: estimatedToAmount,
          currency: toCurrency,
          fromAddress: fromAddress || fromWallet.address,
          toAddress: toAddress || toWallet.address,
          status: "completed",
          note: `Swapped ${fromCurrency} to ${toCurrency}`,
          metadata: {
            kind: "swap",
            direction: "to",
            swapGroupId,
            counterpartWalletId: fromWalletId,
            counterpartCurrency: fromCurrency,
            counterpartAmount: amount,
            fromNetwork,
            toNetwork,
          },
          confirmedAt: new Date(),
        },
      });

      return {
        fromWallet: updatedFromWallet,
        toWallet: updatedToWallet,
        transactions: [receivedTx, sentTx],
      };
    });

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error) {
    console.error("Error in POST /api/wallet/swap:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
