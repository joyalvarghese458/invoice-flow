import { customerSchema } from "./schemas";

export const CSV_FIELDS = ["name", "company_name", "email", "phone", "address_line_1", "address_line_2", "city", "state", "postal_code", "country", "tax_registration_number", "notes"] as const;
export type CsvField = typeof CSV_FIELDS[number];
export const fieldLabels: Record<CsvField, string> = { name: "Name", company_name: "Company name", email: "Email", phone: "Phone", address_line_1: "Address line 1", address_line_2: "Address line 2", city: "City", state: "State", postal_code: "Postal code", country: "Country", tax_registration_number: "Tax registration number", notes: "Notes" };

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let quoted = false;
  for (let i = 0; i < text.length; i++) { const char = text[i]; if (quoted) { if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (char === '"') quoted = false; else cell += char; } else if (char === '"' && cell.length === 0) quoted = true; else if (char === ",") { row.push(cell); cell = ""; } else if (char === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (char !== "\r") cell += char; }
  if (quoted) throw new Error("The CSV contains an unclosed quoted field.");
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((entry) => entry.some((value) => value.trim()));
}

export function toCustomerInput(row: string[], mapping: Record<number, CsvField | "">) {
  const values: Record<string, string> = {}; Object.entries(mapping).forEach(([index, field]) => { if (field) values[field] = row[Number(index)]?.trim() ?? ""; });
  return { name: values.name ?? "", companyName: values.company_name ?? "", email: values.email ?? "", phone: values.phone ?? "", addressLine1: values.address_line_1 ?? "", addressLine2: values.address_line_2 ?? "", city: values.city ?? "", state: values.state ?? "", postalCode: values.postal_code ?? "", country: values.country ?? "", taxRegistrationNumber: values.tax_registration_number ?? "", notes: values.notes ?? "" };
}
export function validateCsvRow(row: string[], mapping: Record<number, CsvField | "">) { return customerSchema.safeParse(toCustomerInput(row, mapping)); }
