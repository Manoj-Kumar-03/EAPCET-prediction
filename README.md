# EAPCET College Prediction & Analytics Platform

> **A full-stack Data Analytics platform** built on the TG EAPCET 2025 Final Phase admissions dataset.
> Converts raw government admissions data into interactive analytics, statistical insights, and a college eligibility predictor.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000?style=flat&logo=vercel)](https://frontend-seven-gules-85.vercel.app)
[![API Docs](https://img.shields.io/badge/API%20Docs-FastAPI%20Swagger-009688?style=flat&logo=fastapi)](https://tgeapcet-backend.onrender.com/docs)
[![GitHub](https://img.shields.io/badge/GitHub-imran17--wq-181717?style=flat&logo=github)](https://github.com/imran17-wq/EAPCET-prediction-)

---

## 📌 Project Overview

This project analyses the **TG EAPCET 2025 Final Phase allotment data** — a 951-row, 31-column government admissions dataset — and transforms it into a production-deployed analytics platform that:

- Loads, cleans, and preprocesses raw CSV data using **Pandas**
- Exposes a **FastAPI** REST backend with 20+ analytics endpoints
- Renders an **interactive React dashboard** with 10+ chart types
- Powers a **rank-based eligibility predictor** using pure Pandas filtering
- Surfaces server-computed **statistical insights** from the data

---

## 🎯 Problem Statement

Every year, hundreds of thousands of Telangana students face the EAPCET college selection process with limited visibility into historical cutoffs. The raw allotment data published by the government is a flat CSV that is:

- Difficult to query for individuals without technical skill
- Impossible to compare across colleges, branches, and categories without transformation
- Scattered across 22 category-gender combinations per college-branch row

This platform solves that by building a complete **data pipeline and analytics layer** on top of the raw data.

---

## 🧮 Key Data Analytics Features

| Feature | Description |
|---------|-------------|
| **Dataset Overview** | 6 KPI cards: 163 colleges, 46 branches, 951 records, 23 districts, 4 types, 19,954 rank entries |
| **Rank Distribution Histogram** | 15k-bucket histogram of all closing ranks — reveals right-skewed distribution |
| **Category Rank Comparison** | Average closing rank per reservation category (OC → ST) sorted by competitiveness |
| **Branch Competitiveness** | Avg closing rank per branch — distinguishes competition from popularity |
| **Branch Popularity Treemap** | College count per branch rendered as a proportional treemap |
| **District Distribution** | Horizontal bar of college count by district (top 15) |
| **Most/Least Competitive Colleges** | Ranked tables by average closing rank, min rank, branch count |
| **College Type Breakdown** | PVT / GOV / UNIV / SF split — pie chart |
| **Gender Quota Analysis** | BOYS vs GIRLS category cutoff entry breakdown — pie chart |
| **University Affiliation** | Colleges grouped by affiliating university |
| **Key Analytical Insights** | 6 server-computed insight statements with real numbers |
| **Rank Statistics Panel** | System-wide mean, median, Q1/Q3, std deviation |

---

## 🔮 Prediction Features

| Feature | Description |
|---------|-------------|
| **Rank Eligibility Filter** | Filters dataset by user's rank (≥ closing rank), category, and gender |
| **Smart Recommendations** | Top 3 closest colleges ranked by admission opportunity margin |
| **SAFE/MODERATE/REACH Badges** | Colour-coded competitiveness scoring (≥1.20x / 1.05x-1.20x / <1.05x of closing rank) |
| **Multi-dimensional Filters** | Client-side filter by district, college type, branch |
| **Result Summary Stats** | Total eligible options, unique colleges, rank range, branch distribution |

> **Note:** The prediction uses deterministic Pandas filtering, not a probabilistic ML model. Results are exact — not estimated.

---

## 📊 Dataset Description

**Source:** TG EAPCET 2025 Final Phase Allotment (Government of Telangana)  
**File:** `backend/data/last_ranks.csv`

| Attribute | Value |
|-----------|-------|
| Rows (wide format) | 951 (one per college × branch) |
| Rows (long format) | 19,954 (one per college × branch × category × gender) |
| Columns | 31 |
| Coverage | 163 colleges, 46 branches, 23 districts |
| Rank range | 1,228 – 151,779 |

### Column Schema

| Column | Type | Description |
|--------|------|-------------|
| `INST CODE` | string | Unique college identifier |
| `INSTITUTE NAME` | string | Full college name |
| `PLACE` | string | City/locality |
| `DIST CODE` | string | District code (23 unique) |
| `COED` | string | Co-education status (COED / GIRLS) |
| `COLLEGE TYPE` | string | PVT / GOV / UNIV / SF |
| `BRANCH CODE` | string | Branch identifier (46 unique) |
| `BRANCH NAME` | string | Full branch name |
| `OC BOYS` / `OC GIRLS` | integer (nullable) | OC category closing ranks |
| `BC_A … BC_E BOYS/GIRLS` | integer (nullable) | BC sub-category closing ranks |
| `SC_I … SC_III BOYS/GIRLS` | integer (nullable) | SC sub-category closing ranks |
| `ST BOYS` / `ST GIRLS` | integer (nullable) | ST category closing ranks |
| `EWS BOYS` / `EWS GIRLS` | integer (nullable) | EWS category closing ranks |
| `AFFILIATED TO` | string | Affiliating university |

---

## 🧹 Data Cleaning & Preprocessing

Implemented in [`backend/services/data_loader.py`](backend/services/data_loader.py):

1. **Load with dtype=str** — prevents Pandas from misinterpreting numeric rank columns with blanks as floats during read
2. **Whitespace normalisation** — `str.strip()` + `str.replace(r'\s+', ' ')` on all string columns (handles multiline quoted CSV fields)
3. **Uppercase standardisation** — all category identifiers, college codes, and branch codes normalised to uppercase
4. **Numeric coercion** — 22 rank columns converted via `pd.to_numeric(errors='coerce')` — converts `''`, `'NA'`, invalid strings → `NaN`
5. **Duplicate removal** — `drop_duplicates(subset=['INST CODE', 'BRANCH CODE'])` on the wide format
6. **Wide → Long melt** — 22 rank columns melted into `(CATEGORY, GENDER, CLOSING_RANK)` rows using `pd.melt()`
7. **NaN row removal** — rows where `CLOSING_RANK` is NaN (no recorded cutoff entry in that category) dropped from long format
8. **Integer casting** — final `CLOSING_RANK` column cast to `int` for clean comparisons
9. **Branch family mapping** — each branch code mapped to one of 4 families (TECH / CORE / PHARMA_LIFE_SCIENCES / OTHER)
10. **Singleton caching** — DataLoader implemented as a Python singleton; data loaded once at startup and held in memory

**Result:** 951 wide rows → 19,954 clean long rows ready for analysis

---

## 🔬 Exploratory Data Analysis

Key EDA findings from the actual dataset:

| Observation | Value | Calculation / Denominator Basis |
|-------------|-------|---------------------------------|
| Rank range | 1,228 – 151,779 | Full long-format dataset (`n = 19,954`) |
| System median closing rank | 96,235 | All non-null closing-rank entries |
| System mean closing rank | 90,767 | All non-null closing-rank entries |
| OC median closing rank | 54,991 | Non-null OC category entries (`n = 1,814`) |
| ST median closing rank | 139,177 | Non-null ST category entries (`n = 1,814`) |
| OC → ST median rank gap | **84,186 ranks** | ST median (`139,177`) − OC median (`54,991`) |
| Most widely offered branch | CSE — offered at 154 of 163 colleges | Unique colleges offering branch / total unique colleges (94.5%) |
| Most college-dense district | MDL — 43 colleges | Unique colleges in district / total unique colleges (26.4%) |
| Private institution proportion | 138 of 163 colleges (84.7%) | Unique PVT colleges / total unique colleges |
| OC category record share | 1,814 of 19,954 entries (9.1%) | Non-null OC entries / total non-null entries |
| Rank distribution shape | Right-skewed | 15k-bucket histogram across all 19,954 entries |

---

## 💡 Key Insights (Server-Computed)

All insights are dynamically computed at runtime from the dataset via Pandas — using exact denominators and no hardcoding:

1. **CSE (Computer Science & Engineering)** is offered by 154 of 163 unique colleges — achieving a 94.5% institutional penetration rate across the state.
2. **84.7% of colleges are private (PVT)** — 138 out of 163 unique institutions are privately managed, while government and university institutions represent 15.3%.
3. **Open Category (OC) represents 9.1% of total entries** — accounting for 1,814 out of 19,954 non-null closing-rank entries.
4. **OC vs ST median cutoff gap is 84,186 ranks** — OC median closing rank is 54,991 compared to 139,177 for ST, reflecting the reservation policy differential across categories.
5. **MDL district has the highest college density** — hosting 43 of the 163 unique colleges (26.4%) across all 23 districts.
6. **Closing ranks span 1,228 to 151,779** — a 150,551-rank range with a system-wide median of 96,235 across all 19,954 allotment records.

---

## ⚙️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite 8, TypeScript, TailwindCSS v4 |
| **Charts** | Recharts (BarChart, PieChart, Treemap) |
| **HTTP Client** | Axios |
| **Backend** | FastAPI, Python 3.12 |
| **Data Processing** | Pandas, NumPy |
| **Validation** | Pydantic |
| **Frontend Deploy** | Vercel |
| **Backend Deploy** | Render |
| **Version Control** | Git + GitHub |

---

## 🏗️ System Architecture

```
GitHub (main branch)
    │
    ├── frontend/  ──────────────────────────→  Vercel
    │   Vite build                              Static hosting
    │   React + Recharts                        SPA rewrites
    │   VITE_API_URL env var                    CDN delivery
    │
    └── backend/  ───────────────────────────→  Render
        FastAPI + Uvicorn                       Python web service
        Pandas data processing                  $PORT binding
        In-memory dataset cache                 ALLOWED_ORIGINS CORS
```

**Request flow:**
```
Browser → Vercel CDN → React app
React app → VITE_API_URL → Render backend → Pandas → JSON response
```

---

## 📁 Project Structure

```
EAPCET-prediction-/
│
├── frontend/                    # Vite + React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx     # Landing: KPI cards, last prediction, module links
│   │   │   ├── AnalyticsPage.tsx # Full analytics dashboard (10+ charts)
│   │   │   ├── PredictorPage.tsx # Rank eligibility predictor
│   │   │   └── BrowsePage.tsx   # Paginated browse with filters
│   │   ├── components/
│   │   │   ├── Navbar.tsx       # Navigation with command palette trigger
│   │   │   └── CommandPalette.tsx # Keyboard-accessible quick navigation (Ctrl+K)
│   │   ├── hooks/
│   │   │   └── useCountUp.ts   # Animated number count-up on viewport entry
│   │   └── lib/
│   │       ├── api.ts          # Axios client + all API call functions
│   │       └── types.ts        # TypeScript interfaces mirroring backend schemas
│   ├── vercel.json             # Vercel SPA rewrite config
│   └── vite.config.ts          # Dev proxy: /api → localhost:8000
│
├── backend/                     # FastAPI backend
│   ├── app.py                  # Entry point: lifespan, CORS, router registration
│   ├── routes/
│   │   ├── analytics.py        # 17 analytics endpoints
│   │   ├── browse.py           # Browse, search, paginate, college detail
│   │   └── predictor.py        # Rank prediction endpoint
│   ├── services/
│   │   ├── data_loader.py      # Singleton: CSV load, clean, melt, cache
│   │   ├── analytics_service.py # 17 Pandas aggregation functions
│   │   ├── filter_service.py   # Reusable filters, sort, paginate, college summary
│   │   └── predictor_service.py # Rank filtering + summary computation
│   ├── models/
│   │   └── schemas.py          # Pydantic response models
│   ├── data/
│   │   └── last_ranks.csv      # TG EAPCET 2025 Final Phase dataset (951 rows)
│   └── requirements.txt        # Python dependencies
│
├── render.yaml                 # Render deployment blueprint
├── .gitignore                  # Excludes venv, node_modules, .env, dist, __pycache__
└── README.md
```

---

## 🔌 API Architecture

All endpoints are served under `/api/` prefix.

### Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary` | 6 dataset KPIs |
| GET | `/api/analytics/full` | All analytics in one response |
| GET | `/api/analytics/rank-stats` | Mean, median, min, max, std, Q1/Q3 |
| GET | `/api/analytics/rank-by-category` | Per-category avg/min/max/count |
| GET | `/api/analytics/rank-distribution` | Histogram in 15k-wide buckets |
| GET | `/api/analytics/branch-competitiveness` | Avg closing rank per branch |
| GET | `/api/analytics/insights` | 6 server-computed analytical insights |
| GET | `/api/analytics/category-distribution` | Record count per category |
| GET | `/api/analytics/district-distribution` | College count per district |
| GET | `/api/analytics/branch-popularity` | College count + avg rank per branch |
| GET | `/api/analytics/competitive?type=most` | Top 10 most/least competitive colleges |
| GET | `/api/analytics/top-colleges?n=10` | Top N by branch count |
| GET | `/api/analytics/top-branches?n=10` | Top N by college count |

### Prediction & Browse Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/predict` | Eligible colleges for rank/category/gender |
| GET | `/api/browse` | Paginated filtered browse |
| GET | `/api/colleges/{code}` | Full college detail with cutoff matrix |
| GET | `/api/colleges` | All college options (for dropdowns) |
| GET | `/api/branches` | All branch options |
| GET | `/api/districts` | All district codes |
| GET | `/api/categories` | All category codes |

Full interactive docs at [`/docs`](https://tgeapcet-backend.onrender.com/docs)

---

## 🔄 How the Analytics Pipeline Works

```
CSV load (dtype=str)
    ↓
Column validation (required columns check)
    ↓
String normalisation (strip, uppercase, whitespace collapse)
    ↓
Numeric coercion (pd.to_numeric with errors='coerce')
    ↓
Duplicate removal (INST CODE + BRANCH CODE)
    ↓
Wide → Long melt (pd.melt on 22 rank columns)
    ↓
NaN row removal (no cutoff entry = dropped)
    ↓
Integer casting of CLOSING_RANK
    ↓
In-memory caching (wide_df + long_df as singleton)
    ↓
Pandas aggregations per API request
    ↓
JSON serialisation → React dashboard
```

---

## 🔄 How the Prediction Pipeline Works

```
User input: rank, category, gender
    ↓
Filter long_df: CATEGORY == selected category
    ↓
Filter: GENDER == selected gender
    ↓
Filter: CLOSING_RANK >= user's rank (eligible cutoff entries)
    ↓
Sort ascending by CLOSING_RANK
    ↓
Compute summary: total options, unique colleges, rank range, branch distribution
    ↓
Top 3 recommendations: sort by |closing_rank - user_rank| ascending
    ↓
SAFE/MODERATE/REACH scoring: closing_rank / user_rank ratio thresholds
    ↓
Return JSON → React renders results
```

---

## 🚀 Installation & Running Locally

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

API available at `http://localhost:8000` — interactive docs at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:3000` — proxies `/api/*` to the local backend automatically (configured in `vite.config.ts`).

---

## 🔐 Environment Variables

### Vercel (Frontend)

| Variable | Example | Purpose |
|----------|---------|---------|
| `VITE_API_URL` | `https://tgeapcet-backend.onrender.com` | Backend base URL |

### Render (Backend)

| Variable | Example | Purpose |
|----------|---------|---------|
| `ALLOWED_ORIGINS` | `https://your-vercel-app.vercel.app` | Explicit CORS origin allowlist |

> The backend also accepts any `*.vercel.app` subdomain via `allow_origin_regex`, so preview deployments work automatically.

---

## 🌐 Deployment

| Service | Platform | Source |
|---------|----------|--------|
| Frontend | [Vercel](https://vercel.com) | `frontend/` directory, `main` branch |
| Backend | [Render](https://render.com) | `backend/` directory, `main` branch |

### Vercel Setup
- **Framework Preset:** Vite
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL` → Render backend URL

### Render Setup
- **Runtime:** Python 3
- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app:app --host 0.0.0.0 --port $PORT`
- **Environment Variable:** `ALLOWED_ORIGINS` → Vercel frontend URL

---

## 🖥️ Live Demo

| | URL |
|-|-----|
| **Frontend** | [frontend-seven-gules-85.vercel.app](https://frontend-seven-gules-85.vercel.app) |
| **API Base** | [tgeapcet-backend.onrender.com](https://tgeapcet-backend.onrender.com) |
| **API Docs** | [tgeapcet-backend.onrender.com/docs](https://tgeapcet-backend.onrender.com/docs) |

> **Free-tier note:** The Render backend may take 30–60 seconds to cold-start after 15 minutes of inactivity. This is a hosting limitation, not an application bug.

---

## 🎓 Data Analyst Skills Demonstrated

| Skill | How it's demonstrated |
|-------|----------------------|
| **Data Cleaning** | Whitespace normalisation, numeric coercion, duplicate removal, NaN handling in `data_loader.py` |
| **Exploratory Data Analysis** | Rank distribution histogram, category comparison, branch competitiveness, district heatmap |
| **Data Transformation** | Wide-to-long melt of 22 rank columns into analysable long format |
| **Statistical Analysis** | Mean, median, Q1/Q3, std deviation, min/max across multiple dimensions |
| **Data Segmentation** | Filtering by category, gender, branch, district, college type, rank range |
| **Comparative Analysis** | Most vs least competitive colleges, category-level rank comparisons, branch vs branch |
| **Data Visualisation** | 10+ chart types (bar, horizontal bar, pie, treemap, histogram) with labelled axes |
| **KPI Development** | 6 summary KPI cards derived from raw data aggregations |
| **Insight Generation** | 6 server-computed data-driven insights with contextual explanations and exact denominators |
| **API Development** | 20+ REST endpoints backed by Pandas aggregation logic |
| **Dashboard Development** | Single-page analytics dashboard with responsive layout and interactive tooltips |
| **Data Pipeline Design** | End-to-end: raw CSV → clean DataFrame → API → interactive frontend |
| **Production Deployment** | Vercel + Render deployment with environment-based configuration |

---

## 📄 Resume Highlights

- **Built a full-stack analytics platform** processing 19,954 non-null allotment entries from the TG EAPCET 2025 government admissions dataset using Python (Pandas, FastAPI) and React (Recharts)
- **Implemented an automated data cleaning and transformation pipeline** — wide-to-long melt of 22 rank columns, string normalisation, and in-memory singleton caching — serving 20+ REST API endpoints
- **Designed an interactive analytics dashboard** featuring a 15k-bucket rank distribution histogram, category-wise average cutoff comparison bar chart, and branch competitiveness rankings
- **Engineered server-side analytical insights** using Pandas aggregations with strict denominator basis (unique colleges vs non-null allotment entries), surfacing key institutional and policy trends
- **Deployed a production application** on Vercel (frontend) and Render (backend) with environment-driven CORS configuration and automated API documentation

---

## 🔮 Future Improvements

- **Multi-year trend analysis** — if historical data (2023, 2024 phases) is added, year-over-year rank movement charts become possible
- **Opening rank data** — the current dataset contains only closing ranks; opening rank data would enable rank range visualisations
- **College comparison tool** — side-by-side cutoff comparison for user-selected colleges
- **Downloadable reports** — export filtered results as CSV or PDF
- **Mobile-optimised layout** — current layout is desktop-first

---

## 👤 Author

**Name:** Imran Khasim  
**GitHub:** [https://github.com/imran17-wq](https://github.com/imran17-wq)  
**LinkedIn:** [https://www.linkedin.com/in/imrankhasim](https://www.linkedin.com/in/imrankhasim)

