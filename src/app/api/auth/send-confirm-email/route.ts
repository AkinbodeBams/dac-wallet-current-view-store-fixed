import { NextResponse } from "next/server";
import { findByEmail } from "../../../lib/dao/UserDAO";
import { EmailVerificationService } from "../../../lib/auth/email-verification";
import envStore from "@/app/envStore/store";
import { EmailService } from "../../../lib/email/email.service";

export async function POST(req: Request) {
  const body = await req.json();

  try {
    const user = await findByEmail(body.email);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "invalid user" },
        { status: 403 },
      );
    }

    if (user.isEmailVerified) {
      return NextResponse.json(
        { success: false, message: "Already verified" },
        { status: 409 },
      );
    }
    const verificationToken =
      EmailVerificationService.generateVerificationToken(user.id, user.email);
    const confirmationLink = `${envStore.NEXTAUTH_URL}/auth/confirm-email?token=${verificationToken}`;
    await EmailService.sendConfirmEmail(user.email, confirmationLink);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Email verification error:", err);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
