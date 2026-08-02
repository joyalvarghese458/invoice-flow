import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { AccountForms } from "@/features/account/components/account-forms";
import { getAuthenticatedContext } from "@/features/settings/queries";

export const metadata: Metadata = { title: "Account settings" };
export default async function AccountPage() {
  const { supabase, user } = await getAuthenticatedContext();
  const { data } = await supabase.from("profiles").select("display_name").eq("id", user.id).single();
  return <div className="space-y-6"><PageHeader title="Account settings" description="Manage your identity, security, and private data export." /><AccountForms displayName={data?.display_name?.trim() || user.email?.split("@")[0] || "User"} email={user.email ?? ""} /></div>;
}
