import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function AppLayout({ children }: { children: React.ReactNode }) { const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login"); const name = typeof user.user_metadata.full_name === "string" && user.user_metadata.full_name.trim() ? user.user_metadata.full_name.trim() : user.email?.split("@")[0] ?? "User"; const initials = name.split(/\s+/).slice(0,2).map((part)=>part[0]).join("").toUpperCase(); const userView = { name, email: user.email ?? "", initials }; return <SidebarProvider><DashboardSidebar user={userView} /><SidebarInset><DashboardHeader user={userView} /><div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div></SidebarInset></SidebarProvider>; }
