import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AssetKind } from "./types";

const BUCKET = "company-assets";
const extensions: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

export async function uploadCompanyAsset(client: SupabaseClient, userId: string, kind: AssetKind, file: File) {
  const folder = kind === "logo" ? "logos" : "signatures";
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${extensions[file.type]}`;
  const { error } = await client.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Unable to upload ${kind}. ${error.message}`);
  return path;
}

export async function deleteCompanyAsset(client: SupabaseClient, path: string | null) {
  if (!path) return;
  const { error } = await client.storage.from(BUCKET).remove([path]);
  if (error) throw new Error(`Unable to remove image. ${error.message}`);
}

export async function createAssetSignedUrl(client: SupabaseClient, path: string | null) {
  if (!path) return null;
  const { data, error } = await client.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}
