# Nutrix — Fuel to heal

**Integrated hospital nutrition management** for private / mid-size hospitals in India.

Wrong tray, stale order, NPO slip-through, and paper KOTs that never match the latest doctor order are everyday ward failures. **Nutrix** closes that gap with a versioned clinical loop:

**Doctor → Dietitian → Kitchen → Server (QR verify) → Patient feedback → back to Dietitian**

Hackathon demo: frontend-only React app with an in-memory hospital store. No backend required.

---

## Business idea

### Problem
Hospital food errors are clinical risks, not just kitchen complaints:

- Doctor updates diet (e.g. NPO / renal / soft) but kitchen still runs yesterday’s ticket
- Server delivers to the wrong bed because the trolley card is handwritten
- Allergies and texture (IDDSI) never reach the plate
- Dietitians lose hours chasing paper preference slips and post-meal complaints
- No closed loop: intake and patient feedback never inform the next meal plan

### Solution
Nutrix is a **role-separated nutrition OS** for the ward:

| Stakeholder | Value |
|-------------|--------|
| **Hospital / admin** | Fewer wrong-tray incidents, audit trail of Rx → plan → ticket → delivery |
| **Doctors** | Prescribe diet *category / route / oral status* — not menu items |
| **Dietitians** | Turn Rx into gram-level plans using Indian food data + disease rules |
| **Kitchen** | Exact tickets (items + grams + texture); prep status without full chart |
| **Servers** | Bedside QR case-file → verify tray → YES / NO with hard clinical blocks |
| **Patients** | Preferences + post-meal feedback that land in the dietitian inbox |

### Go-to-market (intended)
- Sell / pilot to **private hospitals and nursing homes** that lack full HIS diet modules
- Standalone first (advantage for small hospitals); later **HL7 / FHIR** ADT + diet orders
- Measure pilot KPIs: wrong-tray error rate, dietitian time vs paper KOTs, NPO/allergy near-misses blocked

---

## What the product does

### End-to-end clinical coordination loop

1. **Doctor** creates a **versioned clinical prescription**  
   Diet category, oral intake (`allowed` / `npo`), feeding route (oral / NG / NJ / PEG), texture, fluid/carb caps, clinical flags — *not* individual food items.

2. **Dietitian** builds an **individualized meal plan** bound to that exact Rx version  
   Food catalogue + portion engine (disease packs, ICMR caps, vegetarian/prefs). Approving a plan creates kitchen tickets.

3. **Kitchen** works **tickets** only  
   Status: preparing → prepared → handed to server. Can flag shortages / substitutions. No full medical chart.

4. **Server** scans **bedside case-file QR**  
   Resolves access token → loads deliverable ticket → **YES** (confirm) or **NO** (discrepancy). Hard blocks for NPO, allergy conflict, stale Rx version, duplicate delivery, unfinished prep.

5. **Patient** sets prefs and submits **post-meal feedback**  
   Dietitian sees feedback / dish-choice requests; can revise the next plan.

6. **Discharge** (supported in store)  
   Dietitian can issue a discharge diet plan for home guidance.

### Safety safeguards (demo-enforced)
- Version lock: tickets must match **active Rx + meal-plan versions**
- **NPO** blocks oral delivery confirmation
- **Allergy** check against food allergen tags
- **Superseded / stale** tickets cannot be delivered
- **Duplicate delivery** blocked
- Safeguard demo patient: **Joseph D’Souza** (`p-npo`) for NPO / allergy blocks

### Phase 2 stub
**Critical Care / Assisted Nutrition** design surface: enteral (NG / NJ / PEG) formulas, blenderised feeds, PN/TPN as record-only — wired as a product stub, not full MVP.

---

## How it is built (architecture)

```
┌─────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│  React UI   │────▶│  hospitalStore        │────▶│  Food / clinical │
│  role portals│◀────│  (in-memory + notify) │     │  data + engines  │
└─────────────┘     └──────────────────────┘     └─────────────────┘
        │
        ▼
  AuthContext (demo role login)
  QR utils (case-file token → patient)
  i18n (EN / HI / MR strings)
```

- **Single SPA** — Vite + React 19; route-by-role after login (no React Router required for MVP)
- **`hospitalStore`** (`src/data/hospital.js`) — singleton in-memory store with subscribe pattern (`useHospital` hook). Owns patients, prescriptions, meal plans, kitchen tickets, delivery attempts, notifications, prefs, discharge plans
- **Clinical engines**
  - `src/engine/recommendDiet.js` + `clinicalRules.js` — disease packs, stages, ICMR caps, portion templates
  - `matchMeals.js` — meal matching helpers
