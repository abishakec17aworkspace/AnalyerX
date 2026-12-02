# AnalyticX (Analytic Studio)

## https://analytic-studio.vercel.app/

A web-based data analysis workbench. Upload a CSV, understand it, clean it, edit it,
visualise it, ask an AI about it, and export the result, all from one dashboard.

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 3, React Router 7, Recharts, Axios, Lucide icons |
| Authentication | Supabase Auth (email + password), used from the frontend only |
| Backend | FastAPI, Pandas, Uvicorn |
| AI | Google Gemini via the `google-genai` SDK |
| Storage | In-memory Python dictionary (no database) |

---

## 1. Project structure

```
AnalyerX/
├── Backend/                      FastAPI application
│   ├── main.py                   App entry point, CORS, router registration
│   ├── requirements.txt
│   ├── .env                      GEMINI_API_KEY, GEMINI_MODEL
│   ├── routes/                   HTTP layer (one router per feature)
│   │   ├── Upload.py             POST /Upload/
│   │   ├── dataset.py            GET  /Dataset/{id}/versions | source/{v} | overview
│   │   ├── processing.py         POST /Processing/         (Cleaning Studio)
│   │   ├── processing_studio.py  /Processing/Add|Edit|Reorder|{id}, /Export/SelectedColumns
│   │   ├── export.py             GET  /Export/{id}         (cleaned CSV download)
│   │   └── ai_Insights.py        POST /AI/insights/{id}, /AI/ask/{id}
│   ├── services/                 Business logic
│   │   ├── DataOverview.py       Profiling: types, missing, stats, duplicates
│   │   ├── data_processing.py    Cleaning engine (missing values, dtypes, duplicates)
│   │   ├── cleaning_service.py   Orchestrates a cleaning run and versioning
│   │   ├── cleaned_dataset_output.py  Before/after cleaning report
│   │   ├── dataset_services.py   Thin wrapper over the store
│   │   ├── dataset_export.py     Writes cleaned CSV to exports/
│   │   └── genai_services.py     Dataset summary + Gemini prompts
│   ├── Storage/dataset_store.py  The in-memory versioned dataset store
│   └── exports/                  Generated CSV files
└── frontend2/                    React single-page application
    ├── index.html, vite.config.js, tailwind.config.js, postcss.config.js
    ├── .env                      Supabase URL and publishable key
    └── src/
        ├── main.jsx, App.jsx     Providers and route table
        ├── Pages/                LandingPage, LoginPage, Dashboard/*
        ├── Layout/               DashboardLayout
        ├── component/            Navbar, Sidebar, ProtecetedRoute and feature folders
        │   ├── CleaningStudio/   Cleaning UI modules
        │   ├── DataManagement/   Add / Edit / Reorder
        │   ├── DataExport/       Column selector, options, preview
        │   └── SmallComp/        Overview widgets and charts
        ├── context/              AuthContext (Supabase session), DatasetContext (app state)
        ├── services/             Axios API clients and Supabase auth helpers
        └── config/supabaseClient.js
```

---

## 2. Workflow

### 2.1 User journey

```
Landing → Login/Signup (Supabase) → Dashboard
   │
   ├─ 1. Upload ............ choose a CSV, backend stores it, returns dataset_id + overview
   ├─ 2. Overview .......... shape, data types, missing values, statistics, categories
   ├─ 3. Data Preview ...... browse rows of the selected version
   ├─ 4. Visualizations .... histograms, box plots, quality charts (Recharts)
   ├─ 5. Cleaning Studio ... missing-value rules, duplicate removal, column
   │                         normalisation, dtype conversion → creates version v1, v2 …
   ├─ 6. Processing ........ add row/column, edit cell, rename column,
   │                         reorder columns, export selected columns (CSV / XLSX)
   └─ 7. AI Insights ....... auto-generated report and free-form Q&A (Gemini)
```

All dashboard routes sit behind `ProtecetedRoute`, which redirects unauthenticated
users to `/Login`.

### 2.2 Data flow

