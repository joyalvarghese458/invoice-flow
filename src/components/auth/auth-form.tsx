"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { z } from "zod";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "@/features/auth/schemas";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/shared/form-error";
import { LoadingButton } from "@/components/shared/loading-button";
import { createClient } from "@/lib/supabase/client";
import { env } from "@/lib/env";

type Mode = "login" | "register" | "forgot" | "reset";
const config = {
  login: { schema: loginSchema, defaults: { email: "", password: "" }, button: "Sign in" },
  register: { schema: registerSchema, defaults: { fullName: "", email: "", password: "", confirmPassword: "", acceptTerms: false }, button: "Create account" },
  forgot: { schema: forgotPasswordSchema, defaults: { email: "" }, button: "Send reset link" },
  reset: { schema: resetPasswordSchema, defaults: { password: "", confirmPassword: "" }, button: "Update password" },
} as const;

export function AuthForm({ mode, nextPath = "/dashboard" }: { mode: Mode; nextPath?: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const selected = config[mode];
  const form = useForm<Record<string, string | boolean>>({ resolver: zodResolver(selected.schema as z.ZodType<Record<string, string | boolean>>), defaultValues: selected.defaults });
  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue } = form;
  async function onSubmit(values: Record<string, string | boolean>) {
    setSubmitError(undefined);
    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: String(values.email), password: String(values.password) });
        if (error) throw error;
        router.push(nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard"); router.refresh();
      } else if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({ email: String(values.email), password: String(values.password), options: { data: { full_name: String(values.fullName) }, emailRedirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback` } });
        if (error) throw error;
        if (data.session) { router.push("/dashboard"); router.refresh(); }
        else toast.success("Check your email", { description: "Use the confirmation link to finish creating your account." });
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(String(values.email), { redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/reset-password` });
        if (error) throw error;
        toast.success("Check your email", { description: "If an account exists, you’ll receive password reset instructions shortly." });
      } else {
        const { error } = await supabase.auth.updateUser({ password: String(values.password) });
        if (error) throw error;
        await supabase.auth.signOut(); toast.success("Password updated", { description: "Sign in with your new password." }); router.push("/login"); router.refresh();
      }
    } catch { setSubmitError(mode === "login" ? "Email or password is incorrect." : "Unable to complete this request. Please try again."); }
  }
  const passwordType = showPassword ? "text" : "password";
  return <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
    {mode === "register" && <Field id="fullName" label="Full name" error={errors.fullName?.message?.toString()}><Input id="fullName" autoComplete="name" placeholder="Alex Morgan" {...register("fullName")} /></Field>}
    {(mode === "login" || mode === "register" || mode === "forgot") && <Field id="email" label="Email" error={errors.email?.message?.toString()}><Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} /></Field>}
    {(mode === "login" || mode === "register" || mode === "reset") && <Field id="password" label="Password" error={errors.password?.message?.toString()} extra={mode === "login" ? <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link> : undefined}><div className="relative"><Input id="password" type={passwordType} autoComplete={mode === "login" ? "current-password" : "new-password"} className="pr-10" {...register("password")} /><Button type="button" variant="ghost" size="icon-sm" className="absolute right-1 top-1/2 -translate-y-1/2" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></Field>}
    {(mode === "register" || mode === "reset") && <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message?.toString()}><Input id="confirmPassword" type={passwordType} autoComplete="new-password" {...register("confirmPassword")} /></Field>}
    {mode === "register" && <div><div className="flex items-start gap-2.5"><Checkbox id="acceptTerms" checked={termsAccepted} onCheckedChange={(value) => { const checked = value === true; setTermsAccepted(checked); setValue("acceptTerms", checked, { shouldValidate: true }); }} /><Label htmlFor="acceptTerms" className="font-normal leading-5">I agree to the terms of service and privacy policy.</Label></div><FormError message={errors.acceptTerms?.message?.toString()} /></div>}
    <FormError message={submitError} />
    <LoadingButton type="submit" className="w-full" size="lg" loading={isSubmitting} loadingText="Submitting…">{selected.button}</LoadingButton>
  </form>;
}

function Field({ id, label, error, extra, children }: { id: string; label: string; error?: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return <div><div className="mb-2 flex items-center justify-between"><Label htmlFor={id}>{label}</Label>{extra}</div>{children}<FormError message={error} /></div>;
}
