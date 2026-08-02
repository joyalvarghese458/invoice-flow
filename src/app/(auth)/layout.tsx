import Link from "next/link";
import { AppLogo } from "@/components/shared/app-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="grid min-h-svh lg:grid-cols-2"><section className="flex flex-col px-5 py-6 sm:px-8 lg:px-12"><AppLogo /><div className="mx-auto flex w-full max-w-md flex-1 items-center py-12">{children}</div><p className="text-center text-xs text-muted-foreground">© {new Date().getFullYear()} InvoiceFlow. <Link href="/" className="hover:text-foreground">Back to home</Link></p></section><aside className="relative hidden overflow-hidden border-l bg-primary text-primary-foreground lg:flex lg:items-end"><div className="relative p-14"><p className="text-3xl font-medium leading-tight">“A focused workspace for invoices, customers, and payments.”</p><p className="mt-5 text-sm text-primary-foreground/70">Built for independent professionals and growing teams.</p></div></aside></main>;
}
