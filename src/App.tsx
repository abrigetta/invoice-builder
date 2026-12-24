import { useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { invoiceSchema, defaultValues, type InvoiceFormValues, type Invoice } from "./schema";
import InvoiceForm from "./components/InvoiceForm";
import InvoicePreview from "./components/InvoicePreview";
import DownloadButtons from "./components/DownloadButtons";

export default function App() {
  const methods = useForm<InvoiceFormValues, unknown, Invoice>({
    resolver: zodResolver(invoiceSchema),
    defaultValues,
    mode: "onChange", // validate as the user types so errors show right away
  });
  const previewRef = useRef<HTMLElement>(null);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <h1 className="text-lg font-bold">Invoice builder</h1>
          <p className="text-sm text-slate-500">Edit the form, pick a template, and download your invoice.</p>
        </div>
      </header>

      <FormProvider {...methods}>
        <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-2">
          <section aria-label="Invoice settings" className="rounded-lg border border-slate-200 bg-white p-6">
            <InvoiceForm />
          </section>
          <section aria-label="Preview" className="lg:sticky lg:top-4 lg:self-start">
            <DownloadButtons target={previewRef} />
            <InvoicePreview ref={previewRef} />
          </section>
        </main>
      </FormProvider>
    </div>
  );
}
