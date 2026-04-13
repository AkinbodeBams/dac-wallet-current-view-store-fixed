import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthService } from "../../../lib/auth/auth.service";

const authService = new AuthService();

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  twoFactorCode: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const credentials = loginSchema.parse(body);

    const userAgent = request.headers.get("user-agent") || "";
    const ipAddress = request.headers.get("x-forwarded-for") || "unknown";

    const result = await authService.login(credentials, userAgent, ipAddress);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Login error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Please correct the highlighted fields.", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: error.message || "We could not log you in." },
      { status: 401 },
    );
  }
}
