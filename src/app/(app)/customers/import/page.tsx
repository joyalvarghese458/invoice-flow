import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { CustomerImport } from "@/features/customers/components/customer-import";
export const metadata: Metadata = { title: "Import customers" };
export default function CustomerImportPage() { return <div className="space-y-6"><PageHeader title="Import customers" description="Review and validate customer data before adding it to your workspace." /><CustomerImport /></div>; }
