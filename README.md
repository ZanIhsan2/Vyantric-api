# Vyantric API

Backend REST API untuk **Website Company Profile Vyantric**, disusun dari dokumen *VYANTRIC – General Deck* (33 halaman).
API menyajikan seluruh konten resmi deck (profil, layanan, paket, add-on, SLA, onboarding, skenario industri, dst.)
dan menyimpan permintaan **Cyber Resilience Assessment / Konsultasi** dari form website ke database.

- **Stack:** Node.js ≥ 22.13 · SQLite (`node:sqlite` bawaan Node) · **tanpa dependensi npm** (tidak perlu `npm install`)
- **Mengapa tanpa framework?** Reviewer cukup punya Node 22 — `git clone`, `npm run setup`, `npm start`. Tidak ada
  build step, tidak ada server database terpisah. Lapisan *repository* memisahkan SQL dari logika bisnis sehingga
  migrasi ke PostgreSQL/MySQL atau pemindahan ke Express/Fastify/Laravel hanya menyentuh `config/` dan `repositories/`.

---

## 1. Arsitektur

```
HTTP request
   │
   ▼
app.js ── CORS/security headers ── Router (core/router.js)
   │            │
   │            ├─ middleware/  (rateLimit, requireApiKey)
   │            └─ body parser  (core/http.js: 415 / 413 / 400)
   ▼
controllers/   tipis: ambil input dari request, panggil service, kembalikan {message, data, meta}
   ▼
services/      logika bisnis (mis. pewarisan fitur paket, pengelompokan SLA, enum form dari DB)
   ▼   ▲
validators/    validasi input murni (tanpa I/O) -> {value, errors[]}
   ▼
repositories/  satu-satunya lapisan yang menulis SQL (parameterized query)
   ▼
SQLite  (db/migrations/*.sql  +  seeders/)
```

Composition root ada di `src/routes/index.js` (merakit repository → service → controller → route).
Karena semua dependensi disuntikkan (`createApp({ db, config })`), test memakai DB `:memory:` dan server nyata di port acak.

### Struktur folder

```
vyantric-api/
├── package.json  .env.example  .gitignore  README.md
├── data/                      # file SQLite (di-ignore git)
├── docs/screenshots/          # screenshot bukti uji di sini
├── src/
│   ├── server.js              # entry point + graceful shutdown
│   ├── app.js                 # request handler, error handling, envelope
│   ├── config/                # index.js (env), database.js (koneksi + transaction)
│   ├── core/                  # router, http helper, error classes
│   ├── middleware/            # auth (X-API-Key), rateLimit
│   ├── routes/index.js        # composition root + peta route
│   ├── controllers/           # company, insight, offering, operations, industry, assessment, health
│   ├── services/              # company, insight, offering, operations, industry, assessment
│   ├── validators/            # assessment.validator.js
│   ├── repositories/          # catalog.repository.js, assessment.repository.js
│   ├── db/migrate.js          # migrator + migrations/001_init.sql
│   └── seeders/               # index.js + data/{company,narrative,offerings,operations}.js
└── tests/                     # node:test (48 tes)
```

---

## 2. Skema database

Dua kelompok tabel: **katalog** (read-only, diisi seeder dari deck) dan **transaksional** (`assessments`).

```mermaid
erDiagram
  packages ||--o{ package_features : has
  packages ||--o| packages : "inherits_from (Essential→Pro→Sovereign)"
  industries ||--o{ scenarios : "industry_id"
  assessments { int id PK
    text reference UK "VYA-YYYYMMDD-XXXXXX"
    text full_name
    text email
    text phone
    text company_name
    text job_title
    text industry
    int endpoint_count
    int site_count
    text interested_package
    text deployment_model
    text message
    int privacy_consent
    text status "new|contacted|scheduled|closed"
    text created_at }
```

