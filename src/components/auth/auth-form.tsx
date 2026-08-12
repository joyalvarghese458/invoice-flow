"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { z } from "zod";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "@/features/auth/schemas";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { env } from "@/lib/env";

type Mode = "login" | "register" | "forgot" | "reset";
const config = {
  login: { schema: loginSchema, defaults: { email: "", password: "" }, button: "Sign in", title: "Welcome back", description: "Sign in to continue to your workspace." },
  register: { schema: registerSchema, defaults: { fullName: "", email: "", password: "", confirmPassword: "", acceptTerms: false }, button: "Create account", title: "Create your account", description: "Start building professional invoices in minutes." },
  forgot: { schema: forgotPasswordSchema, defaults: { email: "" }, button: "Send reset link", title: "Reset your password", description: "Enter your email and we’ll send reset instructions." },
  reset: { schema: resetPasswordSchema, defaults: { password: "", confirmPassword: "" }, button: "Update password", title: "Choose a new password", description: "Use at least eight characters for your new password." },
} as const;

export function AuthPanel({ initialMode, nextPath = "/dashboard", routeError }: { initialMode: Mode; nextPath?: string; routeError?: string }) {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState(initialMode);
  function switchMode(nextMode: "login" | "register") { setMode(nextMode); window.history.replaceState(null, "", nextMode === "login" ? "/login" : "/register"); }
  const selected = config[mode];
  return <div className="w-full overflow-hidden rounded-xl border border-border/80 bg-card/85 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8"><AnimatePresence mode="wait" initial={false}><motion.div key={mode} initial={reduceMotion ? false : { opacity: 0, x: mode === "register" ? 24 : -24 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: mode === "register" ? -24 : 24 }} transition={{ duration: 0.24, ease: "easeOut" }}>
    {(mode === "forgot" || mode === "reset") && <Link href="/login" className="mb-7 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" />Back to sign in</Link>}
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">InvoiceFlow</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">{selected.title}</h1><p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">{selected.description}</p>
    {routeError && mode === "login" && <AnimatedError message={routeError} boxed />}<div className="mt-7"><AuthForm key={mode} mode={mode} nextPath={nextPath} /></div>
    {mode === "login" && <p className="mt-6 text-center text-sm text-muted-foreground">New to InvoiceFlow? <button type="button" onClick={() => switchMode("register")} className="font-medium text-primary hover:underline">Create an account</button></p>}
    {mode === "register" && <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <button type="button" onClick={() => switchMode("login")} className="font-medium text-primary hover:underline">Sign in</button></p>}
  </motion.div></AnimatePresence></div>;
}

