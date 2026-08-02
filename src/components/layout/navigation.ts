import { BarChart3, Building2, FilePlus2, FileText, LayoutDashboard, Palette, UserCog, Users } from "lucide-react";
export const dashboardNavigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "New Invoice", href: "/invoices/new", icon: FilePlus2 },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Business Settings", href: "/settings/business", icon: Building2 },
  { label: "Invoice Template", href: "/settings/invoice-template", icon: Palette },
  { label: "Account", href: "/settings/account", icon: UserCog },
] as const;