| Kelompok | Tabel | Isi (sumber deck) |
|---|---|---|
| Profil | `company_profile`, `contacts`, `pillars`, `services`, `differentiators` | Tagline, badge, 4 pilar, 6 layanan, nilai pembeda, kontak Alexander Sie To & Jakarta Office |
| Narasi | `insights` (shift / attack_surface / cost / gap), `statistics`, `frameworks`, `framework_mappings` | The Shift, Attack Surface, The Cost, The Gap, IBM/Verizon, ISO/NIST/MITRE/PCI/SOC 2 |
| Penawaran | `packages`, `package_features`, `add_ons`, `commercial_terms`, `sla_targets` | 3 tier, 6 add-on (+22%/site), included / billed separately / not included, definisi 1 site, SLA |
| Operasi | `security_cycle_stages`, `deliverables`, `incident_workflow_steps`, `deployment_models`, `onboarding_phases`, `assessment_scope_steps`, `success_metrics` | Detect→Improve, alur insiden 10 langkah, 5 model konsumsi, onboarding 90 hari |
| Pasar | `industries`, `scenarios`, `soc_comparisons` | 5 industri, skenario problem/solution/result, Internal SOC vs Vyantric |
| Teknis | `architecture_layers`, `data_sources`, `roadmap_phases` | Appendix A1, A2, A6 |
| Lain | `site_notes` | Disclaimer resmi deck, dikirim sebagai `meta.note` |
| Transaksi | **`assessments`** | Permintaan dari form (dengan `CHECK` constraint & index) |

### Keputusan desain penting

- **Paket diwariskan.** Deck menulis "Everything in ESSENTIAL/PRO". Disimpan sebagai `inherits_from`; API mengembalikan `features` (milik tier itu) dan `all_features` (hasil pewarisan). Batas `null` berarti *tanpa batas / per scope / per kontrak* (Sovereign).
- **Tidak ada harga.** Deck tidak mencantumkan nominal tarif (hanya aturan: +22% per site tambahan dan "unit rate stated in contract"), jadi API tidak mengarang angka. Tersedia `surcharge_percent: 22` dan teks `billing_basis`.
- **Skenario hanya yang ada di deck** (Financial Institution, Manufacturing, Enterprise Group). Industri lain (Logistics, Healthcare, Smart Cities) tersedia di `/api/industries` dengan `scenarios: []` — tidak dibuatkan studi kasus fiktif. Tambahkan lewat `src/seeders/data/company.js` bila sudah ada materi resminya.
- **Enum form berasal dari DB.** Pilihan `industry`, `interested_package`, `deployment_model` divalidasi terhadap katalog, jadi form tidak bisa menyimpang dari data resmi (`other` dan `not_sure` ditambahkan).
- **Persetujuan PDP.** Form memerlukan `privacy_consent: true` karena menyimpan data pribadi (nama, email, telepon).
- **Data pribadi dilindungi.** `GET /api/assessments*` memerlukan header `X-API-Key` (fail-closed jika `ADMIN_API_KEY` kosong, perbandingan *timing-safe*). `POST` dibatasi rate limit per IP dan ukuran body.
- Deck bertanda *Proprietary & Confidential* dan angka IBM/Verizon berstatus "verify before each client presentation" — pastikan konten disetujui pemilik sebelum dipublikasikan.

---

## 3. Instalasi & menjalankan

**Prasyarat:** Node.js **≥ 22.13** (`node -v`). Tidak ada `npm install`.

```bash
cp .env.example .env        # sesuaikan bila perlu (Windows: copy .env.example .env)
npm run setup               # = npm run migrate && npm run seed
npm start                   # http://localhost:3000/api
# opsional: npm run dev     # auto-reload
```

| Perintah | Fungsi |
|---|---|
| `npm run migrate` | Menerapkan `src/db/migrations/*.sql` yang belum tercatat di `schema_migrations` (idempotent) |
| `npm run seed` | Mengisi/menyegarkan tabel katalog dari deck (idempotent, **tidak menyentuh** `assessments`) |
| `npm run setup` | Migrasi + seed |
| `npm start` / `npm run dev` | Menjalankan server |
| `npm test` | Menjalankan 48 automated test (DB in-memory) |

