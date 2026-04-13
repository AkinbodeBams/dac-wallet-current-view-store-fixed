import { EnvStore } from "./types";

export const envStore: EnvStore = {
  DATABASE_URL: process.env.DATABASE_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  RESEND_API_KEY: process.env.RESEND_API_KEY || "",
  NEXTAUTH_URL: process.env.NEXTAUTH_URL || "",
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || "",
  PRIMARY_DOMAIN: process.env.PRIMARY_DOMAIN || "",
  SECONDARY_DOMAIN: process.env.SECONDARY_DOMAIN || "",
  ADMIN_KYC_EMAIL: process.env.ADMIN_KYC_EMAIL || "",
  DOMAIN: process.env.DOMAIN || "",
};

const setEnvStoreFromEnvironment = () => {
  (Object.keys(envStore) as (keyof EnvStore)[]).forEach((envVar) => {
    if (envStore[envVar]) {
      envStore[envVar] = envStore[envVar] || "";
    }
  });
};
export const configureEnv = async (): Promise<void> => {
  setEnvStoreFromEnvironment();

  const emptyDataResults = (Object.keys(envStore) as (keyof EnvStore)[]).filter(
    (envVar) => envStore[envVar] === "",
  );

  if (emptyDataResults.length > 0) {
    console.log(`Missing data in environment: ${emptyDataResults.join(", ")}`);
    process.exit(1);
  }
};

export default envStore;
