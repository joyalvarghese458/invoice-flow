import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { InvoiceSettingsForm } from "@/features/settings/components/invoice-settings-form";
import { getBusinessProfile, getInvoiceSettings } from "@/features/settings/queries";
export const metadata: Metadata = { title: "Invoice Template" };
export default async function TemplatePage() { const [business, settings] = await Promise.all([getBusinessProfile(), getInvoiceSettings()]); return <div className="space-y-7"><PageHeader title="Invoice template" description="Choose the defaults and appearance for new invoices." /><InvoiceSettingsForm business={business} settings={settings} /></div>; }