### Environment (`.env.example`)

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` / `HOST` | `3000` / `0.0.0.0` | Alamat server |
| `DB_PATH` | `data/vyantric.db` | File SQLite (`:memory:` untuk sementara) |
| `CORS_ORIGIN` | `*` | Isi domain website di production |
| `ADMIN_API_KEY` | `change-me-in-dev` | **Wajib diganti**; kunci untuk `GET /api/assessments*` |
| `BODY_LIMIT_BYTES` | `102400` | Batas body → `413` |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | `60000` / `20` | Rate limit `POST /api/assessments` → `429` |

---

## 4. Format respons

```jsonc
// sukses
{ "success": true, "message": "…", "data": { }, "meta": { } }          // meta opsional (note / pagination)
// gagal
{ "success": false, "message": "…", "errors": [ { "field": "email", "message": "…" } ] }
```

| Status | Kapan |
|---|---|
| `200` / `201` | Berhasil / data assessment berhasil dibuat |
| `400` | JSON rusak, body kosong, body bukan object |
| `401` | `X-API-Key` hilang/salah |
| `404` | Route atau resource tidak ada |
| `405` | Method salah (header `Allow` disertakan) |
| `413` / `415` | Body terlalu besar / bukan `application/json` |
| `422` | Validasi gagal (`errors[]` per field) |
| `429` | Rate limit |
| `500` | Error tak terduga (detail hanya di log server) |

---

## 5. Daftar endpoint

Semua `GET` publik kecuali ditandai 🔒 (butuh header `X-API-Key`).

| Method | Path | Deskripsi |
|---|---|---|
| GET | `/api` | Indeks endpoint |
| GET | `/api/health` | Health check (menguji koneksi DB) |
| GET | `/api/company` | Profil, tagline, badge, pilar, nilai pembeda, kontak |
| GET | `/api/company/contact` | Alexander Sie To + Jakarta Office |
| GET | `/api/services` · `/api/services/:slug` | 6 layanan (24/7 SOC, MDR, Threat Intelligence, Incident Response, Compliance Evidence, Continuous Improvement) |
| GET | `/api/landscape` | The Shift, Attack Surface, The Stakes (statistik IBM/Verizon), The Cost, The Gap |
| GET | `/api/frameworks` · `/api/framework-mappings` | Kerangka kerja (ISO, NIST, MITRE, PCI DSS, SOC 2, CIS, PDP…) & pemetaan deliverable → evidence |
| GET | `/api/packages` · `/api/packages/:slug` | SOC Essential, MDR Pro, Sovereign (`essential` / `pro` / `sovereign`) |
| GET | `/api/add-ons` | 6 add-on dan dasar penagihan |
| GET | `/api/commercial-terms` | Included / billed separately / not included / definisi 1 site |
| GET | `/api/sla` | SLA kontraktual per severity, availability, helpdesk, on-site |
| GET | `/api/security-cycle` | Detect→Triage→Investigate→Respond→Report→Improve + deliverables per case/period |
| GET | `/api/incident-workflow` | Alur insiden 10 langkah |
| GET | `/api/onboarding` | Opsi 2-Week Assessment + 4 fase onboarding 90 hari |
| GET | `/api/deployment-models` | Managed, Hybrid, Private/Dedicated, Co-Managed, Multi-Site |
| GET | `/api/success-metrics` | Coverage, Detection & Response, Risk Reduction, Governance |
| GET | `/api/soc-comparison` | Internal SOC vs Vyantric |
| GET | `/api/architecture` · `/api/roadmap` | Arsitektur teknis, sumber data & integrasi, roadmap 12 bulan |
| GET | `/api/industries` · `/api/industries/:slug` | 5 industri (+ skenario terkait) |
| GET | `/api/scenarios` | Skenario `problem` / `solution` / `result` |
| GET | `/api/assessments/options` | Pilihan valid & batas untuk membangun form |
| **POST** | **`/api/assessments`** | **Kirim permintaan Cyber Resilience Assessment / konsultasi** |
| GET 🔒 | `/api/assessments` | Daftar (query: `page`, `per_page` ≤100, `status`, `industry`, `search`) |
| GET 🔒 | `/api/assessments/:id` | Detail satu permintaan |

### Aturan validasi `POST /api/assessments`

| Field | Wajib | Aturan |
|---|---|---|
| `full_name` | ✔ | string 2–100 |
| `email` | ✔ | format email valid, ≤254, disimpan lowercase |
| `phone` | – | 6–20 karakter: angka, spasi, `+ - ( )` |
| `company_name` | ✔ | string 2–150 |
| `job_title` | – | ≤100 |
| `industry` | ✔ | salah satu slug dari `/api/industries` atau `other` |
| `endpoint_count` | ✔ | bilangan bulat 1 – 1.000.000 (string angka diterima) |
| `site_count` | – | bilangan bulat 1 – 1.000, default `1` |
| `interested_package` | – | `essential` · `pro` · `sovereign` · `not_sure` (default) |
| `deployment_model` | – | slug dari `/api/deployment-models` |
| `message` | ✔ | 10–2000 karakter |
| `privacy_consent` | ✔ | harus boolean `true` |

Field tak dikenal (mis. `status`, `id`) diabaikan.

### Contoh request / response

**Sukses — `201 Created`**
```bash
curl -i -X POST http://localhost:3000/api/assessments \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Budi Santoso","email":"budi@contoh.co.id","phone":"+62 812 1111 2222",
       "company_name":"PT Contoh Sejahtera","industry":"financial-services","endpoint_count":320,
       "site_count":2,"interested_package":"pro","deployment_model":"hybrid-soc",
       "message":"Kami ingin menjadwalkan Cyber Resilience Assessment.","privacy_consent":true}'
