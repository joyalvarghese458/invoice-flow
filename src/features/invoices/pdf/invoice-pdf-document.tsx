import { Document, Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "node:path";
import { formatAddress, formatBankDetails, type InvoicePresentation } from "../presentation";

/* eslint-disable jsx-a11y/alt-text -- react-pdf Image does not support HTML alt attributes */

Font.register({ family: "Noto Sans Devanagari", src: path.join(process.cwd(), "public", "fonts", "noto-sans-devanagari-400-normal.woff") });

const s = StyleSheet.create({
  page: { paddingTop: 38, paddingBottom: 48, paddingHorizontal: 38, fontFamily: "Helvetica", fontSize: 8.5, color: "#172033" },
  rule: { height: 1, marginBottom: 20 }, header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 },
  logo: { width: 120, height: 55, objectFit: "contain" }, title: { fontSize: 25, fontFamily: "Helvetica-Bold", letterSpacing: 1 }, number: { marginTop: 5, fontSize: 11, fontFamily: "Helvetica-Bold" },
  status: { marginTop: 7, paddingVertical: 4, paddingHorizontal: 8, fontSize: 8, fontFamily: "Helvetica-Bold", color: "white", alignSelf: "flex-end" },
  columns: { flexDirection: "row", gap: 30, marginBottom: 18 }, column: { flex: 1 }, label: { fontSize: 7, color: "#667085", textTransform: "uppercase", marginBottom: 5, letterSpacing: .7 },
  strong: { fontFamily: "Helvetica-Bold", fontSize: 10, marginBottom: 3 }, line: { lineHeight: 1.45, color: "#475467" }, billTo: { padding: 12, marginBottom: 20 }, summary: { width: 175, padding: 12, textAlign: "right" },
  table: { marginBottom: 18 }, tableHeader: { flexDirection: "row", paddingVertical: 7, borderBottomWidth: 1, fontFamily: "Helvetica-Bold", fontSize: 7 },
  tableRow: { flexDirection: "row", paddingVertical: 7, borderBottomWidth: .5, borderBottomColor: "#e5e7eb" }, description: { width: "35%", paddingRight: 7 }, qty: { width: "8%", textAlign: "right" }, money: { width: "14.25%", textAlign: "right" },
  totals: { width: 245, alignSelf: "flex-end", marginBottom: 18 }, totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 }, grand: { borderTopWidth: 1.5, marginTop: 4, paddingTop: 8, fontFamily: "Helvetica-Bold", fontSize: 11 },
  section: { marginTop: 12 }, sectionTitle: { fontFamily: "Helvetica-Bold", marginBottom: 5, textTransform: "uppercase", letterSpacing: .7, fontSize: 7 }, body: { lineHeight: 1.45, color: "#475467" },
  signature: { width: 125, height: 55, objectFit: "contain", marginTop: 8, alignSelf: "flex-end" }, signatureLine: { width: 150, borderTopWidth: .5, borderTopColor: "#98a2b3", marginTop: 35 },
  closing: { flexDirection: "row", borderTopWidth: .5, borderTopColor: "#e5e7eb", paddingTop: 12, marginTop: 16 }, closingColumn: { width: "50%" }, closingRight: { width: "50%", alignItems: "flex-end", textAlign: "right" },
  footer: { position: "absolute", bottom: 22, left: 38, right: 38, textAlign: "center", color: "#98a2b3", fontSize: 7 },
  rupee: { fontFamily: "Noto Sans Devanagari" },
});

function pdfMoney(value: string) {
  const index = value.indexOf("₹");
  if (index < 0) return value;
  return <>{value.slice(0, index)}<Text style={s.rupee}>₹</Text>{value.slice(index + 1)}</>;
}

