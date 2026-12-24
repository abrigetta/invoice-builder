import { useState } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import { DEFAULT_TERMS, PROVINCES, TEMPLATE_IDS, type InvoiceFormValues } from "../schema";
import { TEMPLATE_LABELS, getTemplateStyles } from "../templates";

const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600";

const MAX_LOGO_BYTES = 1024 * 1024; // 1 MB
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <span role="alert" className="mt-1 block text-xs text-red-600">
      {message}
    </span>
  );
}

export default function InvoiceForm() {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<InvoiceFormValues>();
  const items = useFieldArray({ control, name: "items" });
  const taxes = useFieldArray({ control, name: "taxes" });
  const [logoError, setLogoError] = useState("");

  const logo = watch("logo");
  const accent = watch("accentColor");
  const template = watch("template");
  const accentOk = /^#[0-9a-fA-F]{6}$/.test(accent ?? "") ? accent : "#0f6e5f";

  function onLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again later
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) {
      setLogoError("Use a PNG, JPG or WebP image.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError("Logo is too large. Keep it under 1 MB.");
      return;
    }
    setLogoError("");
    const reader = new FileReader();
    reader.onload = () => setValue("logo", String(reader.result), { shouldDirty: true });
    reader.onerror = () => setLogoError("Couldn't read that file. Try another image.");
    reader.readAsDataURL(file);
  }

  function onProvinceChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const code = e.target.value;
    setValue("province", code);
    const preset = PROVINCES.find((p) => p.code === code);
    if (preset) setValue("taxes", preset.taxes.map((t) => ({ ...t })), { shouldValidate: true });
  }

  return (
    <form className="space-y-8" onSubmit={(e) => e.preventDefault()} noValidate>
      {/* Template */}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-slate-800">Template</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TEMPLATE_IDS.map((id) => {
            const s = getTemplateStyles(id, accentOk);
            return (
              <label key={id} className="cursor-pointer">
                <input type="radio" value={id} className="peer sr-only" {...register("template")} />
                <span className="block rounded-lg border-2 border-transparent p-1 peer-checked:border-teal-600 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-600">
                  <span
                    className="block h-16 rounded border border-slate-200"
                    style={{ ...s.page, boxShadow: "none" }}
                    aria-hidden="true"
                  >
                    <span className="block h-4 rounded-t" style={{ background: id === "modern" ? accentOk : "transparent", borderBottom: id === "modern" ? "none" : id === "minimal" ? "1px solid #d1d5db" : `3px solid ${accentOk}` }} />
                  </span>
                  <span className="mt-1 block text-center text-xs font-medium text-slate-700">{TEMPLATE_LABELS[id]}</span>
                </span>
              </label>
            );
          })}
        </div>
        <span className="sr-only">Selected: {TEMPLATE_LABELS[template ?? "classic"]}</span>
      </fieldset>

      {/* Business and client */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Business name" error={errors.businessName?.message}>
          <input className={inputClass} {...register("businessName")} />
        </Field>
        <Field label="Business address (optional)" error={errors.businessAddress?.message}>
          <textarea rows={3} className={inputClass} {...register("businessAddress")} />
        </Field>
        <Field label="Client name" error={errors.clientName?.message}>
          <input className={inputClass} {...register("clientName")} />
        </Field>
        <Field label="Client address (optional)" error={errors.clientAddress?.message}>
          <textarea rows={3} className={inputClass} {...register("clientAddress")} />
        </Field>
        <Field label="Invoice number" error={errors.invoiceNumber?.message}>
          <input className={inputClass} {...register("invoiceNumber")} />
        </Field>
        <Field label="Accent color" error={errors.accentColor?.message}>
          <div className="flex gap-2">
            <input
              type="color"
              aria-label="Pick accent color"
              className="h-10 w-12 rounded border border-slate-300"
              value={accentOk}
              onChange={(e) => setValue("accentColor", e.target.value, { shouldDirty: true, shouldValidate: true })}
            />
            <input
              className={inputClass}
              value={accent ?? ""}
              onChange={(e) => setValue("accentColor", e.target.value, { shouldDirty: true, shouldValidate: true })}
            />
          </div>
        </Field>
      </section>

      {/* Logo */}
      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-800">Logo</h2>
        <div className="flex flex-wrap items-center gap-3">
          {logo ? (
            <img src={logo} alt="Uploaded logo" className="h-14 max-w-[8rem] rounded border border-slate-200 object-contain p-1" />
          ) : (
            <span className="text-sm text-slate-500">No logo yet.</span>
          )}
          <label className="cursor-pointer rounded-md border border-teal-700 px-3 py-2 text-sm font-medium text-teal-700 focus-within:ring-2 focus-within:ring-teal-600 hover:bg-teal-50">
            {logo ? "Replace logo" : "Upload logo"}
            <input type="file" accept={LOGO_TYPES.join(",")} className="sr-only" onChange={onLogoChange} />
          </label>
          {logo && (
            <button
              type="button"
              onClick={() => setValue("logo", undefined, { shouldDirty: true })}
              className="rounded-md px-2 py-2 text-sm text-slate-500 hover:bg-slate-100"
            >
              Remove logo
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">PNG, JPG or WebP, up to 1 MB. The image stays in your browser and is never uploaded.</p>
        <ErrorText message={logoError} />
      </section>

      {/* Line items */}
      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-800">Line items</h2>
        <div className="space-y-3">
          {items.fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 items-start gap-2">
              <div className="col-span-12 sm:col-span-5">
                <input
                  aria-label={`Item ${index + 1} description`}
                  placeholder="Description"
                  className={inputClass}
                  {...register(`items.${index}.description`)}
                />
                <ErrorText message={errors.items?.[index]?.description?.message} />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  aria-label={`Item ${index + 1} quantity`}
                  type="number"
                  step="any"
                  placeholder="Qty"
                  className={inputClass}
                  {...register(`items.${index}.quantity`)}
                />
                <ErrorText message={errors.items?.[index]?.quantity?.message} />
              </div>
              <div className="col-span-5 sm:col-span-3">
                <input
                  aria-label={`Item ${index + 1} unit price`}
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  className={inputClass}
                  {...register(`items.${index}.unitPrice`)}
                />
                <ErrorText message={errors.items?.[index]?.unitPrice?.message} />
              </div>
              <button
                type="button"
                onClick={() => items.remove(index)}
                aria-label={`Remove item ${index + 1}`}
                className="col-span-3 rounded-md px-2 py-2 text-sm text-slate-500 hover:bg-slate-100 sm:col-span-2"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <ErrorText message={errors.items?.root?.message ?? (typeof errors.items?.message === "string" ? errors.items.message : undefined)} />
        <button
          type="button"
          onClick={() => items.append({ description: "", quantity: 1, unitPrice: 0 })}
          className="mt-3 rounded-md border border-teal-700 px-3 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50"
        >
          Add line item
        </button>
      </section>

      {/* Taxes */}
      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-800">Taxes</h2>
        <Field label="Province or territory (fills in the usual taxes)">
          <select className={inputClass} {...register("province")} onChange={onProvinceChange}>
            {PROVINCES.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name} ({p.taxes.map((t) => `${t.label} ${t.rate}%`).join(" + ")})
              </option>
            ))}
            <option value="CUSTOM">Custom (set your own)</option>
          </select>
        </Field>
        <div className="mt-3 space-y-3">
          {taxes.fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 items-start gap-2">
              <div className="col-span-6">
                <input aria-label={`Tax ${index + 1} name`} placeholder="Name (e.g. GST)" className={inputClass} {...register(`taxes.${index}.label`)} />
                <ErrorText message={errors.taxes?.[index]?.label?.message} />
              </div>
              <div className="col-span-4">
                <input
                  aria-label={`Tax ${index + 1} rate (%)`}
                  type="number"
                  step="0.001"
                  placeholder="Rate %"
                  className={inputClass}
                  {...register(`taxes.${index}.rate`)}
                />
                <ErrorText message={errors.taxes?.[index]?.rate?.message} />
              </div>
              <button
                type="button"
                onClick={() => {
                  taxes.remove(index);
                  setValue("province", "CUSTOM");
                }}
                aria-label={`Remove tax ${index + 1}`}
                className="col-span-2 rounded-md px-2 py-2 text-sm text-slate-500 hover:bg-slate-100"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            taxes.append({ label: "", rate: 0 });
            setValue("province", "CUSTOM");
          }}
          className="mt-3 rounded-md border border-teal-700 px-3 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50"
        >
          Add tax
        </button>
        <p className="mt-2 text-xs text-slate-500">
          Rates shown are general rates and can change. Confirm with the CRA or your province before sending an invoice. Each tax is calculated on the subtotal.
        </p>
      </section>

      {/* Terms */}
      <section>
        <div className="mb-1 flex items-center justify-between">
          <label htmlFor="terms" className="text-sm font-semibold text-slate-800">
            Terms &amp; conditions (footer)
          </label>
          <button
            type="button"
            onClick={() => setValue("terms", DEFAULT_TERMS, { shouldDirty: true, shouldValidate: true })}
            className="text-xs font-medium text-teal-700 hover:underline"
          >
            Reset to default
          </button>
        </div>
        <textarea id="terms" rows={4} className={inputClass} {...register("terms")} />
        <ErrorText message={errors.terms?.message} />
        <p className="mt-1 text-xs text-slate-500">Default wording is a starting point only. Edit it to match your own payment terms.</p>
      </section>
    </form>
  );
}
