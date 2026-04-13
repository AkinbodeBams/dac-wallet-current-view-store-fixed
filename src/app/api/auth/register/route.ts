import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthService } from "../../../lib/auth/auth.service";

const authService = new AuthService();

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = registerSchema.parse(body);

    const userAgent = request.headers.get("user-agent");
    const ipAddress = request.headers.get("x-forwarded-for") || "unknown";

    const result = await authService.register(payload, userAgent || "", ipAddress);

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Registration error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Please correct the highlighted fields.", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: error.message || "We could not complete your registration." },
      { status: 400 },
    );
  }
}
