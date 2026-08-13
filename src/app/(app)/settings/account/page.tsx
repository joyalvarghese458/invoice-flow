import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { AccountForms } from "@/features/account/components/account-forms";
import { getAuthenticatedContext, getProfileDisplayName } from "@/features/settings/queries";

export const metadata: Metadata = { title: "Account settings" };
export default async function AccountPage() {
  const [{ user }, displayName] = await Promise.all([getAuthenticatedContext(), getProfileDisplayName()]);
  return <div className="space-y-6"><PageHeader title="Account settings" description="Manage your identity, security, and private data export." /><AccountForms displayName={displayName || user.email?.split("@")[0] || "User"} email={user.email ?? ""} /></div>;
}
