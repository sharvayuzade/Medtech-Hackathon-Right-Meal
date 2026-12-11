import AppShell from '../components/AppShell'
import { PHASE2_ROLES } from '../auth/roles'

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
          <p className="eyebrow">Design stub — not clinical MVP</p>
          <h1>Assisted nutrition module</h1>
          <p className="lede">
            Planned for enteral, parenteral, comatose patients, combined intake, clinician-led
            feeding progression, nurse administration logs, and home caretaker mode.
          </p>
        </div>
      </section>

      <div className="panel">
        <h3>Three feeding methods (architecture)</h3>
        <ul className="history-list">
          <li>
            <strong>Enteral</strong> — NG/NJ/PEG, formula, volume, rate, flushes, administered,
            tolerance
          </li>
          <li>
            <strong>Parenteral</strong> — PN/TPN formulation, infusion, labs (record only; no
            auto-prescribe)
          </li>
          <li>
            <strong>Oral</strong> — items, consistency, actual consumption
          </li>
        </ul>
        <h3>Combined intake</h3>
        <p className="muted">
          Dietitian reviews total nutrition across routes. Progression is clinician-controlled — not
          a hard-coded PN → enteral → oral ladder.
        </p>
        <h3>Phase 2 roles</h3>
        <p>
          {Object.values(PHASE2_ROLES)
            .map((r) => r.label)
            .join(' · ')}{' '}
          — patient-authorized caretaker access; cannot edit prescriptions.
        </p>
        <div className="alert-lock" style={{ marginTop: '1rem' }}>
          This screen is a pitch stub. Do not use for live feed rate changes.
        </div>
      </div>
    </AppShell>
  )
}
