"use server";
import { revalidatePath } from "next/cache";
import { businessProfileSchema, imageFileSchema, invoiceSettingsSchema } from "./schemas";
import { deleteCompanyAsset, createAssetSignedUrl, uploadCompanyAsset } from "./storage";
import { getAuthenticatedContext } from "./queries";
import type { ActionResult, AssetActionResult, AssetKind } from "./types";
import { logServerError } from "@/lib/server-logger";
import sharp from "sharp";

const errorResult = (message: string): ActionResult => ({ success: false, message });
const loggedError = (code: string, error: unknown, message: string) => { logServerError(code, error); return errorResult(message); };

export async function updateBusinessProfile(input: unknown): Promise<ActionResult> {
  const parsed = businessProfileSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase, user } = await getAuthenticatedContext(); const v = parsed.data;
    const bank = JSON.stringify({ bankName: v.bankName, accountName: v.accountName, accountNumber: v.accountNumber, iban: v.iban, swiftCode: v.swiftCode });
    const { error } = await supabase.from("business_profiles").update({ business_name: v.businessName, address_line_1: v.addressLine1, address_line_2: v.addressLine2, city: v.city, state: v.state, postal_code: v.postalCode, country: v.country, phone: v.phone, email: v.email, website: v.website, tax_registration_number: v.taxRegistrationNumber, bank_details: bank, default_notes: v.defaultNotes, default_terms: v.defaultTerms }).eq("user_id", user.id);
    if (error) return loggedError("BUSINESS_PROFILE_UPDATE_FAILED", error, "Unable to save business profile.");
    revalidatePath("/settings/business"); revalidatePath("/settings/invoice-template"); revalidatePath("/dashboard");
    return { success: true };
  } catch (error) { return loggedError("BUSINESS_PROFILE_UPDATE_FAILED", error, "Unable to save business profile."); }
}

export async function updateInvoiceSettings(input: unknown): Promise<ActionResult> {
  const parsed = invoiceSettingsSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase, user } = await getAuthenticatedContext(); const v = parsed.data;
    const { error } = await supabase.from("invoice_settings").update({ template_style: v.templateStyle, primary_color: v.primaryColor.toUpperCase(), invoice_prefix: v.invoicePrefix, next_invoice_number: v.nextInvoiceNumber, currency: v.currency, date_format: v.dateFormat, tax_label: v.taxLabel, logo_position: v.logoPosition, show_signature: v.showSignature, show_bank_details: v.showBankDetails }).eq("user_id", user.id);
    if (error) return loggedError("INVOICE_SETTINGS_UPDATE_FAILED", error, "Unable to save invoice settings.");
    revalidatePath("/settings/invoice-template"); return { success: true };
  } catch (error) { return loggedError("INVOICE_SETTINGS_UPDATE_FAILED", error, "Unable to save invoice settings."); }
}

export async function uploadAsset(kind: AssetKind, formData: FormData): Promise<AssetActionResult> {
  if (kind !== "logo" && kind !== "signature") return { success: false, message: "Invalid asset type." };
  const parsed = imageFileSchema.safeParse(formData.get("file"));
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid image" };
  try {
    const metadata = await sharp(Buffer.from(await parsed.data.arrayBuffer()), { limitInputPixels: 25_000_000 }).metadata();
    if (!metadata.width || !metadata.height || !["png", "jpeg", "webp"].includes(metadata.format ?? "")) return { success: false, message: "The uploaded file is not a valid PNG, JPEG, or WebP image." };
    if (metadata.width > 5000 || metadata.height > 5000) return { success: false, message: "Image dimensions must be 5000 × 5000 pixels or smaller." };
    const { supabase, user } = await getAuthenticatedContext(); const column = kind === "logo" ? "logo_path" : "signature_path";
    const { data, error: readError } = await supabase.from("business_profiles").select(column).eq("user_id", user.id).single();
    if (readError) return loggedError("ASSET_READ_FAILED", readError, `Unable to read current ${kind}.`);
    const oldPath = (data as Record<string, string | null>)[column]; const newPath = await uploadCompanyAsset(supabase, user.id, kind, parsed.data);
    const { error } = await supabase.from("business_profiles").update({ [column]: newPath }).eq("user_id", user.id);
    if (error) { await deleteCompanyAsset(supabase, newPath); return loggedError("ASSET_SAVE_FAILED", error, `Unable to save ${kind}.`); }
    try { await deleteCompanyAsset(supabase, oldPath); } catch { /* New asset is safely active; orphan cleanup can be retried later. */ }
    revalidatePath("/settings/business"); revalidatePath("/settings/invoice-template");
    return { success: true, url: await createAssetSignedUrl(supabase, newPath) };
  } catch (error) { logServerError("ASSET_UPLOAD_FAILED", error, { kind }); return { success: false, message: `Unable to upload ${kind}.` }; }
}

export async function removeAsset(kind: AssetKind): Promise<AssetActionResult> {
  try {
    const { supabase, user } = await getAuthenticatedContext(); const column = kind === "logo" ? "logo_path" : "signature_path";
    const { data, error: readError } = await supabase.from("business_profiles").select(column).eq("user_id", user.id).single();
    if (readError) return loggedError("ASSET_READ_FAILED", readError, `Unable to read current ${kind}.`);
    const path = (data as Record<string, string | null>)[column];
    const { error } = await supabase.from("business_profiles").update({ [column]: null }).eq("user_id", user.id);
    if (error) return loggedError("ASSET_REMOVE_FAILED", error, `Unable to remove ${kind}.`);
    try { await deleteCompanyAsset(supabase, path); } catch { /* The path is no longer exposed or referenced. */ }
    revalidatePath("/settings/business"); revalidatePath("/settings/invoice-template"); return { success: true, url: null };
  } catch (error) { logServerError("ASSET_REMOVE_FAILED", error, { kind }); return { success: false, message: `Unable to remove ${kind}.` }; }
}
