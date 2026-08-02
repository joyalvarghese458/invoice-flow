import type { Metadata } from "next"; import { AuthForm } from "@/components/auth/auth-form";
export const metadata: Metadata = { title: "Reset password" };
export default function ResetPage(){return <div className="w-full"><h1 className="text-3xl font-semibold tracking-tight">Choose a new password</h1><p className="mt-2 text-muted-foreground">Use at least eight characters for your new password.</p><div className="mt-8"><AuthForm mode="reset" /></div></div>}
