"use client";
import Link from "next/link";
import { useState } from "react";
import { Download, Eye, Loader2, MapPin, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function InvoiceRowActions({ invoiceId, invoiceNumber }: { invoiceId: string; invoiceNumber: string }) {
  const [busy, setBusy] = useState<"invoice" | "label" | null>(null);
  async function download(kind: "invoice" | "label") {
    if (busy) return; setBusy(kind);
    const suffix = kind === "label" ? "/label" : "/pdf";
    try {
      const response = await fetch(`/api/invoices/${encodeURIComponent(invoiceId)}${suffix}`, { cache: "no-store", credentials: "same-origin" });
      if (!response.ok) { const body = await response.json().catch(() => null) as { message?: string } | null; throw new Error(body?.message ?? "Unable to generate the PDF."); }
      const url = URL.createObjectURL(await response.blob()); const anchor = document.createElement("a"); anchor.href = url; anchor.download = kind === "label" ? `${invoiceNumber}-address-label.pdf` : `${invoiceNumber}.pdf`; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to generate the PDF."); } finally { setBusy(null); }
  }
  return <div className="flex items-center justify-end gap-1" aria-busy={Boolean(busy)}>
    <Button size="sm" variant="ghost" asChild><Link href={`/invoices/${invoiceId}`} prefetch={false}><Eye />View</Link></Button>
    <DropdownMenu><DropdownMenuTrigger asChild><Button size="icon-sm" variant="ghost" aria-label={`More actions for ${invoiceNumber}`}>{busy ? <Loader2 className="animate-spin" /> : <MoreHorizontal />}</Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-52"><DropdownMenuItem disabled={Boolean(busy)} onSelect={() => download("invoice")}><Download />Download Invoice</DropdownMenuItem><DropdownMenuItem disabled={Boolean(busy)} onSelect={() => download("label")}><MapPin />Download Address</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
  </div>;
}
