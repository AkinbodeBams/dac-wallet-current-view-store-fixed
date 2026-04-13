import { JWTService } from "./jwt";

export interface PasswordResetPayload {
  userId: string;
  email: string;
  passwordHash: string;
  type: "password-reset";
}

export class PasswordResetTokenService {
  private static readonly EXPIRY = "1h";

  static generateResetToken(
    userId: string,
    email: string,
    passwordHash: string,
  ): string {
    const payload: PasswordResetPayload = {
      userId,
      email,
      passwordHash,
      type: "password-reset",
    };

    return JWTService.generateToken(payload, this.EXPIRY);
  }

  static verifyToken(token: string): PasswordResetPayload {
    try {
      const payload = JWTService.verifyToken<PasswordResetPayload>(token);

      if (payload.type !== "password-reset") {
        throw new Error("Invalid token type");
      }

      return payload;
    } catch {
      throw new Error("Invalid or expired reset token");
    }
  }

  static decodeToken(token: string): PasswordResetPayload | null {
    try {
      const payload = JWTService.decodeToken<PasswordResetPayload>(token);
      return payload?.type === "password-reset" ? payload : null;
    } catch {
      return null;
    }
  }
}
