import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatAddress, formatBankDetails, type InvoicePresentation } from "../presentation";

const s = StyleSheet.create({
  page: { paddingTop: 38, paddingBottom: 48, paddingHorizontal: 38, fontFamily: "Helvetica", fontSize: 8.5, color: "#172033" },
  topRule: { height: 6, marginBottom: 20 }, header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 },
  logo: { width: 120, height: 55, objectFit: "contain" }, title: { fontSize: 25, fontFamily: "Helvetica-Bold", letterSpacing: 1 }, number: { marginTop: 5, fontSize: 11, fontFamily: "Helvetica-Bold" },
  status: { marginTop: 7, paddingVertical: 4, paddingHorizontal: 8, fontSize: 8, fontFamily: "Helvetica-Bold", color: "white", alignSelf: "flex-end" },
  columns: { flexDirection: "row", gap: 30, marginBottom: 18 }, column: { flex: 1 }, label: { fontSize: 7, color: "#667085", textTransform: "uppercase", marginBottom: 5, letterSpacing: .5 },
  strong: { fontFamily: "Helvetica-Bold", fontSize: 10, marginBottom: 3 }, line: { lineHeight: 1.45, color: "#475467" }, billTo: { padding: 12, marginBottom: 20, backgroundColor: "#f7f8fa" },
  table: { marginBottom: 18 }, tableHeader: { flexDirection: "row", paddingVertical: 7, borderBottomWidth: 1.5, fontFamily: "Helvetica-Bold", fontSize: 7 },
  tableRow: { flexDirection: "row", paddingVertical: 7, borderBottomWidth: .5, borderBottomColor: "#e5e7eb" }, description: { width: "35%", paddingRight: 7 }, qty: { width: "8%", textAlign: "right" }, money: { width: "14.25%", textAlign: "right" },
  totals: { width: 245, alignSelf: "flex-end", marginBottom: 18 }, totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 }, grand: { borderTopWidth: 1.5, marginTop: 4, paddingTop: 8, fontFamily: "Helvetica-Bold", fontSize: 11 },
  section: { marginTop: 12 }, sectionTitle: { fontFamily: "Helvetica-Bold", marginBottom: 5 }, body: { lineHeight: 1.45, color: "#475467" }, signature: { width: 125, height: 55, objectFit: "contain", marginTop: 10 },
  signatureLine: { width: 150, borderTopWidth: .5, paddingTop: 4, color: "#667085" }, footer: { position: "absolute", bottom: 22, left: 38, right: 38, textAlign: "center", color: "#98a2b3", fontSize: 7 },
});

export function InvoicePdfDocument({ model }: { model: InvoicePresentation }) {
  const { business: b, customer: c, template: t } = model;
  const classic = t.templateStyle === "classic";
  const accent = t.primaryColor || "#3157d5";
  const statusColor = model.status === "CANCELLED" ? "#b42318" : model.status === "PAID" ? "#067647" : accent;
  const logoFirst = t.logoPosition !== "right";
  // react-pdf Image is not an HTML image and has no alt prop.
  // eslint-disable-next-line jsx-a11y/alt-text
  const logo = model.logoUrl ? <Image style={s.logo} src={model.logoUrl} /> : <View />;
  const heading = <View style={{ alignItems: t.logoPosition === "center" ? "center" : "flex-end" }}><Text style={[s.title, classic ? { fontFamily: "Times-Bold" } : {}]}>INVOICE</Text><Text style={[s.number, { color: accent }]}>{model.invoiceNumber}</Text><Text style={[s.status, { backgroundColor: statusColor }]}>{model.status}</Text></View>;
  return <Document title={model.invoiceNumber} author={b.businessName || "Invoice"}>
    <Page size="A4" style={[s.page, classic ? { fontFamily: "Times-Roman" } : {}]} wrap>
      {t.templateStyle === "modern" && <View style={[s.topRule, { backgroundColor: accent }]} fixed />}
      <View style={[s.header, t.logoPosition === "center" ? { flexDirection: "column", alignItems: "center", gap: 10 } : {}]}>
        {logoFirst ? <>{logo}{heading}</> : <>{heading}{logo}</>}
      </View>
      <View style={s.columns}>
        <View style={s.column}><Text style={s.label}>From</Text><Text style={s.strong}>{b.businessName}</Text><Text style={s.line}>{formatAddress(b)}</Text>{b.phone && <Text style={s.line}>{b.phone}</Text>}{b.email && <Text style={s.line}>{b.email}</Text>}{b.website && <Text style={s.line}>{b.website}</Text>}{b.taxRegistrationNumber && <Text style={s.line}>TRN: {b.taxRegistrationNumber}</Text>}</View>
        <View style={[s.column, { alignItems: "flex-end" }]}><Text style={s.label}>Invoice details</Text><Text style={s.line}>Issue date: {model.issueDate}</Text><Text style={s.line}>Due date: {model.dueDate}</Text><Text style={s.line}>Currency: {model.currency}</Text></View>
      </View>
      <View style={s.billTo}><Text style={s.label}>Bill to</Text><Text style={s.strong}>{c.name}</Text>{c.companyName && <Text style={s.line}>{c.companyName}</Text>}<Text style={s.line}>{formatAddress(c)}</Text>{c.phone && <Text style={s.line}>{c.phone}</Text>}{c.email && <Text style={s.line}>{c.email}</Text>}{c.taxRegistrationNumber && <Text style={s.line}>TRN: {c.taxRegistrationNumber}</Text>}</View>
      <View style={s.table}>
        <View style={[s.tableHeader, { borderBottomColor: accent }]} fixed><Text style={s.description}>Description</Text><Text style={s.qty}>Qty</Text><Text style={s.money}>Unit price</Text><Text style={s.money}>Discount</Text><Text style={s.money}>{t.taxLabel || "Tax"}</Text><Text style={s.money}>Total</Text></View>
        {model.items.map((item) => <View key={item.key} style={s.tableRow} wrap={false}><Text style={s.description}>{item.description}</Text><Text style={s.qty}>{item.quantity}</Text><Text style={s.money}>{item.unitPrice}</Text><Text style={s.money}>{item.discount}</Text><Text style={s.money}>{item.tax}</Text><Text style={s.money}>{item.total}</Text></View>)}
      </View>
      <View style={s.totals} wrap={false}><Total label="Subtotal" value={model.totals.subtotal} /><Total label="Discount" value={model.totals.discount} /><Total label={t.taxLabel || "Tax"} value={model.totals.tax} /><View style={s.grand}><Total label="Grand total" value={model.totals.grandTotal} /></View></View>
      {model.notes && <Section title="Notes" value={model.notes} />}{model.terms && <Section title="Terms & conditions" value={model.terms} />}
      {t.showBankDetails && b.bankDetails && <Section title="Bank details" value={formatBankDetails(b.bankDetails)} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      {t.showSignature && model.signatureUrl && <View style={s.section} wrap={false}><Image style={s.signature} src={model.signatureUrl} /><Text style={s.signatureLine}>Authorized signature</Text></View>}
      <Text style={s.footer} fixed render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </Page>
  </Document>;
}
const Total = ({ label, value }: { label: string; value: string }) => <View style={s.totalRow}><Text>{label}</Text><Text>{value}</Text></View>;
const Section = ({ title, value }: { title: string; value: string }) => <View style={s.section}><Text style={s.sectionTitle}>{title}</Text><Text style={s.body}>{value}</Text></View>;
