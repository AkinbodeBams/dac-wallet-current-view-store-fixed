import { NextResponse } from "next/server";
import { AuthService } from "../../../lib/auth/auth.service";
import { findById } from "../../../lib/dao/UserDAO";
import { PasswordResetTokenService } from "../../../lib/auth/password-reset-token";
import { EmailService } from "../../../lib/email/email.service";

const authService = new AuthService();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const password = String(body?.password || "");
    const token = String(body?.token || "");

    if (!token || !password) {
      return NextResponse.json(
        { success: false, message: "Token and password are required" },
        { status: 400 },
      );
    }

    const payload = PasswordResetTokenService.verifyToken(token);
    const user = await findById(payload.userId);

    if (!user || user.email !== payload.email) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired reset link" },
        { status: 400 },
      );
    }

    if (user.password !== payload.passwordHash) {
      return NextResponse.json(
        { success: false, message: "This reset link has already been used or has expired" },
        { status: 400 },
      );
    }

    await authService.changePassword(user.id, password);
    await EmailService.sendPasswordResetSuccessEmail(user.email, user.name);

    return NextResponse.json({ success: true, data: true });
  } catch (err) {
    console.error("Password reset error:", err);

    const message =
      err instanceof Error && err.message
        ? err.message
        : "Unable to reset password";

    const status = /token|expired|invalid/i.test(message) ? 400 : 500;

    return NextResponse.json(
      { success: false, message },
      { status },
    );
  }
}
