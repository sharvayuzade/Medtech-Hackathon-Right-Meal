# Medtech-Hackathon-Right-Meal

**RightMeal** — Integrated Hospital Nutrition Management for private hospitals.

Clinical coordination loop: **Doctor → Dietitian → Kitchen → Server QR → Patient feedback**.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173/ and pick a demo role:

| Role | Demo email |
|------|------------|
| Doctor | `doctor@rightmeal.demo` |
| Dietitian | `dietitian@rightmeal.demo` |
| Kitchen | `kitchen@rightmeal.demo` |
| Server | `server@rightmeal.demo` |
| Patient | `patient@rightmeal.demo` |

## Demo path (Meera Iyer · CKD)

1. **Doctor** — create renal Rx (oral allowed; NPO is a separate field)
2. **Dietitian** — approve individualized lunch plan
3. **Kitchen** — preparing → prepared → handed to server
4. **Server** — open `p-meera`, verify tray, YES (or NO discrepancy)
5. **Patient** — prefs + post-meal feedback → Dietitian inbox

Safeguard demo patient: **Joseph D’Souza** (`p-npo`) — NPO / allergy blocks.

## Features (MVP)

- Versioned clinical prescriptions and meal plans
- Kitchen tickets tied to exact Rx + meal-plan versions
- Server QR verify with YES/NO, NPO/allergy/stale/duplicate blocks
- Simulated in-app notifications
- Phase 2 Critical Care stub (enteral / PN / caretaker design)

## Scripts

```bash
npm run build
npm run test:e2e
```

Frontend-only demo store — no backend required.
