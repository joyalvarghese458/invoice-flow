import type { Metadata } from "next";
import Link from "next/link";
import { Upload, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { CustomerList } from "@/features/customers/components/customer-list";
import { CustomerPagination } from "@/features/customers/components/customer-pagination";
import { CustomerSearch } from "@/features/customers/components/customer-search";
import { getPaginatedCustomers, normalizeCustomerListParams } from "@/features/customers/queries";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = normalizeCustomerListParams(await searchParams);
  const result = await getPaginatedCustomers(params);
  const page = Math.min(params.page, result.pageCount);
  const data = page === params.page ? result : await getPaginatedCustomers({ ...params, page });
  return <div className="space-y-6">
    <PageHeader title="Customers" description="Keep billing and contact details organized for faster invoicing." action={<div className="flex gap-2"><Button asChild variant="outline"><Link href="/customers/import"><Upload />Import</Link></Button><Button asChild><Link href="/customers/new"><UserPlus />Add customer</Link></Button></div>} />
    <CustomerSearch q={params.q} status={params.status} pageSize={params.pageSize} />
    <div className="flex items-center justify-between text-sm text-muted-foreground"><p>{data.count} {data.count === 1 ? "customer" : "customers"}</p>{params.q && <p>Results for “{params.q}”</p>}</div>
    <CustomerList customers={data.customers} status={params.status} startIndex={(page - 1) * params.pageSize} />
    <CustomerPagination page={page} pageCount={data.pageCount} pageSize={params.pageSize} q={params.q} status={params.status} />
  </div>;
}
