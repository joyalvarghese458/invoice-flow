import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-form";
export const metadata: Metadata = { title: "Create an account" };
export default function RegisterPage() { return <AuthPanel initialMode="register" />; }
