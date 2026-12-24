import { forwardRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { InvoiceFormValues, TemplateId } from "../schema";
import { calcTotals, formatMoney } from "../money";
import { getTemplateStyles } from "../templates";

// Live preview: re-renders as the form changes. Reads raw form values, so it must
// tolerate half-typed input (empty strings, missing numbers).
const InvoicePreview = forwardRef<HTMLElement>(function InvoicePreview(_props, ref) {
  const { control } = useFormContext<InvoiceFormValues>();
  const values = useWatch({ control });

  const items = (values.items ?? []).filter(Boolean);
  const taxes = (values.taxes ?? []).filter(Boolean);
  const { subtotal, taxLines, total } = calcTotals(items, taxes);
  const accent = /^#[0-9a-fA-F]{6}$/.test(values.accentColor ?? "") ? values.accentColor! : "#0f6e5f";
  const s = getTemplateStyles((values.template ?? "classic") as TemplateId, accent);
  const businessAddress = (values.businessAddress ?? "").trim();
  const clientAddress = (values.clientAddress ?? "").trim();
  const terms = (values.terms ?? "").trim();

  return (
    <article
      ref={ref}
      aria-label="Invoice preview"
      data-invoice-sheet
      className="rounded-lg border border-slate-200 p-6 shadow-sm"
      style={{ ...s.page, position: "relative", zIndex: 0, overflow: "hidden" }}
    >
      {values.template === "modern" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 800"
          preserveAspectRatio="none"
          style={{ position: "absolute", top: 0, left: 0, width: "38%", height: "100%", zIndex: -1 }}
        >
          <path
            d="M0 0 H120 C170 100 60 180 110 300 C160 420 50 500 100 620 C130 700 90 760 110 800 H0 Z"
            fill={accent}
            fillOpacity="0.10"
          />
          <path
            d="M0 0 H70 C110 120 20 200 60 320 C100 440 10 540 55 660 C75 720 55 770 70 800 H0 Z"
            fill={accent}
            fillOpacity="0.14"
          />
        </svg>
      )}
      <header className="flex items-start justify-between gap-4" style={s.header}>
        <div className="flex items-center gap-3">
          {values.logo && (
            <span
              className={values.template === "modern" || values.template === "midnight" ? "rounded bg-white p-1.5" : ""}
              style={{ display: "inline-flex" }}
            >
              <img src={values.logo} alt="Business logo" className="max-h-16 max-w-[8rem] object-contain" />
            </span>
          )}
          <div>
            <h2 className="text-xl font-bold" style={s.title}>
              {values.businessName || "Your business"}
            </h2>
            <p className="text-sm opacity-80" style={s.meta}>
              Invoice
            </p>
            {businessAddress && (
              <p className="mt-1 whitespace-pre-line text-xs opacity-80" style={s.meta}>
                {businessAddress}
              </p>
            )}
          </div>
        </div>
        <p className="text-right text-sm" style={s.meta}>
          <span className="block font-semibold">{values.invoiceNumber || "INV-000"}</span>
          <span className="block">Bill to: {values.clientName || "Client"}</span>
          {clientAddress && <span className="mt-0.5 block whitespace-pre-line text-xs opacity-80">{clientAddress}</span>}
        </p>
      </header>

      <table className="mt-4 w-full text-sm">
        <thead>
          <tr className="text-left" style={{ color: s.muted }}>
            <th className="py-2 font-medium">Description</th>
            <th className="py-2 text-right font-medium">Qty</th>
            <th className="py-2 text-right font-medium">Price</th>
            <th className="py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => {
            const amount = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
            return (
              <tr key={i} style={{ borderTop: `1px solid ${s.rule}` }}>
                <td className="py-2">{item.description || "Item"}</td>
                <td className="py-2 text-right tabular-nums">{Number(item.quantity) || 0}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(Number(item.unitPrice) || 0)}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(amount)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <dl className="mt-4 ml-auto w-full max-w-xs space-y-1 text-sm">
        <div className="flex justify-between">
          <dt style={{ color: s.muted }}>Subtotal</dt>
          <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
        </div>
        {taxLines.map((t, i) => (
          <div key={i} className="flex justify-between">
            <dt style={{ color: s.muted }}>
              {t.label} ({t.rate}%)
            </dt>
            <dd className="tabular-nums">{formatMoney(t.amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between pt-2 text-base font-bold" style={{ borderTop: `1px solid ${s.rule}` }}>
          <dt>Total</dt>
          <dd className="tabular-nums" style={s.total}>
            {formatMoney(total)}
          </dd>
        </div>
      </dl>

      {terms && (
        <footer data-invoice-footer className="mt-8 pt-4 text-xs" style={{ borderTop: `1px solid ${s.rule}`, color: s.muted }}>
          <p className="mb-1 font-semibold uppercase tracking-wide">Terms &amp; conditions</p>
          <p className="whitespace-pre-line">{terms}</p>
        </footer>
      )}
    </article>
  );
});

export default InvoicePreview;
