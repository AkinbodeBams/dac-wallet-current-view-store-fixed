import { JWTService } from "./jwt";
import { PasswordService } from "./password";
import { SessionService } from "./session";
import { LoginCredentials, RegisterData, AuthResponse } from "./types";
import { EmailVerificationService } from "./email-verification";
import { User } from "@/types";
// import { EmailService } from "../email/email.service";
// import envStore from "@/app/envStore/store";
import {
  createUser,
  findByEmail,
  findById,
  updatePassword,
  updateUser,
  verifyPassword,
} from "../dao/UserDAO";
import envStore from "@/app/envStore/store";
import { EmailService } from "../email/email.service";
export class AuthService {
  async register(
    userData: RegisterData,
    userAgent?: string,
    ipAddress?: string,
  ): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await findByEmail(userData.email);
    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Validate password strength
    const passwordValidation = PasswordService.validatePasswordStrength(
      userData.password,
    );
    if (!passwordValidation.isValid) {
      throw new Error(
        `Password validation failed: ${passwordValidation.errors.join(", ")}`,
      );
    }

    const user = await createUser({
      ...userData,
      isEmailVerified: false,
      avatar: "",
      twoFactorEnabled: false,
      role: "user",
      isActive: true,
      country: "",
      isVerified: false,
      idType: "",
      kycStatus: "unset",
      currency: "USD",
    });

    // Generate email verification token
    const verificationToken =
      EmailVerificationService.generateVerificationToken(user.id, user.email);
    const confirmationLink = `${envStore.NEXTAUTH_URL}/auth/confirm-email?token=${verificationToken}`;

    // await EmailService.sendWelcomeEmail(user.email, user.username);
    await EmailService.sendConfirmEmail(user.email, confirmationLink);

    const { session, refreshToken } = await SessionService.createSession(
      user,
      userAgent,
      ipAddress,
    );

    // Generate access token
    const accessToken = JWTService.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: "user",
    });

    return {
      user: this.sanitizeUser(user),
      token: accessToken,
      refreshToken,
    };
  }

  async login(
    credentials: LoginCredentials,
    userAgent?: string,
    ipAddress?: string,
  ): Promise<AuthResponse> {
    // Find user
    const user = await findByEmail(credentials.email);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    // Verify password
    const isPasswordValid = await verifyPassword(user, credentials.password);
    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    // Check 2FA if enabled
    if (user.twoFactorEnabled) {
      if (!credentials.twoFactorCode) {
        throw new Error("Two-factor authentication code is required");
      }
      // TODO: Implement 2FA verification
    }

    // Create session
    const { session, refreshToken } = await SessionService.createSession(
      user,
      userAgent,
      ipAddress,
    );

    // Generate access token
    const accessToken = JWTService.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: this.sanitizeUser(user),
      token: accessToken,
      refreshToken,
    };
  }

  async logout(sessionId: string): Promise<boolean> {
    return await SessionService.revokeSession(sessionId);
  }

  async logoutAllSessions(userId: string): Promise<boolean> {
    return await SessionService.revokeAllUserSessions(userId);
  }

  async refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // Validate refresh token
    const session = await SessionService.validateSession(refreshToken);
    if (!session) {
      throw new Error("Invalid or expired refresh token");
    }

    // Verify JWT
    const payload = JWTService.verifyToken(refreshToken);
    if (payload.type !== "refresh") {
      throw new Error("Invalid token type");
    }

    // Get user
    const user = await findById(payload.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Generate new tokens
    const tokens = JWTService.generateTokens(user.id, user.email, user.role);

    // Update session with new refresh token
    await SessionService.updateSessionToken(session.id, tokens.refreshToken);

    return tokens;
  }

  async changePassword(userId: string, newPassword: string): Promise<boolean> {
    console.log(userId);

    const user = await findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Verify current password

    // Validate new password
    const passwordValidation =
      PasswordService.validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
      throw new Error(
        `Password validation failed: ${passwordValidation.errors.join(", ")}`,
      );
    }

    // Update password
    await updatePassword(userId, newPassword);

    // Revoke all sessions for security
    await this.logoutAllSessions(userId);

    return true;
  }

  async getCurrentUser(userId: string): Promise<User> {
    const user = await findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    return this.sanitizeUser(user);
  }

  async updateProfile(
    userId: string,
    updates: { fullName?: string; avatar?: string },
  ): Promise<User> {
    const user = await updateUser(userId, updates);
    if (!user) {
      throw new Error("User not found");
    }

    return this.sanitizeUser(user);
  }

  private sanitizeUser(user: any): User {
    const { password, twoFactorSecret, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  private generateWalletAddress(currency: string): string {
    const prefix = currency === "BTC" ? "1" : "0x";
    const randomChars = Math.random().toString(36).substring(2, 15);
    return `${prefix}${randomChars}${Math.random()
      .toString(36)
      .substring(2, 10)}`;
  }

  private generatePrivateKey(): string {
    return (
      Math.random().toString(36).substring(2) +
      Math.random().toString(36).substring(2)
    );
  }

  private encryptPrivateKey(privateKey: string): string {
    return Buffer.from(privateKey).toString("base64");
  }

  async verifyEmail(token: string): Promise<{ success: boolean; user?: User }> {
    try {
      // Verify the token
      const payload = EmailVerificationService.verifyToken(token);

      // Find user
      const user = await findById(payload.userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Check if email matches
      if (user.email !== payload.email) {
        throw new Error("Email mismatch");
      }

      // Update user as verified
      const updatedUser = await updateUser(user.id, {
        isEmailVerified: true,
      });
      if (!updatedUser) {
        throw new Error("Failed to verify email");
      }

      return { success: true, user: this.sanitizeUser(updatedUser) };
    } catch (error) {
      console.error("Email verification error:", error);
      return { success: false };
    }
  }

  async resendVerificationEmail(userId: string): Promise<boolean> {
    try {
      const user = await findById(userId);
      if (!user) {
        throw new Error("User not found");
      }

      if (user.isEmailVerified) {
        throw new Error("Email is already verified");
      }

      // Generate new verification token
      const verificationToken =
        EmailVerificationService.generateVerificationToken(user.id, user.email);
      const confirmationLink = `${envStore.NEXTAUTH_URL}/auth/confirm-email?token=${verificationToken}`;

      // Resend confirmation email
      await EmailService.sendConfirmEmail(user.email, confirmationLink);

      return true;
    } catch (error) {
      console.error("Resend verification email error:", error);
      return false;
    }
  }
}
