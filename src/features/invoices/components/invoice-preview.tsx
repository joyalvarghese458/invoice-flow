import Image from "next/image";
import { formatAddress, formatBankDetails, type InvoicePresentation } from "../presentation";

/* eslint-disable @next/next/no-img-element -- signed preview assets require their original authenticated URLs */

export type InvoiceVariant = "modern" | "classic" | "minimal";

type Props = {
  model: InvoicePresentation;
  variant: InvoiceVariant;
  compact?: boolean;
  nativeImages?: boolean;
};

const label = "text-[0.72em] font-medium uppercase tracking-[0.18em] text-slate-500";

export function InvoicePreview({ model, variant, compact = false, nativeImages = false }: Props) {
  const { business: business, template, items, totals } = model;
  const bankDetails = template.showBankDetails ? formatBankDetails(business.bankDetails).trim() : "";
  const accent = template.primaryColor || "#3157d5";
  const classic = variant === "classic";
  const minimal = variant === "minimal";
  const modern = variant === "modern";
  const logo = model.logoUrl ? <AssetImage src={model.logoUrl} alt="Business logo" className={compact ? "h-10 max-w-28" : "h-16 max-w-40"} native={nativeImages} /> : compact ? <div className="flex h-10 w-24 items-center justify-center bg-slate-100 text-slate-400">Logo</div> : null;
  const logoAlign = template.logoPosition === "center" ? "items-center text-center" : template.logoPosition === "right" ? "items-end text-right" : "items-start text-left";
  const spacing = compact ? "p-5 text-[10px] sm:p-7" : "p-8 text-sm sm:p-12";

  return <article className={`mx-auto overflow-hidden bg-white text-slate-800 ${spacing} ${compact ? "aspect-[1/1.414] rounded-lg border shadow-sm" : "min-h-[297mm] max-w-[210mm] shadow-sm print:min-h-0 print:max-w-none print:shadow-none"} ${classic ? "font-serif" : "font-sans"}`}>
    {classic ? <ClassicHeader logo={logo} logoAlign={logoAlign} business={business} model={model} accent={accent} compact={compact} /> : <ContemporaryHeader logo={logo} logoAlign={logoAlign} business={business} model={model} minimal={minimal} compact={compact} />}

    {modern ? <div className={`${compact ? "mt-6" : "mt-10"} grid grid-cols-[minmax(0,1fr)_auto] gap-6 border-y border-slate-200 py-5`}>
      <BillTo model={model} />
      <div className="min-w-36 self-center px-4 py-3 text-right" style={{ backgroundColor: `${accent}12` }}><p className={label}>Amount due</p><p className={`${compact ? "mt-1 text-base" : "mt-2 text-2xl"} font-bold tabular-nums`} style={{ color: accent }}>{totals.grandTotal}</p><p className="mt-1 text-slate-500">Due {model.dueDate}</p></div>
    </div> : classic ? <div className={`${compact ? "mt-6" : "mt-9"} border-b border-slate-300 pb-5`}><BillTo model={model} /></div> : <div className={`${compact ? "mt-8" : "mt-14"} grid grid-cols-2 gap-8`}><BillTo model={model} /><div className="text-right"><Meta model={model} minimal /></div></div>}

    <div className={compact ? "mt-6" : "mt-10"}>
      <table className="w-full border-collapse text-left">
        <thead><tr className={modern ? "text-white" : classic ? "border-y border-slate-800" : "border-b border-slate-300"} style={modern ? { backgroundColor: accent } : undefined}>
          <th className={`${compact ? "px-2 py-2" : "px-3 py-3"} font-semibold ${minimal ? label : ""}`}>Description</th>
          <th className={`${compact ? "px-1 py-2" : "px-2 py-3"} text-right font-semibold ${minimal ? label : ""}`}>Qty</th>
          {!compact && <><th className="px-2 py-3 text-right font-semibold">Unit price</th><th className="px-2 py-3 text-right font-semibold">Discount</th><th className="px-2 py-3 text-right font-semibold">{template.taxLabel || "Tax"}</th></>}
          <th className={`${compact ? "px-2 py-2" : "px-3 py-3"} text-right font-semibold ${minimal ? label : ""}`}>Total</th>
        </tr></thead>
        <tbody>{items.map((item, index) => <tr key={item.key} className={`break-inside-avoid ${classic ? "" : "border-b border-slate-100"} ${minimal && index % 2 ? "bg-slate-50/70" : ""}`}>
          <td className={`${compact ? "px-2 py-3" : "px-3 py-4"} whitespace-pre-wrap`}>{item.description}</td><td className="px-2 py-3 text-right tabular-nums">{item.quantity}</td>
          {!compact && <><td className="px-2 py-3 text-right tabular-nums">{item.unitPrice}</td><td className="px-2 py-3 text-right tabular-nums">{item.discount}</td><td className="px-2 py-3 text-right tabular-nums">{item.tax}</td></>}
          <td className="px-3 py-3 text-right font-medium tabular-nums">{item.total}</td>
        </tr>)}</tbody>
        {classic && <tfoot><tr><td colSpan={compact ? 3 : 6} className="border-b border-slate-800" /></tr></tfoot>}
      </table>
    </div>

    <div className={`${compact ? "mt-5 w-44" : "mt-8 w-72"} ml-auto space-y-2`}><TotalRow label="Subtotal" value={totals.subtotal} /><TotalRow label="Discount" value={totals.discount} /><TotalRow label={template.taxLabel || "Tax"} value={totals.tax} /><div className={`${modern ? "border-t-2" : "border-t"} mt-3 pt-3 font-bold ${compact ? "text-[1.1em]" : "text-lg"}`} style={{ borderColor: modern || classic ? accent : undefined, color: minimal || classic ? accent : undefined }}><TotalRow label="Total" value={totals.grandTotal} /></div></div>

    {!compact && (model.notes || model.terms) && <div className="mt-10 grid grid-cols-2 gap-8">{model.notes && <TextSection title="Notes" value={model.notes} />}{model.terms && <TextSection title="Terms & conditions" value={model.terms} />}</div>}

    <div className={`${compact ? "mt-8 pt-4" : "mt-12 pt-6"} grid grid-cols-2 gap-8 border-t border-slate-200`}>
      <div>{bankDetails && <TextSection title="Bank details" value={bankDetails} />}</div>
      <div className="justify-self-end text-right">{template.showSignature && <Signature src={model.signatureUrl} compact={compact} native={nativeImages} />}</div>
    </div>
  </article>;
}

