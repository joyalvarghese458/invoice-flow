import { formatPostalAddressLines, type InvoicePresentation } from "../presentation";

/* eslint-disable @next/next/no-img-element -- signed storage URLs are intentionally rendered as-is for printing */

export function AddressLabel({ model }: { model: InvoicePresentation }) {
  const { business, customer } = model;
  return <article className="address-label mx-auto flex flex-col overflow-hidden border-2 border-slate-900 bg-white text-slate-900">
    <header className="flex min-h-24 items-center justify-between gap-5 border-b-2 border-slate-900 p-5">
      <div>{model.logoUrl ? <img src={model.logoUrl} alt={business.businessName} width={144} height={56} decoding="async" className="max-h-14 max-w-36 object-contain" /> : <b className="text-xl">{business.businessName}</b>}</div>
      <div className="text-right"><h1 className="text-2xl font-bold tracking-widest">SHIP TO</h1><p className="text-sm text-slate-600">{model.invoiceNumber} · {model.issueDate}</p></div>
    </header>
    <HtmlAddress label="FROM" name={business.businessName} addressLines={formatPostalAddressLines(business)} email={business.email} phone={business.phone} />
    <HtmlAddress label="TO" name={customer.name} company={customer.companyName} addressLines={formatPostalAddressLines(customer)} email={customer.email} phone={customer.phone} large />
  </article>;
}

function HtmlAddress({ label, name, company, addressLines, email, phone, large = false }: { label: string; name: string; company?: string | null; addressLines: string[]; email?: string | null; phone?: string | null; large?: boolean }) {
  return <section className={`border-b-2 border-slate-900 p-5 ${large ? "min-h-48 flex-1" : ""}`}><p className="mb-3 text-xs font-bold tracking-[.2em]">{label}</p><p className="text-xl font-bold">{name}</p>{company && <p className="font-semibold">{company}</p>}{addressLines.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}{phone && <p>{phone}</p>}{email && <p>{email}</p>}</section>;
}
