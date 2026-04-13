import { NextResponse } from "next/server";
import envStore from "@/app/envStore/store";
import { EmailService } from "../../../lib/email/email.service";
import { findByEmail } from "../../../lib/dao/UserDAO";
import { PasswordResetTokenService } from "../../../lib/auth/password-reset-token";

function getAppBaseUrl(): string {
  const rawUrl = envStore.NEXTAUTH_URL || envStore.DOMAIN || "";
  if (!rawUrl) {
    throw new Error("Missing NEXTAUTH_URL or DOMAIN for reset links");
  }

  return /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required" },
        { status: 400 },
      );
    }

    const user = await findByEmail(email);

    if (user) {
      const resetToken = PasswordResetTokenService.generateResetToken(
        user.id,
        user.email,
        user.password,
      );

      const resetLink = `${getAppBaseUrl()}/auth/password-reset?token=${encodeURIComponent(resetToken)}`;

      await EmailService.sendPasswordResetEmail(
        user.email,
        user.name,
        resetLink,
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    console.error("password reset request error:", err);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
