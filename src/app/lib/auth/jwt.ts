// lib/auth/jwt.ts - Simplified explicit version
import jwt from "jsonwebtoken";
import { JWTPayload } from "./types";
import { config } from "../env";

export class JWTService {
  private static readonly ACCESS_TOKEN_EXPIRY = "15m";
  private static readonly REFRESH_TOKEN_EXPIRY = "7d";

  private static getSecret(): string {
    const secret = config.jwt.secret;
    if (!secret || secret === "your-super-secure-jwt-secret-key") {
      console.warn(
        "⚠️  Using default JWT secret. Please set JWT_SECRET in production.",
      );
      return "fallback-secret-for-development-only-change-in-production";
    }
    return secret;
  }

  static generateAccessToken(payload: Omit<JWTPayload, "type">): string {
    const options: jwt.SignOptions = {
      expiresIn: this.ACCESS_TOKEN_EXPIRY,
    };

    return jwt.sign({ ...payload, type: "access" }, this.getSecret(), options);
  }

  static generateRefreshToken(payload: Omit<JWTPayload, "type">): string {
    const options: jwt.SignOptions = {
      expiresIn: this.REFRESH_TOKEN_EXPIRY,
    };

    return jwt.sign({ ...payload, type: "refresh" }, this.getSecret(), options);
  }

  static generateToken(
    payload: object,
    expiresIn: string | number = "1h",
  ): string {
    const options: jwt.SignOptions = {
      expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
    };

    return jwt.sign(payload, this.getSecret(), options);
  }

  static verifyToken<T = any>(token: string): T {
    try {
      return jwt.verify(token, this.getSecret()) as T;
    } catch (error) {
      throw new Error("Invalid or expired token");
    }
  }

  static decodeToken<T = any>(token: string): T | null {
    try {
      return jwt.decode(token) as T;
    } catch {
      return null;
    }
  }

  static generateTokens(
    userId: string,
    email: string,
    role: "user" | "admin",
  ): { accessToken: string; refreshToken: string } {
    const payload = { userId, email, role };

    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }
}
