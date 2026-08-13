"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileSidebar } from "./mobile-sidebar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { GlobalSearch } from "@/components/search/global-search";

const names: Record<string, string> = { dashboard: "Dashboard", invoices: "Invoices", new: "New Invoice", customers: "Customers", import: "Import", reports: "Reports", settings: "Settings", business: "Business", account: "Account", "invoice-template": "Invoice Template" };
export function DashboardHeader() { const pathname = usePathname(); const parts = pathname.split("/").filter(Boolean); return <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur sm:px-6"><div className="flex min-w-0 items-center gap-3"><MobileSidebar /><Breadcrumb className="hidden min-w-0 sm:block"><BreadcrumbList>{parts.map((part, index) => { const routeHref = `/${parts.slice(0, index + 1).join("/")}`; const href = routeHref === "/settings" ? "/settings/business" : routeHref; const last = index === parts.length - 1; return <span className="contents" key={routeHref}>{index > 0 && <BreadcrumbSeparator /> }<BreadcrumbItem>{last ? <BreadcrumbPage>{names[part] ?? part}</BreadcrumbPage> : <BreadcrumbLink asChild><Link href={href}>{names[part] ?? part}</Link></BreadcrumbLink>}</BreadcrumbItem></span>; })}</BreadcrumbList></Breadcrumb></div><div className="flex items-center gap-2"><GlobalSearch /></div></header>; }
