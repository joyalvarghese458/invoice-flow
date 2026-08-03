import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .url()
  .optional()
  .or(z.literal(""));

const optionalStringSchema = z
  .string()
  .trim()
  .min(1)
  .optional()
  .or(z.literal(""));

const supabaseUrlResult = optionalUrlSchema.safeParse(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
);

const publishableKeyResult = optionalStringSchema.safeParse(
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

const siteUrlResult = z
  .string()
  .trim()
  .url()
  .safeParse(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );

if (!supabaseUrlResult.success) {
  console.error("Invalid NEXT_PUBLIC_SUPABASE_URL configuration.");
}

if (!publishableKeyResult.success) {
  console.error(
    "Invalid NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY configuration.",
  );
}

if (!siteUrlResult.success) {
  console.error("Invalid NEXT_PUBLIC_SITE_URL configuration.");
}

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: supabaseUrlResult.success
    ? supabaseUrlResult.data || ""
    : "",

  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    publishableKeyResult.success
      ? publishableKeyResult.data || ""
      : "",

  NEXT_PUBLIC_SITE_URL: siteUrlResult.success
    ? siteUrlResult.data
    : "http://localhost:3000",
};

export const isSupabaseConfigured = Boolean(
  env.NEXT_PUBLIC_SUPABASE_URL &&
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

export function getSupabaseConfig() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase environment configuration is missing or invalid.",
    );
  }

  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}