```
Browser (React)                          FastAPI                         Store
─────────────────                        ───────                         ─────
Upload.jsx ── POST /Upload/ (CSV) ─────▶ pandas.read_csv ─────────────▶ datasets[id].original
             ◀── dataset_id + overview ─ Data_Overview_Output

CleaningPage ─ POST /Processing/ ──────▶ cleaning_service.clean_dataset
                                         └ data_processing.process_dataset
                                         └ cleaned_dataset_output (report)
             ◀── version vN + report ──                               ─▶ datasets[id].cleaned_versions[vN]

ProcessingPage ─ /Processing/Add|Edit|Reorder ─▶ processing_studio ───▶ datasets[id].processed
               ─ POST /Export/SelectedColumns ─▶ StreamingResponse (CSV or XLSX)

AiInsight ─ POST /AI/insights/{id}?version= ─▶ genai_services ─▶ Gemini API
          ─ POST /AI/ask/{id}?version=
```

### 2.3 Dataset versioning model

Every uploaded dataset gets a UUID and a record with three layers:

| Layer | Name used in API | Created by |
|---|---|---|
| Untouched upload | `original` | Upload |
| Cleaning snapshots | `v1`, `v2`, … | Each Cleaning Studio run (can start from any earlier version) |
| Working copy | `processed` | Processing Studio edits. Reset whenever a new cleaned version is created |

Most read endpoints accept `?version=` so the UI, charts and AI can look at any layer.

---

## 3. API reference

| Method | Path | Purpose |
|---|---|---|
| GET | `/` , `/Health` | Liveness checks |
| POST | `/Upload/` | Upload a CSV (multipart field `dataset`) |
| GET | `/Dataset/{id}/versions` | List available versions |
| GET | `/Dataset/{id}/source/{version}` | Full rows for a version |
| GET | `/Dataset/{id}/overview?version=` | Profile plus rows for a version |
| POST | `/Processing/` | Run the cleaning engine, create a new `vN` |
| GET | `/Processing/{id}` | Current Processing Studio data |
| POST | `/Processing/Add` | Add row or column |
| PUT | `/Processing/Edit` | Edit cell or rename column |
| PUT | `/Processing/Reorder` | Reorder columns |
| POST | `/Export/SelectedColumns` | Download chosen columns as CSV or XLSX |
| GET | `/Export/{id}` | Download latest cleaned CSV |
| POST | `/AI/insights/{id}?version=` | Generate the AI report |
| POST | `/AI/ask/{id}?version=` | Ask a question about the data |

Interactive docs are served by FastAPI at `/docs` (Swagger) and `/redoc`.

---

## 4. Environment variables

**Backend** (`Backend/.env`)

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Yes (for AI features) | Google Gemini API key |
| `GEMINI_MODEL` | Yes (for AI features) | Model name your key supports |

**Frontend** (`frontend2/.env`)

| Variable | Required | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase public (publishable) key |
| `VITE_API_URL` | Recommended | Backend base URL. Currently read by `aiServices.js` only, see Deployment |

Vite bakes `VITE_*` values into the bundle **at build time**, so set them before
running `npm run build`. Never put secrets in a `VITE_*` variable.

---

## 5. Run locally

**Backend**

```bash
cd Backend
python -m venv venv
venv\Scripts\activate            # Windows   (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
pip install python-dotenv google-genai openpyxl     # see "Deployment readiness" below
uvicorn main:app --reload --port 8000
```

API at http://127.0.0.1:8000, docs at http://127.0.0.1:8000/docs

**Frontend**

```bash
cd frontend2
npm install
npm run dev
```

App at http://localhost:5173 (the only origin the backend's CORS currently allows).

---

## 6. Deployment overview

### 6.1 Target architecture

```
                 ┌──────────────────────────┐
  User ─HTTPS──▶ │ Static host / CDN        │  frontend2/dist  (npm run build)
                 │ (Vercel, Netlify, S3…)   │
                 └────────────┬─────────────┘
                              │ HTTPS (Axios / fetch)
                 ┌────────────▼─────────────┐        ┌────────────────┐
                 │ FastAPI + Uvicorn        │───────▶│ Google Gemini  │
                 │ (Render, Railway, VM…)   │        └────────────────┘
                 │ in-memory dataset store  │
                 └──────────────────────────┘
  Browser ─────────────▶ Supabase Auth (direct from the frontend)
```

Three external services are involved: a static host, a Python host, and Supabase
(managed, already external). Gemini is called server-side only.

### 6.2 Build and run commands

