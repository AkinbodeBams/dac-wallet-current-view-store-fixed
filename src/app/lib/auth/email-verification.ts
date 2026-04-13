// lib/auth/email-verification.ts
import { JWTService } from "./jwt";

export interface EmailVerificationPayload {
  userId: string;
  email: string;
  type: "email-verification";
}

export class EmailVerificationService {
  private static readonly EXPIRY = "24h"; // 24 hours

  static generateVerificationToken(userId: string, email: string): string {
    const payload: EmailVerificationPayload = {
      userId,
      email,
      type: "email-verification",
    };

    return JWTService.generateToken(payload, this.EXPIRY);
  }

  static verifyToken(token: string): EmailVerificationPayload {
    try {
      const payload = JWTService.verifyToken(token) as EmailVerificationPayload;

      if (payload.type !== "email-verification") {
        throw new Error("Invalid token type");
      }

      return payload;
    } catch (error) {
      throw new Error("Invalid or expired verification token");
    }
  }

  static decodeToken(token: string): EmailVerificationPayload | null {
    try {
      const payload = JWTService.decodeToken(token) as EmailVerificationPayload;
      return payload?.type === "email-verification" ? payload : null;
    } catch {
      return null;
    }
  }
}
