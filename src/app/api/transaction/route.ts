import { NextRequest, NextResponse } from "next/server";
import prisma from "@/app/lib/db/prisma";
import { validateWalletAddress } from "@/app/lib/walletAddress";
import { z } from "zod";

const createTransactionSchema = z.object({
  userId: z.string().min(1),
  walletId: z.string().min(1),
  type: z.enum(["sent", "received", "swap", "fee"]),
  amount: z.coerce.number().positive(),
  currency: z.string().min(1),
  toAddress: z.string().optional(),
  fromAddress: z.string().optional(),
  status: z.enum(["pending", "completed", "failed", "cancelled"]).optional(),
  hash: z.string().optional(),
  fee: z.coerce.number().optional(),
  note: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid transaction payload" }, { status: 400 });
    }

    const { userId, walletId, type, amount, currency, toAddress, fromAddress, status, hash, fee, note, metadata } = parsed.data;
    const wallet = await prisma.wallet.findFirst({ where: { id: walletId, userId } });
    if (!wallet) return NextResponse.json({ error: "Wallet not found or unauthorized" }, { status: 404 });

    const currentBalance = Number(wallet.balance.toString());
    const finalStatus = status || "pending";

    if (type === "sent") {
      const addressCheck = validateWalletAddress(String(toAddress || ""), wallet.currency, wallet.network);
      if (!addressCheck.valid) {
        return NextResponse.json({ error: addressCheck.message }, { status: 400 });
      }

      if (currentBalance < amount) {
        return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
      }
    }

    const transaction = await prisma.$transaction(async (tx) => {
      const created = await tx.transaction.create({
        data: {
          userId, walletId, type, amount, currency, toAddress, fromAddress: fromAddress || wallet.address,
          status: finalStatus, hash, fee, note, metadata, confirmedAt: finalStatus === "completed" ? new Date() : null,
        },
      });
      return created;
    });

    return NextResponse.json({ data: transaction }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/transaction:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("id");
    const walletId = searchParams.get("walletId");
    if (!userId) return NextResponse.json({ error: "Missing user ID parameter" }, { status: 400 });

    const transactions = await prisma.transaction.findMany({
      where: { userId, ...(walletId ? { walletId } : {}) },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ data: transactions });
  } catch (error) {
    console.error("Error in GET /api/transaction:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get("id");
    if (!transactionId) return NextResponse.json({ error: "Missing transaction ID parameter" }, { status: 400 });

    const body = await request.json();
    const nextStatus = body?.status;
    if (!["pending", "completed", "failed", "cancelled"].includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid transaction status" }, { status: 400 });
    }

    const existing = await prisma.transaction.findUnique({ where: { id: transactionId } });
    if (!existing) return NextResponse.json({ error: "Transaction not found" }, { status: 404 });

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.transaction.update({
        where: { id: transactionId },
        data: { status: nextStatus, confirmedAt: nextStatus === "completed" ? new Date() : existing.confirmedAt, updatedAt: new Date() },
      });
      if (existing.status !== "completed" && nextStatus === "completed" && existing.walletId) {
        if (existing.type === "received") {
          await tx.wallet.update({ where: { id: existing.walletId }, data: { balance: { increment: existing.amount } } });
        }
        if (existing.type === "sent") {
          await tx.wallet.update({ where: { id: existing.walletId }, data: { balance: { decrement: existing.amount } } });
        }
      }
      return result;
    });

    return NextResponse.json({ success: true, data: updated, message: "Transaction updated successfully" });
  } catch (error: any) {
    console.error("Error updating transaction:", error);
    return NextResponse.json({ error: error.message || "Error updating transaction", success: false }, { status: 500 });
  }
}
