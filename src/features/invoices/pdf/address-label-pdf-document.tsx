import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatPostalAddressLines, type InvoicePresentation } from "../presentation";

/* eslint-disable jsx-a11y/alt-text -- react-pdf Image does not support HTML alt attributes */

const s = StyleSheet.create({
  page: { padding: 22, fontFamily: "Helvetica", fontSize: 10, color: "#172033" },
  shell: { flex: 1, borderWidth: 2, borderColor: "#172033" },
  header: { minHeight: 68, padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 2, borderBottomColor: "#172033" },
  logo: { width: 90, height: 42, objectFit: "contain" },
  title: { fontSize: 18, fontFamily: "Helvetica-Bold", letterSpacing: 1.2 },
  meta: { marginTop: 4, color: "#475467", textAlign: "right" },
  block: { padding: 13, borderBottomWidth: 1.5, borderBottomColor: "#172033" },
  toBlock: { flexGrow: 1, minHeight: 142 },
  label: { fontSize: 8, fontFamily: "Helvetica-Bold", letterSpacing: 1.5, marginBottom: 7 },
  name: { fontSize: 14, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  company: { fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  line: { lineHeight: 1.45, color: "#344054" },
});

export function AddressLabelPdfDocument({ model }: { model: InvoicePresentation }) {
  const { business, customer } = model;
  return <Document title={`${model.invoiceNumber} address label`} author={business.businessName || "InvoiceFlow"}>
    <Page size="A5" style={s.page}>
      <View style={s.shell}>
        <View style={s.header}>
          {model.logoUrl ? <Image style={s.logo} src={model.logoUrl} /> : <Text style={s.title}>{business.businessName}</Text>}
          <View><Text style={s.title}>SHIP TO</Text><Text style={s.meta}>{model.invoiceNumber} · {model.issueDate}</Text></View>
        </View>
        <AddressBlock label="FROM" name={business.businessName} addressLines={formatPostalAddressLines(business)} email={business.email} phone={business.phone} />
        <AddressBlock label="TO" name={customer.name} company={customer.companyName} addressLines={formatPostalAddressLines(customer)} email={customer.email} phone={customer.phone} to />
      </View>
    </Page>
  </Document>;
}

function AddressBlock({ label, name, company, addressLines, email, phone, to = false }: { label: string; name: string; company?: string | null; addressLines: string[]; email?: string | null; phone?: string | null; to?: boolean }) {
  return <View style={[s.block, to ? s.toBlock : {}]}>
    <Text style={s.label}>{label}</Text><Text style={s.name}>{name}</Text>
    {company && <Text style={s.company}>{company}</Text>}{addressLines.map((line, index) => <Text key={`${index}-${line}`} style={s.line}>{line}</Text>)}
    {phone && <Text style={s.line}>{phone}</Text>}{email && <Text style={s.line}>{email}</Text>}
  </View>;
}
