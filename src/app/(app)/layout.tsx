import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getAuthenticatedContext, getProfileDisplayName } from "@/features/settings/queries";
import { measureServerOperation } from "@/lib/server-logger";
import { getDashboardDiagnostics } from "@/lib/dashboard-diagnostics";

export const dynamic = "force-dynamic";
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const diagnostics = await getDashboardDiagnostics();
  const { user } = await getAuthenticatedContext();
  const displayName = await measureServerOperation(diagnostics ? "dashboard:profile" : "app-layout:profile", getProfileDisplayName, diagnostics ?? {});
  const name: string = displayName || (typeof user.user_metadata.full_name === "string" && user.user_metadata.full_name.trim() ? user.user_metadata.full_name.trim() : user.email?.split("@")[0] ?? "User");
  const initials = name.split(/\s+/).slice(0, 2).map((part: string) => part[0]).join("").toUpperCase(); const userView = { name, email: user.email ?? "", initials };
  return <SidebarProvider><DashboardSidebar user={userView} /><SidebarInset className="min-w-0 overflow-x-hidden"><DashboardHeader /><main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main></SidebarInset></SidebarProvider>;
}
