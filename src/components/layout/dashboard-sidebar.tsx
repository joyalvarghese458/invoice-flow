"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppLogo } from "@/components/shared/app-logo";
import { dashboardNavigation } from "@/components/layout/navigation";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar } from "@/components/ui/sidebar";
import { UserMenu } from "./user-menu";
import type { UserView } from "./user-view";

export function DashboardSidebar({ user }: { user: UserView }) {
  const pathname = usePathname(); const { setOpenMobile } = useSidebar();
  return <Sidebar collapsible="icon"><SidebarHeader className="h-16 justify-center border-b px-3"><AppLogo href="/dashboard" prefetch={false} className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" /></SidebarHeader><SidebarContent><SidebarGroup><SidebarGroupLabel>Workspace</SidebarGroupLabel><SidebarGroupContent><SidebarMenu>{dashboardNavigation.map(({ label, href, icon: Icon }) => { const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`)); return <SidebarMenuItem key={href}><SidebarMenuButton asChild isActive={active} tooltip={label} size="lg" className="relative border border-transparent transition-[color,background-color,border-color,transform,box-shadow] duration-150 before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:scale-y-0 before:rounded-full before:bg-primary before:transition-transform hover:translate-x-0.5 hover:border-sidebar-border hover:bg-sidebar-accent/45 hover:text-sidebar-foreground data-[active=true]:border-primary/15 data-[active=true]:bg-primary/10 data-[active=true]:font-semibold data-[active=true]:text-primary data-[active=true]:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_8%,transparent)] data-[active=true]:before:scale-y-100 data-[active=true]:hover:translate-x-0 data-[active=true]:hover:border-primary/15 data-[active=true]:hover:bg-primary/10 data-[active=true]:hover:text-primary"><Link href={href} prefetch={false} aria-current={active ? "page" : undefined} onClick={() => setOpenMobile(false)}><Icon /><span>{label}</span></Link></SidebarMenuButton></SidebarMenuItem>; })}</SidebarMenu></SidebarGroupContent></SidebarGroup></SidebarContent><SidebarFooter className="shrink-0 border-t"><UserMenu user={user} onNavigate={() => setOpenMobile(false)} /></SidebarFooter><SidebarRail /></Sidebar>;
}
