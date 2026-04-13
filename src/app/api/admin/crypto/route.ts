import { NextRequest, NextResponse } from "next/server";
import {
  createAdminCryptoWithWallets,
  getAllAdminCrypto,
  updateAdminCrypto,
} from "../../../lib/dao/adminCryptoDao";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const wallet = await createAdminCryptoWithWallets(body);

    return NextResponse.json({ data: wallet });
  } catch (error: any) {
    console.error("Error Adding Wallet:", error);

    return NextResponse.json(
      { error: error.message || "Error Adding Wallet:" },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const wallet = await getAllAdminCrypto();
    return NextResponse.json({ data: wallet });
  } catch (error) {
    console.log(error);

    return new NextResponse("Error", { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { id, ...rest } = body;
  const update = await updateAdminCrypto(id, rest);

  try {
    return NextResponse.json({ data: update });
  } catch (error: any) {
    console.error("Error Adding Wallet:", error);

    return NextResponse.json(
      { error: error.message || "Error Adding Wallet:" },
      { status: 500 },
    );
  }
}
