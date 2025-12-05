import { z } from "zod";

const envSchema = z.object({
  // Firebase
  VITE_FIREBASE_API_KEY: z.string().min(1, "Firebase API key is required"),
  VITE_FIREBASE_AUTH_DOMAIN: z
    .string()
    .min(1, "Firebase Auth Domain is required"),
  VITE_FIREBASE_PROJECT_ID: z
    .string()
    .min(1, "Firebase Project ID is required"),
  VITE_FIREBASE_STORAGE_BUCKET: z
    .string()
    .min(1, "Firebase Storage Bucket is required"),
  VITE_FIREBASE_MESSAGING_SENDER_ID: z
    .string()
    .min(1, "Firebase Messaging Sender ID is required"),
  VITE_FIREBASE_APP_ID: z.string().min(1, "Firebase App ID is required"),
  VITE_FIREBASE_MEASUREMENT_ID: z.string().optional(),

  // Payment
  VITE_PAYMEE_API_KEY: z.string().optional(),
  VITE_PAYMEE_VENDOR_ID: z.string().optional(),
  VITE_PAYMEE_SANDBOX: z
    .string()
    .transform((v) => v === "true")
    .optional(),

  // Analytics & Monitoring
  VITE_ANALYTICS_WRITE_KEY: z.string().optional(),
  VITE_SENTRY_DSN: z.string().optional(),

  // App
  VITE_APP_NAME: z.string().default("Softy Education"),
  VITE_APP_URL: z.string().url().default("http://localhost:5173"),
  VITE_DEFAULT_LOCALE: z.enum(["fr", "en"]).default("fr"),
});

type EnvSchema = z.infer<typeof envSchema>;

function validateEnv(): EnvSchema {
  const parsed = envSchema.safeParse(import.meta.env);

  if (!parsed.success) {
    console.error("❌ Invalid environment variables:");
    console.error(parsed.error.flatten().fieldErrors);

    // In development, warn but don't crash to allow setup
    if (import.meta.env.DEV) {
      console.warn("⚠️ Running with incomplete environment configuration");
      return import.meta.env as unknown as EnvSchema;
    }

    throw new Error("Invalid environment variables");
  }

  return parsed.data;
}

export const env = validateEnv();

// Typed config object for easier access
export const config = {
  firebase: {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
    measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
  },
  paymee: {
    apiKey: env.VITE_PAYMEE_API_KEY ?? "",
    vendorId: env.VITE_PAYMEE_VENDOR_ID ?? "",
    sandbox: env.VITE_PAYMEE_SANDBOX ?? true,
  },
  analytics: {
    writeKey: env.VITE_ANALYTICS_WRITE_KEY ?? "",
  },
  sentry: {
    dsn: env.VITE_SENTRY_DSN ?? "",
  },
  app: {
    name: env.VITE_APP_NAME,
    url: env.VITE_APP_URL,
    defaultLocale: env.VITE_DEFAULT_LOCALE,
  },
} as const;
