# Invoice AI

Invoice AI is an invoicing and bookkeeping workspace for freelancers and small businesses. This repository contains the React/Vite web app and a backend source snapshot in [`backend-source/`](backend-source/). The API is built with ASP.NET Core, EF Core, and PostgreSQL. The separate [Calabar backend repository](https://github.com/Abdussomad-Adminisrator/InvoiceAIBackend-Calabar) contains the API source. Both Calabar repositories use the Apache 2.0 license.

## AI in Finance: guide for judges

**Problem:** small business owners often can't quickly see who owes them money, what bills are due, or whether they are covering their costs. Invoice AI keeps those records and answers questions about them in plain words, to support everyday financial decisions.

**Try the app:** https://invoice-ai-frontend-calabar.vercel.app. Create a free account and add made-up records; please don't enter real financial data. The backend may take about a minute to wake up on the first request.

**Reproduce the test:** with Node 22 or newer, no install or key needed:

```
git clone https://github.com/Abdussomad-Adminisrator/Invoice-AI-Frontend-Calabar.git
cd Invoice-AI-Frontend-Calabar
node --test evaluation/scoring.test.mjs
node evaluation/run-routing.mjs
```

The app now correctly decides whether it needs the user's records on all 199 made-up questions in the test set. The original app got 117 and a simple keyword search got 104. Some of these questions were used to improve the app; see [`evaluation/README.md`](evaluation/README.md) for held-back results and method.

**New for this hackathon (27 to 29 December 2026):** the accuracy test and the rebuilt question-checking step. Everything else existed before.

**Limits and risks:** AI can misread a question or give a wrong answer. Check important figures against your invoices, bills and bank records. The forecast shows recorded amounts due, not guaranteed cash. This is an educational project, not financial advice.

## TCC Hackathon 2026

**Participant:** Ajibike Abdussomad.

**Local problem addressed:** Nigerian freelancers, traders, and service providers need a practical way to issue Naira invoices, follow up unpaid balances, review supplier bills, and reconcile incoming transfers against their records. Invoice AI brings those bookkeeping steps together and makes the final payment decision depend on a user-reviewed bank or payment-provider record.

**Existing product and sprint work:** Invoice AI existed before this hackathon. The Calabar sprint additions are customer-opt-in WhatsApp invoice reminders with email fallback, invoice-linked transfer-receipt screening for human review, user-confirmed payment recording from an imported bank statement, and clearer recent-payment context in the cash-flow view. The rest of the product features below are pre-existing functionality.

**AI tools used:**
- OpenAI Codex (GPT-6) assisted with implementation, debugging, code review, and documentation.
- Firebase AI Logic with the Gemini Developer API powers the in-app financial assistant, document/receipt analysis, and image generation. These are product services, separate from the coding assistant.
- The browser Prompt API provides the optional on-device general-help mode in supported browsers; it does not access workspace financial records.

## Features

### Accounts, workspaces, and teams
- Register and sign in with email verification, password reset, and password changes.
- Manage personal and business profile details, workspaces, invitations, and team membership.
- Role-based access for Owners, Admins, Accountants, and Staff. Workspace data is tenant-scoped and permissions are enforced by the API.

### Invoices and customer balances
- Create, edit, issue, email, preview, and download sales invoices and PDFs.
- Manage customer records, view customer summaries and statements, and export/import customers and invoices using CSV or Excel.
- Record partial and full payments, review payment history, reverse payments, and issue credit notes.
- Track outstanding and overdue invoices. Email reminders are queued around due dates and stop after the balance is paid.
- Set up recurring invoice schedules; each scheduled invoice is created as a draft for review.

### Supplier bills and expenses
- Maintain suppliers and supplier bills, including bill payments and reversals.
- Upload PDF, JPEG, or PNG supplier invoices/receipts for AI-assisted extraction, review extracted details, and approve them as draft bills.
- Duplicate checks, supplier matching, validation, and human approval help prevent unreviewed AI extraction from becoming a finalized bill.

### Payments, bank records, and reconciliation
- Configure Paystack payment accounts, accept invoice payments, and manage plan checkout and billing history.
- Import CSV/Excel bank statements and compare lines to recorded payments or open invoices.
- Match a statement line to an existing payment, or explicitly record a deposit against an eligible invoice after confirming it in the bank's official records. The selected incoming line, invoice balance, payment, and reconciliation match are saved in one transaction.

### Reports and financial tools
- Dashboard, financial summaries, income/expense reports, year comparisons, receivables/payables aging, and financial-record exports.
- A 30-day cash-flow forecast from due invoices and supplier bills, with overdue balances separated. It also shows customer and supplier payments recorded over the previous three complete months as context, without assuming past payments will repeat. This is expected movement, not a bank balance or guaranteed forecast.
- Financial health, credit-readiness organization, and plain-language financial safety guidance.

### Invoice AI assistant
- Firebase AI Logic with Gemini Developer API answers general business and bookkeeping questions, analyzes PDF, image, plain-text, CSV, JSON, Office/OpenDocument, audio, and video attachments up to 5 MB, and can generate images. Office/audio/video attachments use Gemini 4 Hydrogen; these file-analysis requests use only the attachment and conversation, not workspace-record tools. Short video and audio processing needs an internet connection.
- Image generation uses Gemini Nano Banana 3 with Nano Banana 2.1 fallback, a 60-second timeout per model attempt, and downloadable image output. Firebase image generation requires a Blaze billing plan; it is not available through the on-device model.
- For general questions, hybrid inference prefers cloud Gemini and can fall back to a prepared on-device model in supported desktop Chrome. Initial on-device setup requires internet and model download. Workspace-record questions use authenticated, permission-checked, read-only financial tools through the API and require a connection.
- Supplier-document extraction is user-initiated and requires review before a draft bill is created. The assistant does not get direct database access or permission to change financial records.

### Calabar hackathon additions
- **WhatsApp payment reminders:** from an unpaid issued invoice, the user can send a reminder through the backend's Meta WhatsApp Cloud API after confirming the customer opted in. When WhatsApp succeeds, Invoice AI also emails the reminder if the customer has an email address. If WhatsApp is not configured or declines the request, it attempts email fallback. A manual prefilled WhatsApp draft remains available. Scheduled reminders are still sent through the existing email system; WhatsApp reminders are user-initiated, not automatic.
- **Transfer receipt screening:** from an invoice with a balance, choose a JPG, PNG, WebP, or PDF transfer receipt (up to 5 MB). Firebase AI Logic extracts visible payer, payee, amount, currency, date, reference, and status, then flags obvious amount/currency/payer/status mismatches for human review. It does not certify a receipt as real, check the bank, save a payment, or mark an invoice paid. Receipts can be altered or reversed; verify the actual deposit through the bank or payment provider before recording payment.

**Features built during the Calabar hackathon sprint:** customer-opt-in WhatsApp reminders with email fallback, invoice-linked transfer-receipt screening, and user-confirmed bank-statement payment recording. The rest of the features above are existing Invoice AI functionality and are not claimed as new sprint work.

**Payment confirmation improvement:** reconciliation can now create a payment from a user-selected incoming bank-statement line and apply it to an open invoice. It is an explicit, permission-checked action and supports partial payments. It is not a direct bank connection: the user must obtain and review the statement and confirm the credit. This improves the review workflow but does not certify a file as authentic.

**Forecast context improvement:** the financial-health forecast now shows the average customer payments received and supplier payments made across the previous three complete calendar months. These are recorded-history figures only; Invoice AI keeps them separate from upcoming due amounts and does not claim that past behavior predicts future cash.

## Why Invoice AI is useful for Nigerian businesses

Invoice AI is intended to help Nigerian freelancers, traders, service providers, and small businesses keep day-to-day money records in one place: issue an invoice in Naira, see what each customer still owes, track supplier bills and payments, and review expected cash movement before bills come due. Paystack is integrated for payment-account setup and online invoice payments. Invoice AI also supports bank-statement uploads so a business can compare a downloaded CSV/Excel statement with its recorded transactions; it does not connect directly to a bank account.

Scheduled email payment reminders use the existing reminder system. An on-demand WhatsApp send requires the customer’s saved phone number, the operator’s confirmation that the customer opted in, and server-side Meta settings (`WhatsApp__AccessToken`, `WhatsApp__PhoneNumberId`, and an approved template). The configured template must accept five body parameters: customer name, invoice number, balance, due date, and business name. Keep the access token only in the backend host’s environment; never put it in Vite/browser variables. Nigerian local numbers are normalized to `234` international digits for the send API. On WhatsApp success, the reminder is also emailed when an address exists; when WhatsApp is unavailable, Invoice AI attempts email fallback.

The assistant can screen transfer alerts for details that may not match the invoice, which can help a business decide what to verify. This is not bank verification or definitive fake-alert detection. Nigerian transfer receipts and screenshots can be misleading or altered, so confirm the credit in the bank or payment provider before recording payment. Forecasts use recorded invoices and supplier bills and should be treated as estimates, not guaranteed cash availability.

## Technology

- Frontend: React, Vite, Firebase JavaScript SDK, Firebase AI Logic, Firebase App Check.
- Backend: ASP.NET Core (.NET 10), EF Core 10, PostgreSQL.
- Payments: Paystack.
- Hosting: frontend on Vercel; API and PostgreSQL on Render (deployment configuration may vary).

## Run locally

### Frontend

```powershell
npm install
npm run dev
```

The frontend calls the hosted API by default. Copy `.env.example` to `.env.local` and set `VITE_SERVER_API_BASE_URL` if using a different API. Configure the Firebase web app values from `.env.example` as `VITE_FIREBASE_*` variables. The deployed Firebase project must have AI Logic enabled with Gemini Developer API and the production web app registered in App Check.

### Backend

See [`backend-source/README.md`](backend-source/README.md) for .NET setup, database migrations, configuration, API endpoints, deployment, security notes, and limitations. Never commit real API keys, database passwords, or signing secrets.

## Calabar demo path

1. Sign in and open an unpaid issued invoice with a customer phone number. Choose **Open WhatsApp reminder**, review the prefilled message in WhatsApp, and decide whether to send it.
2. On the same invoice, choose an image or PDF transfer receipt and select **Review receipt**. Check the extracted fields and mismatch notes, then verify the actual deposit in the bank or payment-provider record; a receipt does not confirm payment.
3. Import a bank statement CSV/XLSX. Find an incoming deposit, review the suggested open invoice, confirm the credit against official bank records, and choose **Record payment**. Invoice AI records the payment and reconciles that statement line together.

## Privacy and accuracy

The receipt file is selected and sent for one Firebase AI Logic extraction request; this UI does not upload it to the Invoice AI API or store it as a payment. AI can misread a receipt. A screenshot, SMS, or transfer alert alone never proves that funds arrived. Financial assistant tools are read-only, tenant-scoped, permission-checked, and rate-limited by the API. Review Firebase's current [pricing and data-use terms](https://firebase.google.com/docs/ai-logic/pricing?api=dev) before processing real customer financial documents.

## License

Apache License 2.0. See [`LICENSE`](LICENSE).
