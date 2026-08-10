import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-form";
export const metadata: Metadata = { title: "Sign in" };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) { const params = await searchParams; return <AuthPanel initialMode="login" nextPath={params.next} routeError={params.error} />; }
