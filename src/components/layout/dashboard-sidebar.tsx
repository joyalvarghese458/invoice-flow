"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppLogo } from "@/components/shared/app-logo";
import { dashboardNavigation } from "@/components/layout/navigation";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { UserView } from "./user-view";

export function DashboardSidebar({ user }: { user: UserView }) {
  const pathname = usePathname(); const { setOpenMobile } = useSidebar();
  return <Sidebar collapsible="icon"><SidebarHeader className="h-16 justify-center border-b px-3"><AppLogo className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" /></SidebarHeader><SidebarContent><SidebarGroup><SidebarGroupLabel>Workspace</SidebarGroupLabel><SidebarGroupContent><SidebarMenu>{dashboardNavigation.map(({ label, href, icon: Icon }) => { const active = href === "/invoices" ? pathname === href : pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`)); return <SidebarMenuItem key={href}><SidebarMenuButton asChild isActive={active} tooltip={label} size="lg"><Link href={href} onClick={() => setOpenMobile(false)}><Icon /><span>{label}</span></Link></SidebarMenuButton></SidebarMenuItem>; })}</SidebarMenu></SidebarGroupContent></SidebarGroup></SidebarContent><SidebarFooter className="border-t"><div className="flex items-center gap-2 rounded-lg p-1.5"><Avatar className="size-8"><AvatarFallback>{user.initials}</AvatarFallback></Avatar><div className="min-w-0 group-data-[collapsible=icon]:hidden"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div></div></SidebarFooter><SidebarRail /></Sidebar>;
}
