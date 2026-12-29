export type LeadStatus =
  "New" | "Contacted" | "Quoted" | "Approved" | "Scheduled" | "Completed";
export const leadStatuses: LeadStatus[] = [
  "New",
  "Contacted",
  "Quoted",
  "Approved",
  "Scheduled",
  "Completed",
];
export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  propertyType: "Residential" | "Commercial";
  services: string[];
  description: string;
  preferredDate: string;
  photos: string[];
  status: LeadStatus;
  createdAt: string;
  source: string;
};
export type ProjectPhoto = { src: string; label: string };
export type Project = {
  id: string;
  title: string;
  category: string;
  city: string;
  description: string;
  photos: ProjectPhoto[];
  published: boolean;
  featured: boolean;
  sample: boolean;
  imageIndex: number;
};
export type Job = {
  id: string;
  title: string;
  customer: string;
  date: string;
  notes: string;
  status: "Scheduled" | "In progress" | "Completed";
};
export type LineItem = {
  id: string;
  description: string;
  quantity: number;
  rate: number;
};
export type DocumentKind = "Estimate" | "Invoice";
export type BusinessDocument = {
  id: string;
  kind: DocumentKind;
  customer: string;
  email: string;
  items: LineItem[];
  taxPercent: number;
  discount: number;
  notes: string;
  createdAt: string;
  status: "Draft" | "Sent" | "Approved" | "Paid";
};
export type DemoState = {
  version: 1;
  leads: Lead[];
  projects: Project[];
  jobs: Job[];
  documents: BusinessDocument[];
};
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  Date.now().toString(36) + Math.random().toString(36).slice(2);
export const currency = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount,
  );
export function totals(
  items: LineItem[],
  discount: number,
  taxPercent: number,
) {
  const round = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;
  const nonnegative = (v: number) => (Number.isFinite(v) ? Math.max(0, v) : 0);
  const subtotal = round(
    items.reduce(
      (sum, i) => sum + round(nonnegative(i.quantity) * nonnegative(i.rate)),
      0,
    ),
  );
  const appliedDiscount = round(Math.min(subtotal, nonnegative(discount)));
  const taxable = round(subtotal - appliedDiscount);
  const tax = round((taxable * Math.min(100, nonnegative(taxPercent))) / 100);
  return {
    subtotal,
    discount: appliedDiscount,
    tax,
    total: round(taxable + tax),
  };
}
export function validateLead(
  lead: Pick<
    Lead,
    "name" | "email" | "phone" | "city" | "services" | "description"
  >,
): string[] {
  const errors: string[] = [];
  if (!lead.name.trim()) errors.push("Enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email.trim()))
    errors.push("Enter a valid email address.");
  if (lead.phone.replace(/\D/g, "").length < 10)
    errors.push("Enter a valid phone number.");
  if (!lead.city.trim()) errors.push("Enter the project city or ZIP code.");
  if (!lead.services.length) errors.push("Select at least one service.");
  if (!lead.description.trim()) errors.push("Describe your project.");
  return errors;
}
export function fileToDataUrl(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return Promise.reject(new Error("Choose JPEG, PNG or WebP images."));
  if (file.size > 1_500_000)
    return Promise.reject(
      new Error("Each demo photo must be 1.5 MB or smaller."),
    );
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the photo."));
    reader.readAsDataURL(file);
  });
}
