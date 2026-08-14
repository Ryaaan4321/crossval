# CrossVal — Multi-Rate Pricing Calculator & Document Manager

A production-grade full-stack web application for creating, managing, and calculating multi-rate quotes, proposals, and invoices. Supports per-line discounts & taxes, document lifecycle immutability (draft -> finalized), custom popover date pickers, real-time financial reporting analytics, resilient CSV importing/exporting, multi-currency display, and printable PDF invoice generation.

---

## Live Deployment Links

- **Backend API Base**: `https://crossval-3hcl.onrender.com/api`
- **Health Check Endpoint**: [https://crossval-3hcl.onrender.com/health](https://crossval-3hcl.onrender.com/health) (or `GET /` — Returns `200 OK`)

---

## Table of Contents

1. [Calculation & Mathematical Specification](#calculation--mathematical-specification)
2. [Key Features & Highlights](#key-features--highlights)
3. [Tech Stack & Architecture](#tech-stack--architecture)
4. [Document Lifecycle & Immutability Rules](#document-lifecycle--immutability-rules)
5. [Prerequisites & Local Setup](#prerequisites--local-setup)
6. [Database Seeding](#database-seeding)
7. [API Reference](#api-reference)
8. [Testing & Quality Assurance](#testing--quality-assurance)

---

## Calculation & Mathematical Specification

All financial calculations are performed **server-side** (`backend/src/modules/documents/document.calculation.ts`) to ensure a single source of truth, 100% precision, and protection against client-side tampering.

### Detailed Calculation Flow

1. **Line Item Subtotal**:
   For each item, line subtotal is calculated as quantity multiplied by unit price, rounded to 2 decimal places:
   $$\text{Line Subtotal} = \text{round}_2(\text{Quantity} \times \text{Unit Price})$$

2. **Discount Amount (Percent vs Fixed)**:
   - **Percentage Discount**: Calculated relative to the line subtotal:
     $$\text{Discount Amount} = \text{round}_2\left(\text{Line Subtotal} \times \frac{\text{Discount Percent}}{100}\right)$$
   - **Fixed Dollar Discount**: Clamped so the discount amount never exceeds the line subtotal:
     $$\text{Discount Amount} = \min\left(\text{Line Subtotal}, \text{round}_2(\text{Fixed Amount})\right)$$

3. **Discounted Subtotal (After Discount)**:
   The subtotal after applying discount reductions:
   $$\text{After Discount} = \text{Line Subtotal} - \text{Discount Amount}$$

4. **Tax Amount (Applied Post-Discount)**:
   Tax is calculated strictly on the **discounted amount** (not the raw subtotal) to adhere to standard financial accounting rules:
   $$\text{Tax Amount} = \text{round}_2\left(\text{After Discount} \times \frac{\text{Tax Percent}}{100}\right)$$

5. **Line Total**:
   $$\text{Line Total} = \text{round}_2(\text{After Discount} + \text{Tax Amount})$$

6. **Aggregated Document Totals**:
   - $\text{Document Subtotal} = \sum \text{Line Subtotals}$
   - $\text{Total Discount} = \sum \text{Line Discount Amounts}$
   - $\text{Total Tax} = \sum \text{Line Tax Amounts}$
   - $\text{Grand Total} = \sum \text{Line Totals}$

---

### Worked Calculation Verification Table

| Line Item | Qty | Unit Price | Discount | Tax % | Line Subtotal | Discount Amount | After Discount | Tax Amount | Line Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Widget A** | 2 | \$100.00 | 10% | 5% | \$200.00 | \$20.00 | \$180.00 | \$9.00 | **\$189.00** |
| **Widget B** | 1 | \$50.00 | — | 5% | \$50.00 | \$0.00 | \$50.00 | \$2.50 | **\$52.50** |
| **Service Fee** | 1 | \$200.00 | \$20 fixed | — | \$200.00 | \$20.00 | \$180.00 | \$0.00 | **\$180.00** |

**Document Aggregated Totals**:
- **Subtotal**: $\$200.00 + \$50.00 + \$200.00 = \mathbf{\$450.00}$
- **Total Discount**: $\$20.00 + \$0.00 + \$20.00 = \mathbf{\$40.00}$
- **Total Tax**: $\$9.00 + \$2.50 + \$0.00 = \mathbf{\$11.50}$
- **Grand Total**: $\$189.00 + \$52.50 + \$180.00 = \mathbf{\$421.50}$

---

## Key Features & Highlights

### 1. Modern Design & Mobile Responsiveness
- Astryx-inspired stone & obsidian palette with glassmorphic cards, subtle micro-animations (Framer Motion), hover feedback, and custom styled scrollbars.
- Fully responsive layout with sticky header navigation, mobile drawer menu (`md:hidden`), and overflow-scrollable data tables.

### 2. Document Management & Lifecycle
- **Create & Edit**: Build documents with dynamic line items, live calculating subtotals, total discounts, tax, and estimated grand totals.
- **Finalize Immutability**: Transition drafts to `finalized`. Finalized documents are strictly read-only and locked from modification or deletion.
- **Duplicate as Draft**: One-click duplication of any document into a fresh, editable `draft` copy.
- **Audit Activity Trail**: Visual timeline tracking document creation timestamps and finalization state transitions.

### 3. Resilient CSV Import & Export Engine
- **CSV Line Item Import**: Upload any `.csv` file to auto-populate line items. Includes auto-detection of delimiters (comma `,`, semicolon `;`, tab `\t`, pipe `|`), BOM stripping, UTF-16 encoding support, and header auto-mapping.
- **Mixed Discount Formats**: Seamlessly parses percentage discounts (`10%`), fixed dollar discounts (`$500`), and separate discount type/value columns.
- **One-Click CSV Export**: Download filtered document directories as formatted `.csv` spreadsheets.
- **Sample Template Generator**: One-click download of a pre-formatted sample CSV template.

### 4. Custom Popover DatePicker & Financial Analytics
- Custom popover calendar date pickers for issue dates and report analytics. Includes right-edge alignment protection (`align="right"`) to prevent popover clipping on desktop screens.
- **Financial Reports**: Dynamic `From` and `To` date-range filtering querying `GET /api/reports/summary` with quick filter presets (*All Time*, *This Month*, *Last 30 Days*, *Year to Date*).

### 5. Multi-Currency Display Switcher
- Toggle between **USD ($)**, **EUR (€)**, **GBP (£)**, and **INR (₹)** with real-time conversion rates applied across document lists, invoice details, and aggregated report cards.

### 6. Branded PDF & Print Engine
- One-click **Print / Save PDF** action generating styled A4 invoice pages suitable for emailing to customers.

---

## Tech Stack & Architecture

- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion + Lucide Icons.
- **Backend**: Node.js + Express.js + TypeScript + Zod validation + Mongoose.
- **Database**: MongoDB (Atlas or Local).
- **Authentication**: JWT bearer token authentication with user-isolated database query scopes (`withOwner`).
- **Code Quality**: Zero unnecessary code comments, 100% TypeScript typed, explicit `cursor-pointer` interactive controls.

---

## Document Lifecycle & Immutability Rules

1. **`draft` Status**:
   - Fully editable (title, customer, issue date, line items).
   - Deletable by document owner.
   - Can be transitioned to `finalized`.
2. **`finalized` Status**:
   - Read-only state.
   - **API Enforcement**: `PATCH`, `DELETE`, or modifying line items on a finalized document returns HTTP `409 Conflict`.
   - **Validation Rule**: Cannot finalize a document with 0 line items or invalid non-positive quantities.
   - **Duplication**: Finalized documents can be duplicated into a fresh editable `draft`.

---

## Prerequisites & Local Setup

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

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Create a `.env.local` file in the `frontend` directory:
```env
NEXT_PUBLIC_API_URL=https://crossval-3hcl.onrender.com/api
```

Start frontend development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Database Seeding

To populate your local MongoDB instance with realistic test documents containing edge cases (fractional prices, fixed discounts, 100% promotional discounts, tax exemptions, and multi-line proposals):

```bash
cd backend
npm run seed
```

---

## API Reference

### Health Check
- `GET /` or `GET /health` — Service health check (`200 OK`)

### Authentication
- `POST /api/auth/signup` — Register user (`{ name, email, password }`)
- `POST /api/auth/login` — Authenticate and receive JWT (`{ email, password }`)

### Documents (Protected)
- `GET /api/documents` — List user's documents
- `POST /api/documents` — Create a draft document (`{ title, customer, issueDate, lineItems }`)
- `GET /api/documents/:id` — Retrieve single document
- `PATCH /api/documents/:id` — Update draft document (rejected if finalized)
- `DELETE /api/documents/:id` — Delete draft document (rejected if finalized)
- `POST /api/documents/:id/finalize` — Transition draft → finalized
- `POST /api/documents/:id/duplicate` — Copy document into a new draft

### Reports (Protected)
- `GET /api/reports/summary?from=YYYY-MM-DD&to=YYYY-MM-DD` — Summary metrics for custom date range

---

## Testing & Quality Assurance

### Backend Unit Tests
Run 60 Vitest unit tests covering money calculations, line item validation, document lifecycle rules, and report aggregations:

```bash
cd backend
npm test
```

### Next.js Production Build Verification
```bash
cd frontend
npm run build
```