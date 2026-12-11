import { useEffect, useMemo, useRef, useState } from 'react'
import AppShell from '../components/AppShell'
import PatientBlindCard from '../components/PatientBlindCard'
import DischargeSheet from './DischargeSheet'
import { ALLERGENS, MEAL_SLOTS, TEXTURES } from '../data/conditions'
import {
  INFECTIONS,
  COMORBIDITIES,
  CANCERS,
  RELIGION_PREFS,
  buildDiagnosisRules,
} from '../data/diagnosisDiets'
import { matchMeals, logBlockedNearMisses } from '../engine/matchMeals'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'

const STEPS = ['welcome', 'patient', 'diagnosis', 'matching', 'results', 'confirm']
const STEP_LABELS = {
  welcome: 'Welcome',
  patient: 'Patient',
  diagnosis: 'Diagnosis',
  matching: 'Validate',
  results: 'Meals',
  confirm: 'Tray',
}

const initialPatient = {
  name: '',
  ward: 'Ward 3A',
  bed: '12',
  infections: [],
  comorbidities: ['dm'],
  cancers: [],
  allergens: [],
  texture: 'regular',
  slot: 'lunch',
  preferences: '',
  religion: 'none',
}

function toggleId(list, id, { allowEmpty = true } = {}) {
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
  if (!allowEmpty && !next.length) return list
  return next
}

export default function ClinicalFlow() {
  const { t } = useI18n()
  const { policy, addKot, addPatient } = useHospital()
  const [step, setStep] = useState('welcome')
  const [patient, setPatient] = useState(initialPatient)
  const [pick, setPick] = useState(null)
  const [showDischarge, setShowDischarge] = useState(false)

  const diagnosisIds = useMemo(
    () => [...patient.infections, ...patient.comorbidities, ...patient.cancers],
    [patient],
  )

  const diagnosisRules = useMemo(() => buildDiagnosisRules(diagnosisIds), [diagnosisIds])

  const matchPatient = useMemo(
    () => ({
      ...patient,
      diagnosisIds,
    }),
    [patient, diagnosisIds],
  )

  const result = useMemo(() => matchMeals(matchPatient, policy), [matchPatient, policy])

  return (
    <AppShell
      subtitle={t('clinical_sub')}
      actions={
        <nav className="step-pills" aria-label="Progress">
          {STEPS.filter((s) => s !== 'matching').map((s) => {
            const idx = STEPS.indexOf(step)
            const sIdx = STEPS.indexOf(s)
            const active = step === s || (step === 'matching' && s === 'results')
            const done = sIdx < idx && step !== 'matching'
            return (
              <span key={s} className={`step-pill ${active ? 'active' : ''} ${done ? 'done' : ''}`}>
                {STEP_LABELS[s]}
              </span>
            )
          })}
        </nav>
      }
    >
      {step === 'welcome' && (
        <Welcome
          policy={policy}
          onStart={() => setStep('patient')}
          t={t}
        />
      )}

      {step === 'patient' && (
        <PatientStep
          patient={patient}
          setPatient={setPatient}
          policy={policy}
          onBack={() => setStep('welcome')}
          onNext={() => setStep('diagnosis')}
        />
      )}

      {step === 'diagnosis' && (
        <DiagnosisStep
          patient={patient}
          setPatient={setPatient}
          rules={diagnosisRules}
          onBack={() => setStep('patient')}
          onNext={() => setStep('matching')}
        />
      )}

      {step === 'matching' && (
        <MatchingView
          onDone={() => {
            logBlockedNearMisses(matchPatient, result.blocked)
            setStep('results')
          }}
        />
      )}

      {step === 'results' && (
        <ResultsView
          patient={matchPatient}
          setPatient={setPatient}
          result={result}
          policy={policy}
          rules={diagnosisRules}
          onBack={() => setStep('diagnosis')}
          onRematch={() => setStep('matching')}
          onConfirm={(item) => {
            setPick(item)
            setStep('confirm')
          }}
        />
      )}

      {step === 'confirm' && pick && (
        <ConfirmView
          patient={matchPatient}
          pick={pick}
          rules={diagnosisRules}
          onBack={() => setStep('results')}
          onDischarge={() => setShowDischarge(true)}
          onRestart={() => {
            setPatient(initialPatient)
            setPick(null)
            setStep('welcome')
          }}
          onPushLogistics={() => {
            const otp = String(Math.floor(1000 + Math.random() * 9000))
            addPatient({
              name: patient.name || 'Guest patient',
              ward: patient.ward,
              bed: patient.bed,
              infections: patient.infections,
              comorbidities: patient.comorbidities,
              cancers: patient.cancers,
              allergens: patient.allergens,
              religion: patient.religion,
              dietPathway: diagnosisRules.pathways.join(' · ') || 'General',
            })
            addKot({
              patientId: 'live',
              patientName: patient.name || 'Guest patient',
              ward: patient.ward,
              bed: patient.bed,
              mealName: pick.meal.name,
              slot: patient.slot,
              status: 'queued',
              allergens: pick.meal.allergens,
              dietTags: pick.meal.diets.slice(0, 3),
              otp,
              cascadeAlert: false,
              mistake: null,
              vegetarian: pick.meal.vegetarian,
            })
          }}
        />
      )}

      {showDischarge && pick ? (
        <DischargeSheet
          patient={matchPatient}
          meal={pick.meal}
          onClose={() => setShowDischarge(false)}
        />
      ) : null}
    </AppShell>
  )
}