export function InvoicePdfDocument({ model }: { model: InvoicePresentation }) {
  const { business: b, customer: c, template: t } = model;
  const bankDetails = t.showBankDetails ? formatBankDetails(b.bankDetails).trim() : "";
  const modern = t.templateStyle === "modern"; const classic = t.templateStyle === "classic"; const minimal = t.templateStyle === "minimal";
  const accent = t.primaryColor || "#3157d5";
  const statusColor = model.status === "CANCELLED" ? "#b42318" : model.status === "PAID" ? "#067647" : accent;
  const logo = model.logoUrl ? <Image style={s.logo} src={model.logoUrl} /> : <View />;
  const heading = <View style={{ alignItems: t.logoPosition === "center" ? "center" : "flex-end" }}><Text style={[s.title, classic ? { fontFamily: "Times-Bold", letterSpacing: 2 } : {}]}>INVOICE</Text><Text style={[s.number, minimal ? { color: "#172033" } : { color: accent }]}>{model.invoiceNumber}</Text><Text style={[s.status, minimal || classic ? { color: "#667085", backgroundColor: "#ffffff", borderWidth: .5, borderColor: "#d0d5dd" } : { backgroundColor: statusColor }]}>{model.status}</Text></View>;
  const centered = t.logoPosition === "center" || classic;
  const logoFirst = t.logoPosition !== "right" || classic;

  return <Document title={model.invoiceNumber} author={b.businessName || "Invoice"}><Page size="A4" style={[s.page, classic ? { fontFamily: "Times-Roman" } : {}]} wrap>
    {classic && <View style={[s.rule, { backgroundColor: accent }]} fixed />}
    <View style={[s.header, centered ? { flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" } : {}, minimal ? { borderBottomWidth: .5, borderBottomColor: "#e5e7eb", paddingBottom: 16 } : {}]}>{logoFirst ? <>{logo}{heading}</> : <>{heading}{logo}</>}</View>
    <View style={s.columns}><View style={s.column}><Text style={s.label}>From</Text><Text style={s.strong}>{b.businessName}</Text><Text style={s.line}>{formatAddress(b)}</Text>{b.phone && <Text style={s.line}>{b.phone}</Text>}{b.email && <Text style={s.line}>{b.email}</Text>}</View><View style={[s.column, { alignItems: "flex-end" }]}><Text style={s.label}>Invoice details</Text><Text style={s.line}>Issue date: {model.issueDate}</Text><Text style={s.line}>Due date: {model.dueDate}</Text><Text style={s.line}>Currency: {model.currency}</Text></View></View>
    <View style={[s.billTo, modern ? { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: .5, borderBottomWidth: .5, borderColor: "#e5e7eb", backgroundColor: "#ffffff" } : classic ? { borderBottomWidth: .5, borderBottomColor: "#d0d5dd" } : { paddingHorizontal: 0 }]}><View><Text style={s.label}>Bill to</Text><Text style={s.strong}>{c.name}</Text>{c.companyName && <Text style={s.line}>{c.companyName}</Text>}<Text style={s.line}>{formatAddress(c)}</Text>{c.email && <Text style={s.line}>{c.email}</Text>}</View>{modern && <View style={[s.summary, { backgroundColor: `${accent}12` }]}><Text style={s.label}>Amount due</Text><Text style={[s.strong, { color: accent, fontSize: 15 }]}>{pdfMoney(model.totals.grandTotal)}</Text><Text style={s.line}>Due {model.dueDate}</Text></View>}</View>
    <View style={s.table}><View style={[s.tableHeader, modern ? { backgroundColor: accent, color: "#ffffff", borderBottomColor: accent, paddingHorizontal: 5 } : classic ? { borderTopWidth: 1, borderTopColor: "#172033", borderBottomColor: "#172033" } : { borderBottomColor: "#d0d5dd", textTransform: "uppercase", letterSpacing: .5, color: "#667085" }]} fixed><Text style={s.description}>Description</Text><Text style={s.qty}>Qty</Text><Text style={s.money}>Unit price</Text><Text style={s.money}>Discount</Text><Text style={s.money}>{t.taxLabel || "Tax"}</Text><Text style={s.money}>Total</Text></View>{model.items.map((item, index) => <View key={item.key} style={[s.tableRow, classic ? { borderBottomWidth: 0 } : {}, minimal && index % 2 ? { backgroundColor: "#f8fafc" } : {}]} wrap={false}><Text style={s.description}>{item.description}</Text><Text style={s.qty}>{item.quantity}</Text><Text style={s.money}>{pdfMoney(item.unitPrice)}</Text><Text style={s.money}>{pdfMoney(item.discount)}</Text><Text style={s.money}>{pdfMoney(item.tax)}</Text><Text style={s.money}>{pdfMoney(item.total)}</Text></View>)}{classic && <View style={{ borderBottomWidth: 1, borderBottomColor: "#172033" }} />}</View>
    <View style={s.totals} wrap={false}><Total label="Subtotal" value={model.totals.subtotal} /><Total label="Discount" value={model.totals.discount} /><Total label={t.taxLabel || "Tax"} value={model.totals.tax} /><View style={[s.grand, { borderTopColor: modern || classic ? accent : "#d0d5dd", color: minimal || classic ? accent : "#172033" }]}><Total label="Grand total" value={model.totals.grandTotal} /></View></View>
    {model.notes && <Section title="Notes" value={model.notes} />}{model.terms && <Section title="Terms & conditions" value={model.terms} />}
    <View style={s.closing} wrap={false}><View style={s.closingColumn}>{bankDetails && <Section title="Bank details" value={bankDetails} />}</View><View style={s.closingRight}>{t.showSignature && <View style={s.section}><Text style={s.sectionTitle}>Authorized signature</Text>{model.signatureUrl ? <Image style={s.signature} src={model.signatureUrl} /> : <View style={s.signatureLine} />}</View>}</View></View>
    <Text style={s.footer} fixed render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
  </Page></Document>;
}

const Total = ({ label, value }: { label: string; value: string }) => <View style={s.totalRow}><Text>{label}</Text><Text>{pdfMoney(value)}</Text></View>;
const Section = ({ title, value }: { title: string; value: string }) => <View style={s.section}><Text style={s.sectionTitle}>{title}</Text><Text style={s.body}>{value}</Text></View>;
