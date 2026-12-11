import AppShell from '../components/AppShell'
import { PHASE2_ROLES } from '../auth/roles'
import {
  ENTERAL_CATEGORIES,
  ENTERAL_FORMULAS,
  ENTERAL_SOURCES,
  ROUTE_GUIDANCE,
} from '../data/enteralNutrition'
import { DEMO_DISCLAIMER, ROADMAP_ITEMS } from '../data/roadmap'

export default function CriticalCareStub({ onBack }) {
  return (
    <AppShell
      subtitle="Phase 2 · Critical Care & Assisted Nutrition"
      actions={
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          Back to role home
        </button>
      }
    >
      <section className="page-head">
        <div>
          <p className="eyebrow">Design stub — NG / NJ / PEG live here</p>
          <h1>Assisted nutrition module</h1>
          <p className="lede">
            MVP dietitian trays stay on oral textures (soft / puree / liquid). Tube feeds move into
            Phase 2 with route-specific rules (fibre, schedule, blenderised, PEG stoma care).
          </p>
        </div>
      </section>

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <h3>Three feeding methods</h3>
        <ul className="history-list">
          <li>
            <strong>Enteral (this phase)</strong> — NG / NJ / PEG formulas, modules, schedule/rate,
            fibre rules by route
          </li>
          <li>
            <strong>Parenteral</strong> — PN/TPN record only (no auto-prescribe)
          </li>
          <li>
            <strong>Oral</strong> — soft / puree / liquid trays remain in Dietitian MVP
          </li>
        </ul>
      </div>

      {['ng', 'nj', 'peg'].map((route) => {
        const g = ROUTE_GUIDANCE[route]
        return (
          <div key={route} className="panel route-guide-panel" style={{ marginBottom: '1rem' }}>
            <h3 className="route-guide-title">{g.title}</h3>
            <p className="muted" style={{ marginTop: 0 }}>
              {g.summary}
            </p>
            <div className="discharge-chip-row route-guide-chips">
              {g.chips.map((c) => (
                <span key={c.id} className={`route-chip route-chip-${c.tone}`}>
                  {c.label}
                </span>
              ))}
            </div>
            <p className={`route-fibre-note fibre-${g.fibrePolicy}`}>
              <strong>Fibre:</strong> {g.fibreHint}
            </p>
          </div>
        )
      })}

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <h3>Commercial formula catalogue (preview)</h3>
        <p className="muted tiny">Illustrative — verify manufacturer labels in production.</p>
        {ENTERAL_CATEGORIES.map((cat) => {
          const list = ENTERAL_FORMULAS.filter((f) => f.category === cat.id)
          if (!list.length) return null
          return (
            <div key={cat.id} style={{ marginBottom: '0.75rem' }}>
              <strong className="liquid-group-label">{cat.label}</strong>
              <ul className="history-list">
                {list.map((f) => (
                  <li key={f.id}>
                    {f.name} · {f.kcalPerMl} kcal/mL · {f.fibre ? 'fibre' : 'fibre-free'}
                    {f.njSafe ? '' : ' · not for NJ'}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        <aside className="nutrient-refs">
          <ul>
            {ENTERAL_SOURCES.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="panel">
        <h3>Phase 2 roles</h3>
        <p>
          {Object.values(PHASE2_ROLES)
            .map((r) => r.label)
            .join(' · ')}{' '}
          — patient-authorized caretaker access; cannot edit prescriptions.
        </p>
        <div className="alert-lock" style={{ marginTop: '1rem' }}>
          Pitch stub — do not use for live feed-rate changes. Full approve/kitchen wiring stays
          demo-ready in code for a later Phase 2 build-out.
        </div>
      </div>

      <div className="panel" style={{ marginTop: '1rem' }}>
        <h3>Adoption roadmap</h3>
        <p className="muted tiny">{DEMO_DISCLAIMER}</p>
        <ul className="history-list">
          {ROADMAP_ITEMS.map((item) => (
            <li key={item.id}>
              <strong>
                [{item.phase}] {item.title}
              </strong>{' '}
              — {item.detail}
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  )
}