function ContemporaryHeader({ logo, logoAlign, business, model, minimal, compact }: { logo: React.ReactNode; logoAlign: string; business: InvoicePresentation["business"]; model: InvoicePresentation; minimal: boolean; compact: boolean }) {
  return <header className={`grid grid-cols-2 gap-6 ${minimal ? "border-b border-slate-200 pb-6" : ""}`}><div className={`flex flex-col gap-2 ${logoAlign}`}>{logo}<p className="font-semibold text-slate-900">{business.businessName}</p>{!compact && <BusinessDetails business={business} />}</div><div className="text-right"><h1 className={`${compact ? "text-xl" : "text-4xl"} font-bold tracking-tight text-slate-950`}>INVOICE</h1><Meta model={model} minimal={minimal} /></div></header>;
}

function ClassicHeader({ logo, logoAlign, business, model, accent, compact }: { logo: React.ReactNode; logoAlign: string; business: InvoicePresentation["business"]; model: InvoicePresentation; accent: string; compact: boolean }) {
  return <><header className={`flex flex-col gap-2 text-center ${logoAlign}`}>{logo}<h2 className={`${compact ? "text-sm" : "text-xl"} font-bold text-slate-950`}>{business.businessName}</h2><BusinessDetails business={business} /></header><div className={`${compact ? "mt-5 pt-4" : "mt-8 pt-6"} grid grid-cols-2 border-t text-right`} style={{ borderColor: accent }}><h1 className={`${compact ? "text-xl" : "text-4xl"} text-left font-bold tracking-wide text-slate-950`}>INVOICE</h1><Meta model={model} /></div></>;
}

function Meta({ model, minimal = false }: { model: InvoicePresentation; minimal?: boolean }) { return <div className="mt-2 space-y-1"><p><span className={minimal ? label : "text-slate-500"}>Invoice #</span> <span className="ml-2 font-medium text-slate-900">{model.invoiceNumber}</span></p><p><span className={minimal ? label : "text-slate-500"}>Date</span> <span className="ml-2">{model.issueDate}</span></p><p><span className={minimal ? label : "text-slate-500"}>Due</span> <span className="ml-2">{model.dueDate}</span></p></div>; }
function BillTo({ model }: { model: InvoicePresentation }) { const c = model.customer; return <section><p className={label}>Bill to</p><p className="mt-2 font-semibold text-slate-950">{c.name}</p>{c.companyName && <p>{c.companyName}</p>}<p className="mt-1 text-slate-500">{formatAddress(c)}</p>{c.email && <p className="text-slate-500">{c.email}</p>}</section>; }
function BusinessDetails({ business }: { business: InvoicePresentation["business"] }) { return <p className="whitespace-pre-line leading-relaxed text-slate-500">{formatAddress(business)}{business.email ? `\n${business.email}` : ""}{business.phone ? `\n${business.phone}` : ""}</p>; }
function TotalRow({ label: title, value }: { label: string; value: string }) { return <div className="flex justify-between gap-8"><span>{title}</span><span className="text-right tabular-nums">{value}</span></div>; }
function TextSection({ title, value }: { title: string; value: string }) { return <section className="break-inside-avoid"><h3 className={label}>{title}</h3><p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-600">{value}</p></section>; }
function Signature({ src, compact, native }: { src?: string | null; compact: boolean; native: boolean }) { return <section className="w-36"><p className={label}>Authorized signature</p>{src ? <AssetImage src={src} alt="Signature" className={`${compact ? "h-10" : "h-16"} ml-auto mt-2 max-w-36`} native={native} /> : <div className={`${compact ? "mt-6" : "mt-10"} ml-auto w-28 border-b border-slate-400`} />}</section>; }
function AssetImage({ src, alt, className, native }: { src: string; alt: string; className: string; native: boolean }) { return native ? <img src={src} alt={alt} className={`${className} w-auto object-contain`} loading="eager" /> : <Image src={src} alt={alt} width={180} height={80} className={`${className} w-auto object-contain`} unoptimized priority />; }
