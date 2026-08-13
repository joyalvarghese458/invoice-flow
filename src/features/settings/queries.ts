import "server-only";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { logServerTiming } from "@/lib/server-logger";
import { getDashboardDiagnostics } from "@/lib/dashboard-diagnostics";
import { createAssetSignedUrl } from "./storage";
import type { BankDetails, BusinessProfile, InvoiceSettings } from "./types";

const emptyBank: BankDetails = { bankName: null, accountName: null, accountNumber: null, iban: null, swiftCode: null };
function parseBankDetails(value: string | null): BankDetails {
  if (!value) return emptyBank;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return { ...emptyBank, bankName: value };
    const source = parsed as Record<string, unknown>;
    const text = (key: keyof BankDetails) => typeof source[key] === "string" ? source[key] as string : null;
    return { bankName: text("bankName"), accountName: text("accountName"), accountNumber: text("accountNumber"), iban: text("iban"), swiftCode: text("swiftCode") };
  } catch { return { ...emptyBank, bankName: value }; }
}

export const getOptionalAuthenticatedContext = cache(async function getOptionalAuthenticatedContext() {
  const startedAt = performance.now();
  let source: "proxy-claims" | "get-user" = "proxy-claims";
  try {
    const supabase = await createClient();
    const verified = (await headers()).get("x-verified-supabase-user");
    let user: User | null = null;
    if (verified) {
      try {
        const claims = JSON.parse(decodeURIComponent(verified)) as { id?: string; email?: string; user_metadata?: Record<string, unknown> };
        if (claims.id) user = { id: claims.id, email: claims.email, user_metadata: claims.user_metadata ?? {}, app_metadata: {}, aud: "authenticated", created_at: "" } as User;
      } catch { /* Ignore malformed internal context and use the authoritative fallback. */ }
    }
    if (!user) {
      source = "get-user";
      ({ data: { user } } = await supabase.auth.getUser());
    }
    return user ? { supabase, user } : null;
  } finally {
    const diagnostics = await getDashboardDiagnostics();
    logServerTiming(diagnostics ? "dashboard:auth-context" : "auth:context", startedAt, diagnostics ? { ...diagnostics, source } : { source });
  }
});

export const getAuthenticatedContext = cache(async function getAuthenticatedContext() {
  const context = await getOptionalAuthenticatedContext();
  if (!context) redirect("/login");
  return context;
});

export const getProfileDisplayName = cache(async function getProfileDisplayName() {
  const { supabase, user } = await getAuthenticatedContext();
  const { data, error } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  if (error) throw new Error(`Unable to load profile display name. ${error.message}`);
  return data?.display_name?.trim() ?? "";
});

export async function getBusinessProfile(): Promise<BusinessProfile> {
  const { supabase, user } = await getAuthenticatedContext();
  const { data, error } = await supabase.from("business_profiles").select("business_name,logo_path,address_line_1,address_line_2,city,state,postal_code,country,phone,email,website,tax_registration_number,bank_details,signature_path,default_notes,default_terms").eq("user_id", user.id).single();
  if (error) throw new Error(`Unable to load business profile. ${error.message}`);
  const [logoUrl, signatureUrl] = await Promise.all([createAssetSignedUrl(supabase, data.logo_path), createAssetSignedUrl(supabase, data.signature_path)]);
  return { businessName: data.business_name, logoUrl, addressLine1: data.address_line_1, addressLine2: data.address_line_2, city: data.city, state: data.state, postalCode: data.postal_code, country: data.country, phone: data.phone, email: data.email, website: data.website, taxRegistrationNumber: data.tax_registration_number, ...parseBankDetails(data.bank_details), signatureUrl, defaultNotes: data.default_notes, defaultTerms: data.default_terms };
}

export async function getInvoiceSettings(): Promise<InvoiceSettings> {
  const { supabase, user } = await getAuthenticatedContext();
  const { data, error } = await supabase.from("invoice_settings").select("template_style,primary_color,invoice_prefix,next_invoice_number,currency,date_format,tax_label,logo_position,show_signature,show_bank_details").eq("user_id", user.id).single();
  if (error) throw new Error(`Unable to load invoice settings. ${error.message}`);
  return { templateStyle: data.template_style, primaryColor: data.primary_color, invoicePrefix: data.invoice_prefix, nextInvoiceNumber: Number(data.next_invoice_number), currency: data.currency, dateFormat: data.date_format, taxLabel: data.tax_label, logoPosition: data.logo_position, showSignature: data.show_signature, showBankDetails: data.show_bank_details } as InvoiceSettings;
}

export async function isBusinessProfileComplete() {
  const { supabase, user } = await getAuthenticatedContext();
  const { data, error } = await supabase.from("business_profiles").select("business_name,address_line_1,city,country,email").eq("user_id", user.id).single();
  if (error) throw new Error(`Unable to check business profile. ${error.message}`);
  return Boolean(data.business_name?.trim() && data.address_line_1 && data.city && data.country && data.email);
}
