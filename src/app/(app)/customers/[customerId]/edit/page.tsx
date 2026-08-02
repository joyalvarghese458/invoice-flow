import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { CustomerForm } from "@/features/customers/components/customer-form";
import { getCustomerById } from "@/features/customers/queries";
export const metadata: Metadata = { title: "Edit customer" };
export default async function EditCustomerPage({ params }: { params: Promise<{ customerId: string }> }) { const { customerId } = await params; const customer = await getCustomerById(customerId); if (!customer) notFound(); return <div className="space-y-6"><nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted-foreground"><Link className="hover:text-foreground" href="/customers">Customers</Link><ChevronRight className="size-4" /><Link className="hover:text-foreground" href={`/customers/${customer.id}`}>{customer.name}</Link><ChevronRight className="size-4" /><span aria-current="page">Edit</span></nav><PageHeader title={`Edit ${customer.name}`} description="Update contact, billing, and tax details." /><CustomerForm customer={customer} /></div>; }
