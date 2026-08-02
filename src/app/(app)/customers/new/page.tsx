import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { CustomerForm } from "@/features/customers/components/customer-form";
export const metadata: Metadata = { title: "New customer" };
export default function NewCustomerPage() { return <div className="space-y-6"><nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted-foreground"><Link className="hover:text-foreground" href="/customers">Customers</Link><ChevronRight className="size-4" /><span aria-current="page">New</span></nav><PageHeader title="Add customer" description="Create a reusable customer record for future invoices." /><CustomerForm /></div>; }
