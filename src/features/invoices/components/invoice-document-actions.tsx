"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, Loader2, MapPin, Printer, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function InvoiceDocumentActions({ invoiceId, invoiceNumber, printMode = "preview" }: { invoiceId: string; invoiceNumber: string; printMode?: "preview" | "current" }) {
  const [busy, setBusy] = useState<"download" | "share" | null>(null);
  const filename = `${invoiceNumber}.pdf`;
  async function getPdf() { const response = await fetch(`/api/invoices/${encodeURIComponent(invoiceId)}/pdf`, { cache: "no-store", credentials: "same-origin" }); if (!response.ok) { const body = await response.json().catch(() => null) as { message?: string } | null; throw new Error(body?.message ?? "Unable to generate the PDF."); } return response.blob(); }
  function downloadBlob(blob: Blob) { const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.style.display = "none"; document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 0); }
  async function download() { if (busy) return; setBusy("download"); try { downloadBlob(await getPdf()); } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to generate the PDF."); } finally { setBusy(null); } }
  async function share() { if (busy) return; setBusy("share"); try { const blob = await getPdf(); const file = new File([blob], filename, { type: "application/pdf" }); if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) await navigator.share({ title: invoiceNumber, text: `Invoice ${invoiceNumber}`, files: [file] }); else downloadBlob(blob); } catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(error instanceof Error ? error.message : "Unable to share the PDF."); } finally { setBusy(null); } }
  function print() { if (printMode === "current") window.print(); else window.open(`/invoices/${encodeURIComponent(invoiceId)}/preview?print=1`, "_blank", "noopener,noreferrer"); }
  return <div className="flex flex-wrap gap-2 print:hidden" aria-busy={Boolean(busy)}><Button variant="outline" onClick={download} disabled={Boolean(busy)}>{busy === "download" ? <Loader2 className="animate-spin" /> : <Download />}Download PDF</Button><Button variant="outline" onClick={print} disabled={Boolean(busy)}><Printer />Print</Button><Button variant="outline" asChild><Link href={`/invoices/${encodeURIComponent(invoiceId)}/label`}><MapPin />Print Address Label</Link></Button><Button onClick={share} disabled={Boolean(busy)}>{busy === "share" ? <Loader2 className="animate-spin" /> : <Share2 />}Share</Button></div>;
}
