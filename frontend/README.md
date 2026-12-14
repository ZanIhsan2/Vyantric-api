# Vyantric Web — Company Profile Frontend

Aplikasi frontend **Website Company Profile Vyantric** berbasis **React + TypeScript + Vite + Tailwind CSS**, terintegrasi langsung dengan REST API `vyantric-api`.

## Arsitektur & Struktur Folder

```text
vyantric-web/
├── .env.example                 # Konfigurasi VITE_API_BASE_URL
├── index.html                   # Entry HTML + Google Fonts (Plus Jakarta Sans, Inter, JetBrains Mono)
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
├── tests/
│   └── validators.test.mjs      # Verifikasi kesesuaian regex & batas validasi dengan backend
└── src/
    ├── main.tsx                 # React root mount
    ├── App.tsx                  # ErrorBoundary & orkestrasi data antar-section
    ├── index.css                # Tailwind directives & tipografi
    ├── types/
    │   └── api.ts               # Interface TypeScript sesuai kontrak vyantric-api
    ├── api/
    │   ├── client.ts            # HTTP client (timeout, envelope unwrap, ApiError, Retry-After)
    │   └── vyantric.ts          # Typed endpoint fetchers
    ├── utils/
    │   ├── validators.ts        # Validasi client-side sinkron 1:1 dengan assessment.validator.js
    │   └── formatters.ts        # Formatter limit paket, retensi PCAP, & label slug
    ├── hooks/
    │   ├── useApiQuery.ts       # Hook fetching data dengan loading, error, retry, & AbortController
    │   └── useAssessmentForm.ts # State form, validasi, & mapping error 422 / 429 / 500
    ├── components/
    │   ├── ErrorBoundary.tsx
    │   ├── Navbar.tsx
    │   ├── Footer.tsx
    │   ├── SectionHeader.tsx
    │   └── StateViews.tsx       # Skeleton loader, ErrorBanner, EmptyState
    └── sections/
        ├── HeroSection.tsx      # Profil, tagline, badge, 4 pilar operasional, & CTA
        ├── LandscapeSection.tsx # The Shift, Attack Surface, Stakes, Cost, Gap, Differentiators, Internal SOC vs Vyantric
        ├── OfferingsSection.tsx # 6 layanan inti, 5 model konsumsi, 3 paket, 6 add-on, & commercial terms
        ├── OperationsSection.tsx# Siklus 6 tahap, deliverables, alur insiden 10 langkah, & onboarding 90 hari
        ├── SlaMetricsSection.tsx# Tabel SLA kontraktual, metrik keberhasilan, & compliance frameworks
        ├── IndustriesSection.tsx# Filter industri & kartu Problem / Solution / Result
        └── AssessmentSection.tsx# Form Cyber Resilience Assessment & konsultasi
```

## Prasyarat & Instalasi

- **Node.js ≥ 18** (disarankan Node ≥ 22.13 jika menjalankan `vyantric-api` di mesin yang sama)
- **npm ≥ 9**

```bash
cd vyantric-web
cp .env.example .env
npm install
```

### Konfigurasi `.env`

```env
VITE_API_BASE_URL=http://localhost:3000
```

> Catatan keamanan: Frontend hanya mengakses endpoint publik (`GET /api/*` non-admin dan `POST /api/assessments`). Endpoint internal `GET /api/assessments*` yang dilindungi `X-API-Key` sengaja tidak dipanggil dari browser agar tidak ada kredensial rahasia yang terekspos di bundle frontend.

## Menjalankan Frontend Bersamaan dengan `vyantric-api`

1. **Terminal 1 — Jalankan Backend (`vyantric-api`):**
   ```bash
   cd vyantric-api
   cp .env.example .env
   npm run setup
   npm start
   # Berjalan di http://localhost:3000
   ```

2. **Terminal 2 — Jalankan Frontend (`vyantric-web`):**
   ```bash
   cd vyantric-web
   cp .env.example .env
   npm run dev
   # Berjalan di http://localhost:5173
   ```

3. **Build Production:**
   ```bash
   npm run typecheck
   npm run build
   ```

## Daftar Endpoint yang Dikonsumsi

| Method | Endpoint | Digunakan di Section |
|---|---|---|
| `GET` | `/api/company` | `HeroSection`, `LandscapeSection` (differentiators), `Footer` |
| `GET` | `/api/company/contact` | `Footer` (Alexander Sie To & Jakarta Office SCBD) |
| `GET` | `/api/landscape` | `LandscapeSection` (The Shift, Attack Surface, The Stakes, The Cost, The Gap) |
| `GET` | `/api/soc-comparison` | `LandscapeSection` (Internal SOC vs. Vyantric) |
| `GET` | `/api/services` | `OfferingsSection` (6 layanan inti) |
| `GET` | `/api/deployment-models` | `OfferingsSection` (5 model konsumsi) |
| `GET` | `/api/packages` | `OfferingsSection` (Essential, Pro, Sovereign + pewarisan fitur) |
| `GET` | `/api/add-ons` | `OfferingsSection` (6 add-on + surcharge +22%) |
| `GET` | `/api/commercial-terms` | `OfferingsSection` (Included, Billed Separately, Not Included, Site Definition) |
| `GET` | `/api/security-cycle` | `OperationsSection` (Detect → Improve + deliverables) |
| `GET` | `/api/incident-workflow` | `OperationsSection` (10 langkah penanganan insiden) |
| `GET` | `/api/onboarding` | `OperationsSection` (90-Day Onboarding + 2-Week Assessment pre-step) |
| `GET` | `/api/sla` | `SlaMetricsSection` (SLA kontraktual per severity & availability) |
| `GET` | `/api/success-metrics` | `SlaMetricsSection` (Coverage, MTTD/MTTriage/MTTR, Risk Reduction, Governance) |
| `GET` | `/api/frameworks` | `SlaMetricsSection` (ISO 27001/27035/22301, NIST CSF, MITRE ATT&CK, PCI DSS, SOC 2, PDP) |
| `GET` | `/api/industries` | `IndustriesSection` (daftar industri + filter tab) |
| `GET` | `/api/scenarios` | `IndustriesSection` (kartu Problem / Solution / Result) |
| `GET` | `/api/assessments/options` | `AssessmentSection` (opsi enum & batas input dari DB) |
| `POST` | `/api/assessments` | `AssessmentSection` (submit form: `201`, `422`, `429`, `400`, `500`) |

## Pengujian

- **Validasi parity test (tanpa dependensi eksternal):**
  ```bash
  npm run test:validators
  ```
- **Uji integrasi manual terhadap `vyantric-api`:**
  1. Pastikan `vyantric-api` menyala di `http://localhost:3000`.
  2. Buka `http://localhost:5173`, verifikasi seluruh 6 section memuat data dari database SQLite.
  3. Uji form dengan input tidak valid (mis. nama 1 huruf, email salah, pesan < 10 karakter, consent tidak dicentang) → pesan error muncul per field sebelum request terkirim.
  4. Uji form dengan input valid → menerima respons `201 Created` beserta kode referensi `VYA-YYYYMMDD-XXXXXX`.
  5. Matikan `vyantric-api` dan muat ulang halaman → `ErrorBanner` dengan tombol **Retry** tampil tanpa membuat aplikasi crash.
