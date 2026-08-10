import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-form";
export const metadata: Metadata = { title: "Forgot password" };
export default function ForgotPage() { return <AuthPanel initialMode="forgot" />; }
