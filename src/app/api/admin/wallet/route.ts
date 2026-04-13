import { NextResponse } from "next/server";
import { getAllAdminCryptoWallet } from "../../../lib/dao/adminCryptoWallet";

export async function GET() {
  try {
    const wallet = await getAllAdminCryptoWallet();
    return NextResponse.json({ data: wallet });
  } catch (error) {
    return new NextResponse("Error", { status: 500 });
  }
}
