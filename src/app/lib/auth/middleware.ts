// lib/auth/middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { JWTService } from "./jwt";
import { findById } from "../dao/UserDAO";
export interface AuthRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
  };
}

export async function authMiddleware(
  request: AuthRequest
): Promise<NextResponse | void> {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Authorization header required" },
      { status: 401 }
    );
  }

  const token = authHeader.substring(7);

  try {
    const payload = JWTService.verifyToken(token);

    if (payload.type !== "access") {
      return NextResponse.json(
        { error: "Invalid token type" },
        { status: 401 }
      );
    }

    // Verify user still exists
    const user = await findById(payload.userId);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    // Add user to request object
    request.user = {
      id: payload.userId,
      email: payload.email,
    };

    // Continue to the next middleware/route
    return;
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 401 }
    );
  }
}

export function requireAuth(
  handler: (request: AuthRequest) => Promise<NextResponse>
) {
  return async (request: AuthRequest) => {
    const middlewareResponse = await authMiddleware(request);
    if (middlewareResponse) {
      return middlewareResponse;
    }

    return handler(request);
  };
}