```
```json
{"success":true,"message":"Your Cyber Resilience Assessment request has been received. Our team will contact you shortly.",
 "data":{"id":1,"reference":"VYA-20261214-76C056","full_name":"Budi Santoso","email":"budi@contoh.co.id",
 "phone":"+62 812 1111 2222","company_name":"PT Contoh Sejahtera","job_title":null,"industry":"financial-services",
 "endpoint_count":320,"site_count":2,"interested_package":"pro","deployment_model":"hybrid-soc",
 "message":"Kami ingin menjadwalkan Cyber Resilience Assessment.","privacy_consent":true,"status":"new",
 "created_at":"2026-12-14T04:02:40.435Z"}}
```

**Gagal validasi — `422 Unprocessable Entity`**
```bash
curl -i -X POST http://localhost:3000/api/assessments -H "Content-Type: application/json" \
  -d '{"full_name":"A","email":"bukan-email","industry":"crypto","endpoint_count":-3,"message":"hi"}'
```
```json
{"success":false,"message":"Validation failed.","errors":[
 {"field":"full_name","message":"Full name must be at least 2 characters."},
 {"field":"email","message":"Email must be a valid email address."},
 {"field":"company_name","message":"Company name is required."},
 {"field":"industry","message":"Industry must be one of: manufacturing-industrial, logistics-supply-chain, financial-services, healthcare, smart-cities-public-sector, other."},
 {"field":"endpoint_count","message":"Endpoint count must be between 1 and 1,000,000."},
 {"field":"message","message":"Message must be at least 10 characters."},
 {"field":"privacy_consent","message":"You must consent to the processing of your personal data (privacy_consent must be true)."}]}
```

**JSON rusak — `400`**
```bash
curl -i -X POST http://localhost:3000/api/assessments -H "Content-Type: application/json" -d '{"full_name":'
# {"success":false,"message":"Malformed JSON in request body.","errors":[]}
```

**Memeriksa data tersimpan**
```bash
curl -i http://localhost:3000/api/assessments                                   # 401 tanpa key
curl "http://localhost:3000/api/assessments?per_page=5&status=new" -H "X-API-Key: change-me-in-dev"
curl http://localhost:3000/api/assessments/1 -H "X-API-Key: change-me-in-dev"
```
```json
{"success":true,"message":"Assessment requests retrieved.","data":[{"id":1,"reference":"VYA-20261214-76C056", "...":"..."}],
 "meta":{"page":1,"per_page":5,"total":1,"total_pages":1}}
