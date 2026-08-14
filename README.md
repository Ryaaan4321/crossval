# CrossVal — Multi-Rate Pricing Calculator & Document Manager

Full-stack application for building quotes, proposals, and invoices with per-line discount & tax calculations, document lifecycle management (draft → finalized), and financial date-range reporting.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Node.js / Express**, and **MongoDB / Mongoose**.

---

## Table of Contents
1. [Overview & Architecture](#overview--architecture)
2. [Prerequisites & Step-by-Step Setup](#prerequisites--step-by-step-setup)
3. [Calculation & Rounding Policy](#calculation--rounding-policy)
4. [Document Lifecycle & Immutability Rules](#document-lifecycle--immutability-rules)
5. [API Endpoint Reference](#api-endpoint-reference)
6. [Assumptions & Technical Tradeoffs](#assumptions--technical-tradeoffs)
7. [Production Roadmap & Future Enhancements](#production-roadmap--future-enhancements)

---

## Overview & Architecture

- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS + Framer Motion.
- **Backend**: Express.js + TypeScript + Zod validation + Mongoose.
- **Security**: JWT bearer token authentication, request/response interceptors, user-isolated database queries (`withOwner`).
- **Tests**: Vitest unit test suite covering single-line math, mixed discounts, tax ordering, and summary aggregation.

---

## Prerequisites & Step-by-Step Setup

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **MongoDB**: Local instance running on `mongodb://localhost:27017` or a MongoDB Atlas URI

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/crossval
JWT_SECRET=super_secret_crossval_jwt_key_2026
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:3000
```

Start backend development server:
```bash
npm run dev
```

Run unit tests:
```bash
npm test
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env.local` file in the `frontend` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start frontend development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Calculation & Rounding Policy

### Calculation Flow
All calculations are performed **server-side** to ensure single source of truth and prevent client manipulation.

#### Per-Line Calculations:
1. **Line Subtotal**:
   $$\text{Subtotal} = \text{round}_2(\text{Quantity} \times \text{Unit Price})$$
2. **Discount Amount**:
   - **Percent Discount**: $\text{round}_2\left(\text{Subtotal} \times \frac{\text{Discount Percent}}{100}\right)$
   - **Fixed Discount**: $\text{min}(\text{Subtotal}, \text{round}_2(\text{Fixed Amount}))$
3. **Discounted Line Amount**:
   $$\text{After Discount} = \text{Subtotal} - \text{Discount Amount}$$
4. **Tax Amount**:
   $$\text{Tax Amount} = \text{round}_2\left(\text{After Discount} \times \frac{\text{Tax Percent}}{100}\right)$$
   *(Note: Tax is applied strictly to the discounted amount, not the raw subtotal).*
5. **Line Total**:
   $$\text{Line Total} = \text{round}_2(\text{After Discount} + \text{Tax Amount})$$

#### Document Totals:
- $\text{Subtotal} = \sum \text{Line Subtotals}$
- $\text{Total Discount} = \sum \text{Line Discount Amounts}$
- $\text{Total Tax} = \sum \text{Line Tax Amounts}$
- $\text{Grand Total} = \sum \text{Line Totals}$

### Worked Example (Sample Document Verification)

| Line Item | Qty | Unit Price | Discount | Tax | Line Subtotal | Discount Amount | After Discount | Tax Amount | Line Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Widget A** | 2 | \$100.00 | 10% | 5% | \$200.00 | \$20.00 | \$180.00 | \$9.00 | **\$189.00** |
| **Widget B** | 1 | \$50.00 | — | 5% | \$50.00 | \$0.00 | \$50.00 | \$2.50 | **\$52.50** |
| **Service fee** | 1 | \$200.00 | \$20 fixed | — | \$200.00 | \$20.00 | \$180.00 | \$0.00 | **\$180.00** |

**Document Totals**:
- **Subtotal**: $\$200 + \$50 + \$200 = \mathbf{\$450.00}$
- **Total Discount**: $\$20 + \$0 + \$20 = \mathbf{\$40.00}$
- **Total Tax**: $\$9.00 + \$2.50 + \$0 = \mathbf{\$11.50}$
- **Grand Total**: $\$189.00 + \$52.50 + \$180.00 = \mathbf{\$421.50}$

---

## Document Lifecycle & Immutability Rules

1. **`draft` Status**:
   - Documents are fully editable (title, customer, issue date, line items).
   - Can be deleted by the document owner.
   - Can be transitioned to `finalized`.
2. **`finalized` Status**:
   - Read-only state.
   - **API Enforcement**: Attempts to update (`PATCH`), delete (`DELETE`), or modify line items on a finalized document return HTTP `409 Conflict`.
   - **Validation Rule**: Cannot finalize a document with 0 line items or invalid non-positive quantities.
   - **Duplicate Feature**: Users can duplicate any finalized document into a fresh `draft` copy.

---

## API Endpoint Reference

### Authentication
- `POST /api/auth/signup` — Create account (`{ name, email, password }`)
- `POST /api/auth/login` — Authenticate and receive JWT (`{ email, password }`)

### Documents (Protected)
- `GET /api/documents` — List user's documents
- `POST /api/documents` — Create a draft document (`{ title, customer, issueDate, lineItems }`)
- `GET /api/documents/:id` — Retrieve a single document
- `PATCH /api/documents/:id` — Update draft document (rejected if finalized)
- `DELETE /api/documents/:id` — Delete draft document (rejected if finalized)
- `POST /api/documents/:id/finalize` — Transition draft → finalized
- `POST /api/documents/:id/duplicate` — Copy document into a new draft

### Reports (Protected)
- `GET /api/reports/summary?from=YYYY-MM-DD&to=YYYY-MM-DD` — Summary metrics for date range

---

## Assumptions & Technical Tradeoffs

1. **JWT in `localStorage`**:
   - *Tradeoff*: Used `localStorage` for SPA client state simplicity.
   - *Mitigation*: Sanitized React rendering, strict input validation, and automatic token purging on HTTP 401 responses.
2. **2-Decimal Rounding Policy**:
   - Per-line rounding to 2 decimal places matches typical invoicing standards.
3. **MongoDB Document Storage**:
   - Document totals and line calculations are stored pre-computed on saving so historical invoices remain constant even if global calculation rules shift.

---

## Production Roadmap & Future Enhancements

- **Refresh Tokens & HttpOnly Cookies**: Transition to HttpOnly cookie session pairs for enhanced XSS protection.
- **Server PDF Generator**: Add Puppeteer or React-PDF for downloading official PDF invoices.
- **Multi-Currency Support**: Exchange rate conversion for global billing.
- **Audit Logs**: Activity history tracking document state transitions.