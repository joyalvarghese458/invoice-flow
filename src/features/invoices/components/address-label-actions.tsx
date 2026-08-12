"use client";
import { useState } from "react";
import { Download, Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function AddressLabelActions({ invoiceId, invoiceNumber }: { invoiceId: string; invoiceNumber: string }) {
  const [busy, setBusy] = useState(false);
  async function download() {
    if (busy) return; setBusy(true);
    try {
      const response = await fetch(`/api/invoices/${encodeURIComponent(invoiceId)}/label`, { cache: "no-store", credentials: "same-origin" });
      if (!response.ok) { const body = await response.json().catch(() => null) as { message?: string } | null; throw new Error(body?.message ?? "Unable to generate the address label."); }
      const url = URL.createObjectURL(await response.blob()); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${invoiceNumber}-address-label.pdf`; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to generate the address label."); } finally { setBusy(false); }
  }
  return <div className="flex flex-wrap gap-2 print:hidden"><Button variant="outline" onClick={download} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Download />}Download PDF</Button><Button variant="outline" onClick={() => window.print()} disabled={busy}><Printer />Print</Button></div>;
}