```

**Contoh data katalog — `GET /api/packages/pro`** (dipersingkat)
```json
{"success":true,"message":"Service package retrieved.","data":{"slug":"pro","name":"Vyantric MDR Pro",
 "target_audience":"Limited IT staff, no dedicated security team.","includes_tier":"essential",
 "limits":{"endpoints":500,"log_sources":50,"packet_capture_retention_days":30,"note":null},
 "features":["Up to 500 endpoints and 50 log sources","Traffic packet capture — 30-day retention",
             "Quarterly threat hunting + IOC analysis","Platform access for your own analysts"],
 "all_features":["24/7 SOC monitoring, triage and response","…","Platform access for your own analysts"],
 "same_contractual_sla":true},
 "meta":{"note":"All tiers include the same contractual SLA. Final scope agreed per engagement."}}
```

---

## 6. Testing & bukti uji

```bash
npm test
```

48 tes (`tests/catalog.test.js`, `tests/assessments.test.js`) berjalan terhadap server HTTP nyata + DB in-memory, mencakup:

- **Kebenaran data deck:** limit tiap paket (200/20/7 hari, 500/50/30 hari, Sovereign tanpa batas), add-on +22%, daftar *not included* & *billed separately*, seluruh nilai SLA (1/2/12 jam, 12/48/72 jam, 24/72 jam, 10 false positive, 99,90% / 99%, 5 menit, 2 jam), 6 tahap siklus, 10 langkah insiden, fase onboarding hari 0–15/16–30/31–60/61–90, 3 skenario.
- **Form:** `201` (lengkap & minimal), `422` untuk 17 kasus tidak valid, data **benar-benar persisten** di DB, tidak ada penyimpanan saat gagal, field tak dikenal diabaikan, upaya SQL injection tersimpan sebagai teks biasa.
- **Protokol:** `400` (JSON rusak/kosong/array/null), `413`, `415`, `405`+`Allow`, `404`.
- **Keamanan:** `401` tanpa/dengan key salah, fail-closed tanpa `ADMIN_API_KEY`, `%` pada `search` diperlakukan literal, `429` rate limit.

Hasil run terakhir: `tests 48 · pass 48 · fail 0`.

### screenshot bukti uji

1. `![Testing](docs/screenshots/01-test-npm.png)`.
2. `![POST 201](docs/screenshots/02-post-assessments(201).png)`.
3. `![POST 422](docs/screenshots/03-post-assessments(422).png)`.
4. `![GET 200](docs/screenshots/04-get-assessments(200).png)` dengan key X-Header.
5. `![GET 401](docs/screenshots/05-get-assessments(401).png)` tanpa key.
6. `![GET 200](docs/screenshots/06-get-packages(200).png)`.


---

## 7. Mengemas untuk reviewer

```bash
git init && git add . && git commit -m "Vyantric API"          # .env & *.db sudah di-ignore
# atau ZIP (tanpa .env dan data/*.db):
zip -r vyantric-api.zip . -x ".env" "data/*.db*" ".git/*"
```
Reviewer cukup menjalankan: `cp .env.example .env && npm run setup && npm start`.

## 8. Catatan & pengembangan lanjut

- SQLite dipakai karena paling praktis; ganti driver di `config/database.js` dan `repositories/` bila ingin PostgreSQL/MySQL. Migrasi berupa SQL biasa (`src/db/migrations`).
- `node:sqlite` berstatus *experimental* di Node 22 (peringatan disembunyikan lewat `--disable-warning`).
- Rate limiter bersifat in-memory (single instance); gunakan Redis/gateway bila di-scale horizontal.
- Ide lanjutan: `PATCH /api/assessments/:id` untuk mengubah `status`, notifikasi email ke tim sales, OpenAPI spec.
