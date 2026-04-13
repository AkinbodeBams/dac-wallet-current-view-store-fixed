import { createUserWallet, findByUserId } from "@/app/lib/dao/WalletDAO";
import { NextRequest, NextResponse } from "next/server";
import { getParameterValue } from "./helper";
import { updateWallet } from "@/app/lib/dao/usersDao";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const wallet = await createUserWallet(body);
    return NextResponse.json({ data: wallet });
  } catch (error: any) {
    console.error("Error Adding Wallet:", error);
    return NextResponse.json(
      { error: error.message || "Error Adding Wallet:" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const id = getParameterValue(request.url, "id");

  if (!id) {
    return new Response("Missing ID parameter", { status: 400 });
  }
  try {
    const wallet = await findByUserId(id);

    return NextResponse.json({ data: wallet });
  } catch (error) {
    console.log(error);

    return new NextResponse("Error", { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletId = searchParams.get("id");
    const userId = searchParams.get("userId");

    console.log(walletId, userId);

    if (!walletId || !userId) {
      return NextResponse.json(
        { error: "Missing wallet ID or user ID parameter" },
        { status: 400 }
      );
    }

    const body = await request.json();
    console.log(body);

    // Here you would call a more comprehensive update function
    // For now, let's assume we have an updateWallet function
    // const updatedWallet = await updateWallet(walletId, userId, body);

    const updatedWallet = await updateWallet(walletId, userId, body);
    // console.log(updatedWallet);

    return NextResponse.json({
      success: true,
      data: updatedWallet,
      message: "Wallet updated successfully",
    });
  } catch (error: any) {
    console.error("Error updating wallet:", error);
    return NextResponse.json(
      {
        error: error.message || "Error updating wallet",
        success: false,
      },
      { status: 500 }
    );
  }
}