- **Food science layer** — IFCT / INDB–style catalogue, cooked yields, NIN household measures, plate intake grading, enteral formula catalogue
- **QR** — `qrcode` library; case-file tokens map patient id → random-looking hex access token (server must be logged in to resolve)
- **E2E** — headless acceptance script against the store (`npm run test:e2e`)

### Key folders

| Path | Purpose |
|------|---------|
| `src/pages/` | Role portals (Doctor, Dietitian, Kitchen, Server, Patient) + Critical Care stub |
| `src/components/` | AppShell, NotificationBell, CaseFileQr, DietSheetView, PatientBlindCard |
| `src/data/` | Hospital store, food DB, clinical rules, enteral, discharge, roadmap |
| `src/engine/` | Diet recommendation / meal matching |
| `src/auth/` | Demo roles + AuthContext |
| `src/i18n/` | English / Hindi / Marathi strings |
| `scripts/` | E2E acceptance checks |

---

## Tech stack

| Layer | Choice |
|-------|--------|
| UI | **React 19** |
| Build | **Vite 8** (+ `@vitejs/plugin-react`) |
| Language | JavaScript (ES modules) |
| QR codes | **`qrcode`** |
| Lint | **oxlint** |
| State | Custom in-memory store + React context (no Redux / backend) |
| Auth | Demo one-click roles (not production SSO) |
| Testing | Node ESM acceptance script (`vite-node` / dynamic import) |

**Not in MVP:** database, API server, real SSO, FHIR, passwords/MFA.

---

## Roles & demo logins

Open the app and pick a role (or use the email):

| Role | Demo email | Job in the product |
|------|------------|--------------------|
| Doctor | `doctor@rightmeal.demo` | Clinical Rx (category, NPO, route, texture) |
| Dietitian | `dietitian@rightmeal.demo` | Individualized meal plans, approvals, feedback inbox |
| Kitchen | `kitchen@rightmeal.demo` | Prep tickets, shortages |
| Server | `server@rightmeal.demo` | QR verify, YES/NO, intake |
| Patient | `patient@rightmeal.demo` | Prefs + post-meal feedback |

### Gemini plate leftover scan (Server)

On tray collect, Server can upload a leftover plate photo. With `VITE_GEMINI_API_KEY` set (Google AI Studio · `gemini-2.5-flash`), Nutrix estimates items, grams, and macros eaten/left, then notifies Doctor + Dietitian.

```bash
cp .env.example .env.local
# add VITE_GEMINI_API_KEY=... then restart npm run dev
```

Never commit real API keys. For Vercel, add the same env var in the project settings.

---

## Quick demo path (Meera Iyer · CKD)

Seed patient: **Meera Iyer** (`p-meera`) — CKD Stage 3, nuts allergy.

1. **Doctor** — create renal Rx (oral allowed; keep NPO as a separate field when needed)
2. **Dietitian** — draft + approve individualized lunch plan (bound to that Rx version)
3. **Kitchen** — preparing → prepared → handed to server
4. **Server** — open / scan `p-meera` case-file, verify tray, YES (or NO with discrepancy)
5. **Patient** — prefs + feedback → appears in Dietitian inbox

Safeguard path: **Joseph D’Souza** (`p-npo`) — try delivery while NPO / allergy conflict to see hard blocks.

---

## Nutrition & clinical data (demo)

- Disease packs: oral cancer, colorectal cancer, CKD, diabetes, hypertension (+ stages / textures)
- Caps aligned with **ICMR–NIN** guidance (salt, oil, sugar, veg/fruit targets)
- Food catalogue cites **IFCT 2017**, **INDB**, USDA gaps, manufacturer ONS labels (estimates for hackathon — dietitian must approve; not for unverified clinical dosing)
- Texture rules: soft / puree / liquid / clear liquid for kitchen-safe trays
- Enteral catalogue stub for Phase 2 tube feeds

---

## Product roadmap (honest)

| Phase | Themes |
|-------|--------|
| **MVP+** | Stronger QR tokens, wristband two-ID check, intake grading + malnutrition alerts |
| **Phase 2** | Real SSO/RBAC + audit logs, labs & drug–food flags, approved-option patient choice, HL7/FHIR HIS, offline tickets, deeper i18n & regional foods, meal costing, full critical-care module |
| **Pilot** | Ward evidence: wrong-tray rate and dietitian time saved vs paper KOTs |

---

## Run locally

```bash
npm install
npm run dev
```

App: [http://localhost:5173/](http://localhost:5173/)

```bash
npm run build      # production build
npm run preview    # preview build
npm run lint       # oxlint
npm run test:e2e   # store acceptance checks
```

---

## Disclaimer

Hackathon / prototype demo: one-click role logins and a patient switcher. **Not production auth** — no passwords, MFA, hospital SSO, or immutable audit trail yet. Clinical nutrient values are illustrative estimates for product demonstration; real deployments need verified databases, clinical governance, and HIS integration.