| Part | Command | Output / notes |
|---|---|---|
| Frontend build | `cd frontend2 && npm ci && npm run build` | Static files in `dist/` |
| Frontend config | Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_API_URL` before the build | Baked into the bundle |
| Backend install | `cd Backend && pip install -r requirements.txt` | Plus the missing packages listed below |
| Backend start | `uvicorn main:app --host 0.0.0.0 --port $PORT` | Run from the `Backend/` directory |
| Backend env | `GEMINI_API_KEY`, `GEMINI_MODEL` as host-level secrets | Do not ship `.env` |
| Health check | `GET /Health` | Returns `{"status": "Running"}` |

Single-page-app routing: the frontend uses `BrowserRouter`, so the static host must
rewrite every unknown path to `index.html`, otherwise refreshing `/dashboard/overview`
returns 404.

### 6.3 Items to resolve before going live

Full detail, file names and line context are in **PROJECT_AUDIT.md**. Summary:

| # | Area | What to know |
|---|---|---|
| 1 | **Run exactly one backend worker** | Datasets live in a Python dict inside the process. Several workers or instances each have their own empty store, so a user's `dataset_id` will 404 on a different worker. Any restart or redeploy wipes all datasets. |
| 2 | **No persistence** | Uploaded and cleaned data are lost on restart. For multi-user production, move the store to a database or object storage (for example Postgres or S3), keeping the same function interface in `Storage/dataset_store.py`. |
| 3 | **Missing Python dependencies** | `requirements.txt` does not list `python-dotenv`, `google-genai`, or `openpyxl`, all imported by live code. A clean install on a server will crash on start or on first AI/XLSX request. |
| 4 | **CORS is localhost only** | `main.py` allows only `http://localhost:5173` and `http://127.0.0.1:5173`. The deployed frontend domain must be added. |
| 5 | **Hard-coded API URL** | `http://127.0.0.1:8000` is hard-coded in `processingService.js` and `Upload.jsx` (the two live files). Only `aiServices.js` honours `VITE_API_URL`. In production the app will call the visitor's own machine. |
| 6 | **Backend has no authentication** | Supabase protects only the React routes. Anyone who knows the API URL can call every endpoint. Consider verifying the Supabase JWT in FastAPI and tying `dataset_id` to a user. |
| 7 | **Secrets handling** | `Backend/.env` holds a live Gemini key, and `frontend2/.gitignore` does not exclude `.env`. Add it before committing, and rotate the Gemini key if this archive was shared. |
| 8 | **Ephemeral disk** | `exports/` is written to the local filesystem. On most PaaS hosts it is cleared on redeploy. Fine for transient downloads only. |
| 9 | **Cleaned-CSV download route** | `GET /Export/{id}` reads from a different store than the one uploads use, so it will respond 404 for normal datasets. Details in PROJECT_AUDIT.md. |
| 10 | **Upload size** | The live `/Upload/` route has no size limit. The 10 MiB guard exists only in the unregistered `Upload2.py`. Set a proxy-level limit as well. |
| 11 | **Payload size** | `/Dataset/{id}/source` and `/overview` return every row as JSON. Large CSVs mean heavy responses and high memory use. |
| 12 | **Debug output** | Routes `print()` dataset IDs and store contents. Prefer `logging` and avoid dumping store metadata in production logs. |

### 6.4 Suggested hosting recipes

**Simple demo (free tier friendly)**
Frontend on Vercel or Netlify, backend on Render or Railway with a single instance,
Supabase for auth. Accept that datasets disappear on restart or sleep.

**Single VM (full control)**
Nginx serves `frontend2/dist` and reverse-proxies `/api` to Uvicorn on a systemd
service with one worker, TLS via Let's Encrypt. Requires the API base URL to be
set consistently (see item 5).

**Container**
Two images: Node build stage copying `dist/` into Nginx, and a Python slim image
running Uvicorn. Pass environment variables at runtime for the backend and at
build time for the frontend.

### 6.5 Pre-launch checklist

- [ ] `requirements.txt` completed and a fresh virtualenv install succeeds
- [ ] `VITE_API_URL` set and the two hard-coded URLs replaced
- [ ] Production origin added to CORS
- [ ] `.env` excluded from version control, Gemini key rotated if exposed
- [ ] Backend running with one worker
- [ ] Host rewrites unknown paths to `index.html`
- [ ] Supabase Auth redirect URLs include the production domain
- [ ] Upload size limit set at the proxy
- [ ] `/Health` wired to the host's health check
- [ ] Smoke test: upload, clean, edit, export, AI insight

---

## 7. Further reading

- **PROJECT_AUDIT.md** lists files, imports and packages that do not contribute to
  the running application, plus the verified issues behind the table above.
