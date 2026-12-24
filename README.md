# Invoice builder

A small invoice template builder: edit the form on the left and the invoice preview on the right updates live.
Built with React, TypeScript, TailwindCSS, react-hook-form and Zod.

> This is a personal demo project. It is not connected to any employer's product or code.

**Live demo:** _add link after deploying_

## Run it locally

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build     # type-checks, then builds into /dist
npm run preview   # serves the built site locally
```

## How it works

- `src/schema.ts` holds one Zod schema. It drives both the form validation and the TypeScript types.
- `src/components/InvoiceForm.tsx` is the form (react-hook-form, with a dynamic list of line items).
- `src/components/InvoicePreview.tsx` shows the invoice and re-renders as the form changes.
- `src/templates.ts` holds the four template looks. Add a new one by extending `TEMPLATE_IDS` in `schema.ts` and `getTemplateStyles`.
- `src/components/DownloadButtons.tsx` exports the preview as PDF or PNG (html2canvas and jsPDF, loaded only when you click).
- `src/money.ts` has the totals and currency formatting.

## Taxes

Picking a province fills in its usual taxes (for example Ontario HST 13%, Quebec GST 5% plus QST 9.975%).
Rates are general rates checked in December 2026 and can change, so confirm with the CRA or your province.
Each tax is calculated on the subtotal.

## Roadmap

- [x] Logo upload (PNG, JPG or WebP, stays in the browser)
- [x] Editable terms and conditions footer with a reset button
- [x] Four templates (Classic, Modern, Minimal, Midnight)
- [x] Download as PDF or PNG
- [x] Multiple taxes with Canadian province presets (editable)
- [ ] Show or hide and reorder columns
- [ ] Rich-text notes and payment terms (TipTap)
- [ ] Save and load invoices (localStorage), invoice date and due date
- [ ] Tests (Vitest and React Testing Library)
- [ ] Storybook for the components
- [ ] Accessibility pass (keyboard, focus order, contrast)
