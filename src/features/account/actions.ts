"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/features/settings/queries";
import { displayNameSchema, passwordChangeSchema } from "./schemas";
import { logServerError } from "@/lib/server-logger";

export type AccountResult = { success: boolean; message: string; fieldErrors?: Record<string, string[]> };

export async function updateDisplayName(input: unknown): Promise<AccountResult> {
  const parsed = displayNameSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Check the display name.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { error } = await supabase.from("profiles").update({ display_name: parsed.data.displayName }).eq("id", user.id);
    if (error) throw error;
    const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: parsed.data.displayName } });
    if (metadataError) throw metadataError;
    revalidatePath("/", "layout");
    return { success: true, message: "Display name updated." };
  } catch (error) { logServerError("DISPLAY_NAME_UPDATE_FAILED", error); return { success: false, message: "Unable to update your display name right now." }; }
}

export async function changePassword(input: unknown): Promise<AccountResult> {
  const parsed = passwordChangeSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Check the password fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase } = await getAuthenticatedContext();
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) throw error;
    return { success: true, message: "Password updated securely." };
  } catch (error) { logServerError("PASSWORD_UPDATE_FAILED", error); return { success: false, message: "Unable to update your password. You may need to sign in again." }; }
}
