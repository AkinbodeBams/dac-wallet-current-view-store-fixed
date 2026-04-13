import envStore from "@/app/envStore/store";

// lib/env.ts
export interface Config {
  database: {
    url: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  bcrypt: {
    saltRounds: number;
  };
}

// Check if we're in development mode
const isDevelopment = process.env.NODE_ENV === "development";

export const config: Config = {
  database: {
    url: envStore.DATABASE_URL || "postgresql://localhost:5432/Dac",
  },
  jwt: {
    secret:
      envStore.JWT_SECRET ||
      (isDevelopment
        ? "development-secret-key-change-in-production"
        : (() => {
            throw new Error("JWT_SECRET is required in production");
          })()),
    expiresIn: "7d",
  },
  bcrypt: {
    saltRounds: 12,
  },
};
