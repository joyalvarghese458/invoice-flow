import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { BusinessProfileForm } from "@/features/settings/components/business-profile-form";
import { getBusinessProfile } from "@/features/settings/queries";
export const metadata: Metadata = { title: "Business Settings" };
export default async function BusinessPage() { const profile = await getBusinessProfile(); return <div className="space-y-7"><PageHeader title="Business settings" description="Manage the business details, payment information, and assets shown on invoices." /><BusinessProfileForm profile={profile} /></div>; }
