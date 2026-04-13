import { findAll } from "@/app/lib/dao/WalletDAO";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const wallet = await findAll();
    return NextResponse.json({ data: wallet });
  } catch (error) {
    console.log(error);

    return new NextResponse("Error", { status: 500 });
  }
}
