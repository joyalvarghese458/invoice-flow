import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import sharp from "sharp";
import { getInvoiceAssetUrls, getInvoiceById } from "@/features/invoices/queries";
import { createInvoicePresentation } from "@/features/invoices/presentation";
import { AddressLabelPdfDocument } from "@/features/invoices/pdf/address-label-pdf-document";
import { createClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/server-logger";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request: Request, context: RouteContext<"/api/invoices/[invoiceId]/label">) {
  try {
    const { invoiceId } = await context.params;
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ message: "Authentication required.", code: "AUTH_REQUIRED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    const invoice = await getInvoiceById(invoiceId);
    if (!invoice) return Response.json({ message: "Invoice not found.", code: "INVOICE_NOT_FOUND" }, { status: 404, headers: { "Cache-Control": "no-store" } });
    const assets = await getInvoiceAssetUrls(invoice);
    const model = createInvoicePresentation(invoice, { logoUrl: await assetDataUri(assets.logoUrl) });
    const document = createElement(AddressLabelPdfDocument, { model }) as unknown as ReactElement<DocumentProps>;
    const buffer = await renderToBuffer(document);
    const safeNumber = invoice.invoiceNumber.replace(/[^a-zA-Z0-9._-]/g, "-");
    return new Response(new Uint8Array(buffer), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${safeNumber}-address-label.pdf"`, "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    logServerError("ADDRESS_LABEL_PDF_FAILED", error);
    return Response.json({ message: "Unable to generate the address label. Please try again.", code: "ADDRESS_LABEL_PDF_FAILED" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

async function assetDataUri(signedUrl: string | null) {
  if (!signedUrl) return null;
  try {
    const response = await fetch(signedUrl, { cache: "no-store" });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) return null;
    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentLength > 5 * 1024 * 1024) return null;
    const source = Buffer.from(await response.arrayBuffer());
    if (source.length > 5 * 1024 * 1024) return null;
    const png = await sharp(source, { limitInputPixels: 25_000_000 }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch { return null; }
}
