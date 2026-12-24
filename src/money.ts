export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(value);

type Loose = number | string | undefined;

export function calcTotals(
  items: { quantity?: Loose; unitPrice?: Loose }[],
  taxes: { label?: string; rate?: Loose }[]
) {
  const subtotal = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0);
  // Each tax is calculated on the subtotal (GST, PST and QST are not stacked on each other).
  const taxLines = taxes.map((t) => {
    const rate = Number(t.rate) || 0;
    return { label: t.label || "Tax", rate, amount: subtotal * (rate / 100) };
  });
  const taxTotal = taxLines.reduce((sum, t) => sum + t.amount, 0);
  return { subtotal, taxLines, total: subtotal + taxTotal };
}
