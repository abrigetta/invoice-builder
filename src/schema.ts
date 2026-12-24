import { z } from "zod";

export const TEMPLATE_IDS = ["classic", "modern", "minimal", "midnight"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

// Canadian sales tax presets (general rates, checked Dec 2026). Rates can change:
// always confirm with the CRA (GST/HST) or the province (PST/RST/QST) before invoicing.
export const PROVINCES = [
  { code: "AB", name: "Alberta", taxes: [{ label: "GST", rate: 5 }] },
  { code: "BC", name: "British Columbia", taxes: [{ label: "GST", rate: 5 }, { label: "PST", rate: 7 }] },
  { code: "MB", name: "Manitoba", taxes: [{ label: "GST", rate: 5 }, { label: "RST", rate: 7 }] },
  { code: "NB", name: "New Brunswick", taxes: [{ label: "HST", rate: 15 }] },
  { code: "NL", name: "Newfoundland and Labrador", taxes: [{ label: "HST", rate: 15 }] },
  { code: "NS", name: "Nova Scotia", taxes: [{ label: "HST", rate: 14 }] },
  { code: "NT", name: "Northwest Territories", taxes: [{ label: "GST", rate: 5 }] },
  { code: "NU", name: "Nunavut", taxes: [{ label: "GST", rate: 5 }] },
  { code: "ON", name: "Ontario", taxes: [{ label: "HST", rate: 13 }] },
  { code: "PE", name: "Prince Edward Island", taxes: [{ label: "HST", rate: 15 }] },
  { code: "QC", name: "Quebec", taxes: [{ label: "GST", rate: 5 }, { label: "QST", rate: 9.975 }] },
  { code: "SK", name: "Saskatchewan", taxes: [{ label: "GST", rate: 5 }, { label: "PST", rate: 6 }] },
  { code: "YT", name: "Yukon", taxes: [{ label: "GST", rate: 5 }] },
] as const;

export const DEFAULT_TERMS =
  "Payment is due within 30 days of the invoice date.\n" +
  "Late payments may be charged interest at 1.5% per month.\n" +
  "Please include the invoice number with your payment. Thank you for your business.";

export const lineItemSchema = z.object({
  description: z.string().min(1, "Add a description"),
  quantity: z.coerce.number().positive("Must be more than 0"),
  unitPrice: z.coerce.number().min(0, "Can't be negative"),
});

export const taxSchema = z.object({
  label: z.string().min(1, "Name the tax"),
  rate: z.coerce.number().min(0, "Can't be negative").max(100, "Max 100"),
});

export const invoiceSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  businessAddress: z.string().max(300, "Keep the address under 300 characters").optional(),
  clientName: z.string().min(1, "Client name is required"),
  clientAddress: z.string().max(300, "Keep the address under 300 characters").optional(),
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #0f6e5f"),
  template: z.enum(TEMPLATE_IDS),
  logo: z.string().optional(), // a data URL, kept in memory only
  province: z.string(),
  taxes: z.array(taxSchema),
  terms: z.string().max(1500, "Keep terms under 1,500 characters"),
  items: z.array(lineItemSchema).min(1, "Add at least one line item"),
});

// z.input = what the form holds (strings from inputs), z.output = parsed values (numbers)
export type InvoiceFormValues = z.input<typeof invoiceSchema>;
export type Invoice = z.output<typeof invoiceSchema>;

export const defaultValues: InvoiceFormValues = {
  businessName: "Sample Studio",
  businessAddress: "123 King St W\nToronto, ON M5H 1A1",
  clientName: "Example Client Inc.",
  clientAddress: "456 Main St\nOttawa, ON K1P 5G4",
  invoiceNumber: "INV-001",
  accentColor: "#0f6e5f",
  template: "classic",
  logo: undefined,
  province: "ON",
  taxes: PROVINCES.find((p) => p.code === "ON")!.taxes.map((t) => ({ ...t })),
  terms: DEFAULT_TERMS,
  items: [
    { description: "Website design", quantity: 1, unitPrice: 1200 },
    { description: "Front-end development (hours)", quantity: 10, unitPrice: 85 },
  ],
};
