import { Building2, FilePlus2, FileText, LayoutDashboard, Palette, Users } from "lucide-react";
export const dashboardNavigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "New Invoice", href: "/invoices/new", icon: FilePlus2 },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Business Settings", href: "/settings/business", icon: Building2 },
  { label: "Invoice Template", href: "/settings/invoice-template", icon: Palette },
] as const;
