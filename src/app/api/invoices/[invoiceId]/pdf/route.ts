import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { getInvoiceAssetUrls, getInvoiceById } from "@/features/invoices/queries";
import { createInvoicePresentation } from "@/features/invoices/presentation";
import { InvoicePdfDocument } from "@/features/invoices/pdf/invoice-pdf-document";
import { createClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/server-logger";
import sharp from "sharp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request: Request, context: RouteContext<"/api/invoices/[invoiceId]/pdf">) {
  try {
    const { invoiceId } = await context.params;
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ message: "Authentication required.", code: "AUTH_REQUIRED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    const invoice = await getInvoiceById(invoiceId);
    if (!invoice) return Response.json({ message: "Invoice not found.", code: "INVOICE_NOT_FOUND" }, { status: 404, headers: { "Cache-Control": "no-store" } });
    const signedAssets = await getInvoiceAssetUrls(invoice);
    const [logoUrl, signatureUrl] = await Promise.all([assetDataUri(signedAssets.logoUrl), assetDataUri(signedAssets.signatureUrl)]);
    const model = createInvoicePresentation(invoice, { logoUrl, signatureUrl });
    const document = createElement(InvoicePdfDocument, { model }) as unknown as ReactElement<DocumentProps>;
    const buffer = await renderToBuffer(document);
    const filename = `${invoice.invoiceNumber.replace(/[^a-zA-Z0-9._-]/g, "-")}.pdf`;
    return new Response(new Uint8Array(buffer), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${filename}"`, "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    logServerError("INVOICE_PDF_FAILED", error);
    return Response.json({ message: "Unable to generate the PDF. Please try again.", code: "INVOICE_PDF_FAILED" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

async function assetDataUri(signedUrl: string | null) {
  if (!signedUrl) return null;
  try {
    const response = await fetch(signedUrl, { cache: "no-store" });
    if (!response.ok) return null;
    const contentType = response.headers.get("content-type")?.split(";")[0];
    if (!contentType?.startsWith("image/")) return null;
    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentLength > 5 * 1024 * 1024) return null;
    const source = Buffer.from(await response.arrayBuffer());
    if (source.length > 5 * 1024 * 1024) return null;
    const png = await sharp(source, { limitInputPixels: 25_000_000 }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch { return null; }
}
