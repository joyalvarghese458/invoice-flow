import Link from "next/link";
import { ArrowRight, CheckCircle2, Download, FileText, Users, WalletCards } from "lucide-react";
import { AppLogo } from "@/components/shared/app-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  { icon: FileText, title: "Create invoices", text: "Build clear, professional invoices in minutes." },
  { icon: Download, title: "Download PDF", text: "Export polished A4 documents ready to send." },
  { icon: Users, title: "Manage customers", text: "Keep customer details organized and close at hand." },
  { icon: WalletCards, title: "Track payment status", text: "See what is paid, outstanding, or overdue." },
];

export default function HomePage() {
  return <main className="min-h-svh bg-background">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8"><AppLogo /><nav className="flex items-center gap-2" aria-label="Account"><Button variant="ghost" asChild><Link href="/login">Sign in</Link></Button><Button asChild className="hidden sm:inline-flex"><Link href="/register">Create an account</Link></Button></nav></header>
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-28">
      <div><div className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground shadow-sm"><CheckCircle2 className="size-4 text-primary" />Simple invoicing for modern businesses</div><h1 className="max-w-3xl text-4xl font-semibold tracking-[-0.04em] sm:text-6xl">Professional invoices, without the busywork.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">Create polished invoices, keep customer details organized, and understand what you are owed from one calm workspace.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><Button size="lg" asChild><Link href="/register">Create an account <ArrowRight /></Link></Button><Button size="lg" variant="outline" asChild><Link href="/login">Sign in</Link></Button></div></div>
      <Card className="overflow-hidden border-border/80 shadow-xl shadow-slate-900/5"><CardContent className="p-5 sm:p-8"><div className="rounded-xl border bg-background p-6"><div className="flex items-start justify-between gap-4"><AppLogo /><span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">INVOICE #0001</span></div><div className="mt-12 grid grid-cols-2 gap-8 text-sm"><div><p className="text-muted-foreground">Billed to</p><p className="mt-2 font-semibold">Northstar Studio</p><p className="text-muted-foreground">hello@example.com</p></div><div className="text-right"><p className="text-muted-foreground">Amount due</p><p className="mt-2 text-2xl font-semibold">$2,480.00</p><p className="text-muted-foreground">Due in 14 days</p></div></div><div className="mt-10 h-2 rounded-full bg-primary/15"><div className="h-full w-2/3 rounded-full bg-primary" /></div></div></CardContent></Card>
    </section>
    <section className="border-y bg-card"><div className="mx-auto max-w-7xl px-5 py-16 sm:px-8"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{features.map(({ icon: Icon, title, text }) => <div key={title} className="rounded-xl border bg-background p-5 shadow-sm"><Icon className="size-5 text-primary" /><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p></div>)}</div></div></section>
  </main>;
}
