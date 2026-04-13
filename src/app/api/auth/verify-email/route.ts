import { NextResponse } from "next/server";
import { AuthService } from "../../../lib/auth/auth.service";

export async function POST(req: Request) {
  try {
    const { token } = await req.json();
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Token missing" },
        { status: 400 },
      );
    }

    const authService = new AuthService();
    const result = await authService.verifyEmail(token);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired token" },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true, user: result.user });
  } catch (err) {
    console.error("Email verification error:", err);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