function Welcome({ onStart, policy, t }) {
  return (
    <section className="hero clinical-hero">
      <div className="hero-copy">
        <h1>
          {t('clinical_welcome_title_1')} <em>{t('clinical_welcome_title_2')}</em>
          {t('clinical_welcome_title_3')}
        </h1>
        <p>
          {policy.hospitalModel} · veg{' '}
          {policy.vegetarianKitchen ? 'ON' : 'OFF'}
        </p>
        <div className="cta-row">
          <button type="button" className="btn btn-primary" onClick={onStart}>
            {t('clinical_start')}
          </button>
        </div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="plate-stage" />
        <div className="float-card float-a">
          <strong>Pathway</strong>
          <span>DM · Dengue</span>
        </div>
        <div className="float-card float-b">
          <strong>Nutrients</strong>
          <span>P · Cals · Na</span>
        </div>
        <div className="float-card float-c">
          <strong>Policy</strong>
          <span>{policy.vegetarianKitchen ? 'Veg only' : 'Mixed kitchen'}</span>
        </div>
      </div>
    </section>
  )
}

function PatientStep({ patient, setPatient, policy, onBack, onNext }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Patient identity</h2>
        <p>Staff decide the meal. Patient later sees a blind tray card only.</p>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="name">Patient name</label>
          <input
            id="name"
            placeholder="e.g. Ananya Sharma"
            value={patient.name}
            onChange={(e) => setPatient({ ...patient, name: e.target.value })}
          />
        </div>
        <div className="grid-2" style={{ gap: '0.75rem' }}>
          <div className="field">
            <label htmlFor="ward">Ward</label>
            <input
              id="ward"
              value={patient.ward}
              onChange={(e) => setPatient({ ...patient, ward: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="bed">Bed</label>
            <input
              id="bed"
              value={patient.bed}
              onChange={(e) => setPatient({ ...patient, bed: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="field">
        <label>Family / religion needs</label>
        <div className="chip-grid">
          {RELIGION_PREFS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`chip ${patient.religion === r.id ? 'selected' : ''}`}
              onClick={() => setPatient({ ...patient, religion: r.id })}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Allergies</label>
        <div className="chip-grid">
          {ALLERGENS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`chip warn ${patient.allergens.includes(a.id) ? 'selected' : ''}`}
              onClick={() =>
                setPatient({
                  ...patient,
                  allergens: toggleId(patient.allergens, a.id),
                })
              }
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="texture">Texture order</label>
          <select
            id="texture"
            value={patient.texture}
            onChange={(e) => setPatient({ ...patient, texture: e.target.value })}
          >
            {TEXTURES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Meal slot</label>
          <div className="slot-row">
            {MEAL_SLOTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`slot-btn ${patient.slot === s.id ? 'selected' : ''}`}
                onClick={() => setPatient({ ...patient, slot: s.id })}
              >
                <span className="icon">{s.icon}</span>
                <span className="label">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {policy.hospitalModel === 'private' ? (
        <div className="field">
          <label htmlFor="prefs">Preference note (private hospitals)</label>
          <textarea
            id="prefs"
            placeholder="e.g. something light, warm Indian food…"
            value={patient.preferences}
            onChange={(e) => setPatient({ ...patient, preferences: e.target.value })}
          />
        </div>
      ) : (
        <p className="hint-inline">Government model: preference refine is limited — standardized ranking.</p>
      )}

      <div className="footer-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          Continue to diagnosis
        </button>
      </div>
    </section>
  )
}

function DiagnosisStep({ patient, setPatient, rules, onBack, onNext }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Diagnosis → Diet</h2>
        <p>Select infections and co-morbidities. Diet pathway and nutrient targets update live.</p>
      </div>

      <div className="field">
        <label>Infections</label>
        <div className="chip-grid">
          {INFECTIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`chip ${patient.infections.includes(d.id) ? 'selected' : ''} ${d.highlight ? 'chip-hot' : ''}`}
              onClick={() =>
                setPatient({
                  ...patient,
                  infections: toggleId(patient.infections, d.id),
                })
              }
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Co-morbidity · General</label>
        <div className="chip-grid">
          {COMORBIDITIES.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`chip ${patient.comorbidities.includes(d.id) ? 'selected' : ''} ${d.highlight ? 'chip-hot' : ''}`}
              onClick={() =>
                setPatient({
                  ...patient,
                  comorbidities: toggleId(patient.comorbidities, d.id),
                })
              }
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Co-morbidity · Cancer (CA)</label>
        <div className="chip-grid">
          {CANCERS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`chip ${patient.cancers.includes(d.id) ? 'selected' : ''}`}
              onClick={() =>
                setPatient({
                  ...patient,
                  cancers: toggleId(patient.cancers, d.id),
                })
              }
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="diagnosis-summary side-card">
        <h3>Auto diet pathway</h3>
        <p className="meal-desc">{rules.pathways.join(' · ') || 'General'}</p>
        <h3 className="subhead">Nutrient targets</h3>
        <div className="nutrient-row">
          {Object.entries(rules.nutrientTargets || {}).map(([k, v]) => (
            <span key={k} className="nutrient-pill">
              {k} {v}
              {k === 'calories' ? ' kcal' : 'g'}
            </span>
          ))}
        </div>
        {Object.keys(rules.nutrientCaps || {}).length ? (
          <>
            <h3 className="subhead">Hard caps</h3>
            <div className="nutrient-row">
              {Object.entries(rules.nutrientCaps).map(([k, v]) => (
                <span key={k} className="nutrient-pill allergen">
                  max {k} {v}
                </span>
              ))}
            </div>
          </>
        ) : null}
        {(rules.vitamins?.length || rules.minerals?.length) ? (
          <>
            <h3 className="subhead">Vitamins / minerals</h3>
            <p className="meal-desc">
              {[...(rules.vitamins || []), ...(rules.minerals || [])].join(' · ')}
            </p>
          </>
        ) : null}
        <ul className="pass-list" style={{ marginTop: '0.75rem' }}>
          {rules.notes.slice(0, 4).map((n) => (
            <li key={n}>✓ {n}</li>
          ))}
        </ul>
      </div>

      <div className="footer-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          Run clinical match
        </button>
      </div>
    </section>
  )
}

function MatchingView({ onDone }) {
  const checks = [
    'Mapping diagnosis → diet pathway',
    'Applying nutrient caps & targets',
    'Enforcing hospital + religion policy',
    'Ranking compliant candidates',
  ]
  const [active, setActive] = useState(0)

  useEffect(() => {
    let cancelled = false
    const timers = checks.map((_, i) =>
      setTimeout(() => {
        if (!cancelled) setActive(i + 1)
      }, 500 * (i + 1)),
    )
    const finish = setTimeout(() => {
      if (!cancelled) onDone()
    }, 500 * checks.length + 350)
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
      clearTimeout(finish)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section className="matching">
      <div>
        <div className="radar">
          <div className="radar-core" />
        </div>
        <h2>Validating meal candidates</h2>
        <p>Hard clinical gates first — unsafe options never surface.</p>
        <ul className="check-list">
          {checks.map((c, i) => (
            <li key={c} className={i < active ? 'on' : ''}>
              {c}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ResultsView({ patient, setPatient, result, policy, rules, onBack, onConfirm, onRematch }) {
  const [selectedId, setSelectedId] = useState(result.topPick?.meal.id || null)

  useEffect(() => {
    setSelectedId(result.topPick?.meal.id || null)
  }, [result])

  const selected = result.approved.find((a) => a.meal.id === selectedId) || result.topPick

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Safe meals for this profile</h2>
        <p>
          {result.approved.length} approved · {result.blocked.length} blocked · pathway{' '}
          {rules.pathways.join(', ') || 'General'}
        </p>
      </div>

      <div className="results-layout">
        <aside className="side-card">
          <h3>Clinical snapshot</h3>
          <div className="meta-row">
            <span>Name</span>
            <strong>{patient.name || 'Guest patient'}</strong>
          </div>
          <div className="meta-row">
            <span>Location</span>
            <strong>
              {patient.ward}
              {patient.bed ? ` · ${patient.bed}` : ''}
            </strong>
          </div>
          <div className="meta-row">
            <span>Model</span>
            <strong>{policy.hospitalModel}</strong>
          </div>
          <div className="meta-row">
            <span>Religion</span>
            <strong>{RELIGION_PREFS.find((r) => r.id === patient.religion)?.label}</strong>
          </div>

          {policy.hospitalModel === 'private' ? (
            <div className="refine-box">
              <label htmlFor="refine">Refine in plain language</label>
              <textarea
                id="refine"
                value={patient.preferences}
                onChange={(e) => setPatient({ ...patient, preferences: e.target.value })}
              />
              <ul className="hint-list">
                {result.refineHints?.map((h) => (
                  <li key={h}>→ {h}</li>
                ))}
              </ul>
              <button type="button" className="btn btn-amber" style={{ width: '100%', marginTop: '0.75rem' }} onClick={onRematch}>
                Re-rank meals
              </button>
            </div>
          ) : (
            <p className="hint-inline" style={{ marginTop: '1rem' }}>
              Government model: standardized ranking active.
            </p>
          )}
        </aside>

        <div>
          {result.topPick && (
            <div className="top-pick">
              <div className="meal-swatch" style={{ '--hue': result.topPick.meal.imageHue }} />
              <div>
                <div className="badge">Recommended</div>
                <h3>{result.topPick.meal.name}</h3>
                <p className="meal-desc">{result.topPick.rankReason}</p>
              </div>
              <div className="score-ring" style={{ '--score': result.topPick.score }}>
                <span>{result.topPick.score}</span>
              </div>
            </div>
          )}

          <div className="meal-grid">
            {result.approved.map((item, i) => (
              <article
                key={item.meal.id}
                className={`meal-card ${selectedId === item.meal.id ? 'selected' : ''}`}
                style={{ animationDelay: `${i * 0.05}s` }}
                onClick={() => setSelectedId(item.meal.id)}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedId(item.meal.id)}
                role="button"
                tabIndex={0}
              >
                <div className="meal-swatch" style={{ '--hue': item.meal.imageHue, aspectRatio: '16/9' }} />
                <div>
                  <h3>{item.meal.name}</h3>
                  <p className="meal-desc">{item.meal.description}</p>
                </div>
                <div className="nutrient-row">
                  <span className="nutrient-pill">{item.meal.nutrients.calories} kcal</span>
                  <span className="nutrient-pill">P {item.meal.nutrients.protein}g</span>
                  <span className="nutrient-pill">F {item.meal.nutrients.fat}g</span>
                  <span className="nutrient-pill">C {item.meal.nutrients.carbs}g</span>
                </div>
                <ul className="pass-list">
                  {item.passes.slice(0, 3).map((p) => (
                    <li key={p}>✓ {p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {result.blocked.length > 0 && (
            <div className="blocked-section">
              <h3>Blocked by validation</h3>
              <div className="blocked-grid">
                {result.blocked.map((item) => (
                  <div key={item.meal.id} className="blocked-item">
                    <strong>{item.meal.name}</strong>
                    <span>{item.failures[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="footer-actions">
            <button type="button" className="btn btn-ghost" onClick={onBack}>
              Edit diagnosis
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!selected}
              onClick={() => onConfirm(selected)}
            >
              Confirm tray
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function ConfirmView({ patient, pick, rules, onBack, onRestart, onDischarge, onPushLogistics }) {
  const { meal, passes, score } = pick
  const pushedRef = useRef(false)

  useEffect(() => {
    if (pushedRef.current) return
    pushedRef.current = true
    onPushLogistics()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section className="confirm-wrap panel">
      <div className="panel-head" style={{ textAlign: 'center' }}>
        <h2>Tray confirmed</h2>
        <p>Clinically locked for kitchen. Patient sees only the blind card below.</p>
      </div>

      <PatientBlindCard
        patientName={patient.name}
        ward={patient.ward}
        bed={patient.bed}
        mealName={meal.name}
        slot={patient.slot}
        hue={meal.imageHue}
      />

      <div className="tray">
        <div className="badge">Staff view · Compliance locked</div>
        <h3 style={{ fontFamily: 'var(--font-display)', margin: '0.5rem 0' }}>{meal.name}</h3>
        <div className="compliance-banner">
          <span className="dot" />
          Fit score {score} · {rules.pathways.join(' · ') || 'General'}
        </div>
        <div className="nutrient-row">
          <span className="nutrient-pill">{meal.nutrients.calories} kcal</span>
          <span className="nutrient-pill">P {meal.nutrients.protein}g</span>
          <span className="nutrient-pill">C {meal.nutrients.carbs}g</span>
          <span className="nutrient-pill">F {meal.nutrients.fat}g</span>
          <span className="nutrient-pill">Na {meal.nutrients.sodium}mg</span>
        </div>
        <ul className="pass-list" style={{ marginTop: '0.85rem' }}>
          {passes.map((p) => (
            <li key={p}>✓ {p}</li>
          ))}
        </ul>
        <p className="hint-inline">Queued to Logistics · Dispatched? → Reached? tracking enabled.</p>
      </div>

      <div className="cta-row" style={{ justifyContent: 'center' }}>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Change meal
        </button>
        <button type="button" className="btn btn-amber" onClick={onDischarge}>
          Post-discharge sheet (2°)
        </button>
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          New patient
        </button>
      </div>
    </section>
  )
}
