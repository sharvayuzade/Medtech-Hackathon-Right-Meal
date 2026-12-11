import { buildDiagnosisRules, getDiagnosisByIds } from '../data/diagnosisDiets'

export default function DischargeSheet({ patient, meal, onClose }) {
  const diagnosisIds = patient.diagnosisIds || [
    ...(patient.infections || []),
    ...(patient.comorbidities || []),
    ...(patient.cancers || []),
  ]
  const rules = buildDiagnosisRules(diagnosisIds)
  const labels = getDiagnosisByIds(diagnosisIds).map((d) => d.label)

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-sheet discharge-sheet">
        <div className="panel-head">
          <h2>Post-discharge diet guidance</h2>
          <p>Secondary take-home plan (2°) — printable view for patient & family.</p>
        </div>

        <div className="meta-row">
          <span>Patient</span>
          <strong>{patient.name || 'Patient'}</strong>
        </div>
        <div className="meta-row">
          <span>Clinical focus</span>
          <strong>{labels.join(', ') || 'General recovery'}</strong>
        </div>
        <div className="meta-row">
          <span>In-hospital reference meal</span>
          <strong>{meal?.name || '—'}</strong>
        </div>

        <h3 className="subhead">Daily nutrient targets</h3>
        <div className="nutrient-row">
          {Object.entries(rules.nutrientTargets || {}).map(([k, v]) => (
            <span key={k} className="nutrient-pill">
              {k}: {v}
              {k === 'calories' ? ' kcal' : ' g'}
            </span>
          ))}
        </div>

        {rules.vitamins?.length ? (
          <>
            <h3 className="subhead">Vitamins to emphasize</h3>
            <p className="meal-desc">{rules.vitamins.join(' · ')}</p>
          </>
        ) : null}

        {rules.minerals?.length ? (
          <>
            <h3 className="subhead">Minerals / electrolytes</h3>
            <p className="meal-desc">{rules.minerals.join(' · ')}</p>
          </>
        ) : null}

        <h3 className="subhead">Home guidance</h3>
        <ul className="pass-list">
          {rules.notes.map((n) => (
            <li key={n}>✓ {n}</li>
          ))}
          <li>✓ Prefer home-cooked soft textures for 3–5 days if appetite is low</li>
          <li>✓ Continue allergy avoidance: {(patient.allergens || []).join(', ') || 'none listed'}</li>
          <li>✓ Follow up with outpatient dietitian if weight drops or intake stays poor</li>
        </ul>

        <div className="footer-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            Print sheet
          </button>
        </div>
      </div>
    </div>
  )
}
