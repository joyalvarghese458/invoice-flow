"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Download, FileText, Users, WalletCards } from "lucide-react";
import { AppLogo } from "@/components/shared/app-logo";
import { Button } from "@/components/ui/button";

const features = [
  { icon: FileText, title: "Create invoices", text: "Build precise, professional invoices in minutes." },
  { icon: Download, title: "Export polished PDFs", text: "Send beautifully formatted A4 documents with confidence." },
  { icon: Users, title: "Know your customers", text: "Keep every billing detail organized and close at hand." },
  { icon: WalletCards, title: "Track every payment", text: "See what is paid, outstanding, or overdue at a glance." },
];

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.11, delayChildren: 0.08 } } };
const rise = { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" as const } } };

export function LandingExperience() {
  const reduceMotion = useReducedMotion();
  const initial = reduceMotion ? "visible" : "hidden";

  return (
    <main className="min-h-svh overflow-hidden bg-background text-foreground dark">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_72%_16%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent_31%),radial-gradient(circle_at_8%_65%,color-mix(in_oklch,var(--accent)_26%,transparent),transparent_28%)]" />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <AppLogo />
          <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Account">
            <Button variant="ghost" size="sm" asChild><Link href="/login">Sign in</Link></Button>
            <Button size="sm" asChild><Link href="/register">Create account</Link></Button>
          </nav>
        </div>
      </header>

      <section className="relative mx-auto grid min-h-[92svh] max-w-7xl items-center gap-14 px-5 pb-20 pt-28 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pt-24">
        <motion.div variants={container} initial={initial} animate="visible" className="relative z-10">
          <motion.div variants={rise} className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-sm text-primary-foreground shadow-sm">
            <CheckCircle2 className="size-4 text-primary" /> Calm finances. Clear next steps.
          </motion.div>
          <motion.h1 variants={rise} className="max-w-3xl text-4xl font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
            Invoicing that feels <span className="text-primary">effortless.</span>
          </motion.h1>
          <motion.p variants={rise} className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Create polished invoices, stay close to your customers, and understand exactly what you are owed—without the busywork.
          </motion.p>
          <motion.div variants={rise} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <motion.div whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}><Button size="lg" asChild className="w-full shadow-lg shadow-primary/20 sm:w-auto"><Link href="/register">Create an account <ArrowRight /></Link></Button></motion.div>
            <motion.div whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}><Button size="lg" variant="outline" asChild className="w-full bg-card/40 sm:w-auto"><Link href="/login">Sign in</Link></Button></motion.div>
          </motion.div>
          <motion.p variants={rise} className="mt-5 text-xs text-muted-foreground">No credit card required. Set up in minutes.</motion.p>
        </motion.div>

        <motion.div initial={initial === "hidden" ? { opacity: 0, y: 28, rotateX: 4 } : false} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.75, delay: 0.28, ease: "easeOut" }} whileHover={reduceMotion ? undefined : { y: -7, rotateY: -1.5, rotateX: 1.5 }} className="relative mx-auto w-full max-w-xl [perspective:1200px]">
          <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-primary/15 blur-3xl" />
          <div className="rounded-[calc(var(--radius)+6px)] border border-border/80 bg-card/75 p-3 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-5">
            <div className="rounded-xl border bg-background p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4"><AppLogo /><span className="rounded-full bg-secondary px-3 py-1 text-[10px] font-semibold tracking-wider text-secondary-foreground">INVOICE #0001</span></div>
              <div className="mt-10 grid grid-cols-2 gap-5 text-sm sm:mt-14 sm:gap-8"><div><p className="text-xs text-muted-foreground">Billed to</p><p className="mt-2 font-semibold">Northstar Studio</p><p className="truncate text-xs text-muted-foreground sm:text-sm">hello@example.com</p></div><div className="text-right"><p className="text-xs text-muted-foreground">Amount due</p><p className="mt-2 text-xl font-semibold sm:text-2xl">$2,480.00</p><p className="text-xs text-muted-foreground sm:text-sm">Due in 14 days</p></div></div>
              <div className="mt-9 space-y-3"><div className="flex justify-between text-xs text-muted-foreground"><span>Brand identity system</span><span>$1,680</span></div><div className="flex justify-between text-xs text-muted-foreground"><span>Design consultation</span><span>$800</span></div><div className="h-px bg-border" /><div className="flex justify-between text-sm font-medium"><span>Payment progress</span><span className="text-primary">67%</span></div><div className="h-2 overflow-hidden rounded-full bg-primary/15"><motion.div initial={{ width: 0 }} animate={{ width: "67%" }} transition={{ duration: 1, delay: 0.75 }} className="h-full rounded-full bg-primary" /></div></div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="relative border-y border-border/70 bg-card/30">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="mb-10 max-w-2xl"><p className="text-sm font-medium text-primary">Everything in one place</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A focused workspace built for getting paid.</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(({ icon: Icon, title, text }, index) => <motion.article key={title} initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.48, delay: reduceMotion ? 0 : index * 0.08 }} whileHover={reduceMotion ? undefined : { y: -5 }} className="group rounded-xl border border-border/80 bg-background/70 p-6 shadow-sm backdrop-blur"><div className="flex size-10 items-center justify-center rounded-lg bg-primary/12 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="size-5" /></div><h3 className="mt-5 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></motion.article>)}</div>
        </div>
      </section>
    </main>
  );
}