export function AuthForm({ mode, nextPath = "/dashboard" }: { mode: Mode; nextPath?: string }) {
  const router = useRouter(); const reduceMotion = useReducedMotion();
  const [showPassword, setShowPassword] = useState(false); const [termsAccepted, setTermsAccepted] = useState(false); const [submitError, setSubmitError] = useState<string>(); const [failureCount, setFailureCount] = useState(0); const [cooldown, setCooldown] = useState(0);
  const selected = config[mode];
  const form = useForm<Record<string, string | boolean>>({ resolver: zodResolver(selected.schema as z.ZodType<Record<string, string | boolean>>), defaultValues: selected.defaults });
  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue } = form;
  useEffect(() => { if (!cooldown) return; const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000); return () => window.clearInterval(timer); }, [cooldown]);
  async function onSubmit(values: Record<string, string | boolean>) {
    if (cooldown) return; setSubmitError(undefined);
    try {
      const supabase = createClient();
      if (mode === "login") { const { error } = await supabase.auth.signInWithPassword({ email: String(values.email), password: String(values.password) }); if (error) throw error; router.push(nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard"); router.refresh(); }
      else if (mode === "register") { const { data, error } = await supabase.auth.signUp({ email: String(values.email), password: String(values.password), options: { data: { full_name: String(values.fullName) }, emailRedirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback` } }); if (error) throw error; if (data.session) { router.push("/dashboard"); router.refresh(); } else toast.success("Check your email", { description: "Use the confirmation link to finish creating your account." }); }
      else if (mode === "forgot") { const { error } = await supabase.auth.resetPasswordForEmail(String(values.email), { redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/reset-password` }); if (error) throw error; toast.success("Check your email", { description: "If an account exists, you’ll receive password reset instructions shortly." }); }
      else { const { error } = await supabase.auth.updateUser({ password: String(values.password) }); if (error) throw error; await supabase.auth.signOut(); toast.success("Password updated", { description: "Sign in with your new password." }); router.push("/login"); router.refresh(); }
      setFailureCount(0);
    } catch { const failures = failureCount + 1; setFailureCount(failures); if ((mode === "login" || mode === "register") && failures >= 3) setCooldown(30); setSubmitError(mode === "login" ? "Email or password is incorrect." : "Unable to complete this request. Please try again."); }
  }
  const passwordType = showPassword ? "text" : "password";
  return <form className="space-y-5" method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
    {mode === "register" && <Field id="fullName" label="Full name" error={errors.fullName?.message?.toString()}><Input id="fullName" autoComplete="name" placeholder="Alex Morgan" {...register("fullName")} /></Field>}
    {(mode === "login" || mode === "register" || mode === "forgot") && <Field id="email" label="Email" error={errors.email?.message?.toString()}><Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} /></Field>}
    {(mode === "login" || mode === "register" || mode === "reset") && <Field id="password" label="Password" error={errors.password?.message?.toString()} extra={mode === "login" ? <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link> : undefined}><div className="relative"><Input id="password" type={passwordType} autoComplete={mode === "login" ? "current-password" : "new-password"} className="pr-10" {...register("password")} /><Button type="button" variant="ghost" size="icon-sm" className="absolute right-1 top-1/2 -translate-y-1/2" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></Field>}
    {(mode === "register" || mode === "reset") && <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message?.toString()}><Input id="confirmPassword" type={passwordType} autoComplete="new-password" {...register("confirmPassword")} /></Field>}
    {mode === "register" && <div><div className="flex items-start gap-2.5"><Checkbox id="acceptTerms" checked={termsAccepted} onCheckedChange={(value) => { const checked = value === true; setTermsAccepted(checked); setValue("acceptTerms", checked, { shouldValidate: true }); }} /><Label htmlFor="acceptTerms" className="font-normal leading-5">I agree to the terms of service and privacy policy.</Label></div><AnimatedError message={errors.acceptTerms?.message?.toString()} /></div>}
    <AnimatedError message={submitError} boxed /><motion.div whileTap={reduceMotion || isSubmitting || Boolean(cooldown) ? undefined : { scale: 0.985 }}><Button type="submit" className="w-full" size="lg" disabled={isSubmitting || Boolean(cooldown)}>{isSubmitting && <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}><LoaderCircle className="size-4" /></motion.span>}{cooldown ? `Try again in ${cooldown}s` : isSubmitting ? "Submitting…" : selected.button}</Button></motion.div>
  </form>;
}

function Field({ id, label, error, extra, children }: { id: string; label: string; error?: string; extra?: React.ReactNode; children: React.ReactNode }) { return <div><div className="mb-2 flex items-center justify-between"><Label htmlFor={id}>{label}</Label>{extra}</div>{children}<AnimatedError message={error} /></div>; }
function AnimatedError({ message, boxed = false }: { message?: string; boxed?: boolean }) { return <AnimatePresence initial={false}>{message && <motion.p key={message} role="alert" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -4, 4, -2, 0] }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.28 }} className={boxed ? "mt-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive" : "mt-1.5 flex items-center gap-1.5 text-sm text-destructive"}><CircleAlert className="size-4 shrink-0" aria-hidden="true" />{message}</motion.p>}</AnimatePresence>; }
