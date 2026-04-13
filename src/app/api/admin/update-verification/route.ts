import { getUser, updateUser } from "@/app/lib/dao/usersDao";
import { EmailService } from "@/app/lib/email/email.service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const userId = formData.get("userId") as string;
    const kycStatus = formData.get("kycStatus") as string;

    const user = await updateUser(userId, { kycStatus });
    await EmailService.sendKycStatusUpdatedEmail(
      user.email,
      user.name as string,
      kycStatus as "verified" | "canceled" | "failed"
    );

    return NextResponse.json({ data: user });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to submit KYC" },
      { status: 500 }
    );
  }
}
