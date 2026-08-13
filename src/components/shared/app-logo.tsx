import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppLogo({ compact = false, className, href = "/", prefetch }: { compact?: boolean; className?: string; href?: string; prefetch?: boolean | null }) {
  return (
    <Link href={href} prefetch={prefetch} className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)} aria-label="InvoiceFlow home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"><ReceiptText className="size-5" /></span>
      {!compact && <span className="text-lg">InvoiceFlow</span>}
    </Link>
  );
}
