import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-form";
export const metadata: Metadata = { title: "Reset password" };
export default function ResetPage() { return <AuthPanel initialMode="reset" />; }
