import { useState } from "react";
import { useFormContext } from "react-hook-form";
import type { InvoiceFormValues } from "../schema";

const LETTER_W = 612; // points (8.5in x 11in)
const LETTER_H = 792;

interface Props {
  target: React.RefObject<HTMLElement>;
}

// The heavy libraries are loaded only when someone clicks Download, so the page itself stays small.
async function renderCanvas(el: HTMLElement, padToPages = false) {
  const { default: html2canvas } = await import("html2canvas");
  // For PDF: stretch the sheet to a whole number of pages and pin the footer to its bottom,
  // so terms & conditions end up at the very bottom of the last page.
  const pageH = (el.offsetWidth * (LETTER_H - 48)) / (LETTER_W - 48);
  const pages = Math.max(1, Math.ceil(el.offsetHeight / pageH));
  return html2canvas(el, {
    scale: 2,
    backgroundColor: "#ffffff",
    useCORS: true,
    onclone: (doc) => {
      if (!padToPages) return;
      const sheet = doc.querySelector<HTMLElement>("[data-invoice-sheet]");
      if (!sheet) return;
      sheet.style.display = "flex";
      sheet.style.flexDirection = "column";
      sheet.style.minHeight = `${pages * pageH}px`;
      const footer = sheet.querySelector<HTMLElement>("[data-invoice-footer]");
      if (footer) footer.style.marginTop = "auto";
    },
  });
}

function safeName(name: string) {
  return (name || "invoice").replace(/[^a-zA-Z0-9._-]+/g, "-");
}

export default function DownloadButtons({ target }: Props) {
  const { getValues, trigger } = useFormContext<InvoiceFormValues>();
  const [busy, setBusy] = useState<"pdf" | "png" | null>(null);
  const [error, setError] = useState("");

  async function run(kind: "pdf" | "png") {
    if (!target.current) return;
    setError("");
    // Don't export an invoice with errors in it.
    if (!(await trigger())) {
      setError("Fix the highlighted fields before downloading.");
      return;
    }
    setBusy(kind);
    try {
      const canvas = await renderCanvas(target.current, kind === "pdf");
      const name = safeName(getValues("invoiceNumber"));
      if (kind === "png") {
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = `${name}.png`;
        a.click();
      } else {
        const { jsPDF } = await import("jspdf");
        const pdf = new jsPDF({ unit: "pt", format: "letter" });
        const margin = 24;
        const width = LETTER_W - margin * 2;
        const pageContentH = LETTER_H - margin * 2;
        const scale = width / canvas.width; // canvas px -> pdf pt
        const sliceH = Math.floor(pageContentH / scale); // canvas px per page
        // Ignore a few leftover pixels from rounding so they don't become a blank extra page.
        for (let y = 0, page = 0; canvas.height - y > 8; y += sliceH, page++) {
          const h = Math.min(sliceH, canvas.height - y);
          const slice = document.createElement("canvas");
          slice.width = canvas.width;
          slice.height = h;
          slice.getContext("2d")!.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
          if (page > 0) pdf.addPage();
          pdf.addImage(slice.toDataURL("image/jpeg", 0.92), "JPEG", margin, margin, width, h * scale);
        }
        pdf.save(`${name}.pdf`);
      }
    } catch {
      setError("Couldn't create the file. Try again, or use your browser's Print and Save as PDF.");
    } finally {
      setBusy(null);
    }
  }

  const btn =
    "rounded-md px-4 py-2 text-sm font-medium disabled:cursor-wait disabled:opacity-60";
  return (
    <div className="mb-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => run("pdf")} disabled={busy !== null} className={`${btn} bg-teal-700 text-white hover:bg-teal-800`}>
          {busy === "pdf" ? "Creating PDF..." : "Download PDF"}
        </button>
        <button type="button" onClick={() => run("png")} disabled={busy !== null} className={`${btn} border border-teal-700 text-teal-700 hover:bg-teal-50`}>
          {busy === "png" ? "Creating image..." : "Download PNG"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
