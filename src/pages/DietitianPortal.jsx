import { useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import { FOOD_DB, MEAL_SLOTS, NUTRIENT_SOURCES, calcNutrients, getFood } from '../data/foodDatabase'
import { useHospital } from '../hooks/useHospital'

const BASE_TRAY = [
  { foodId: 'khichdi', grams: 180 },
  { foodId: 'dal', grams: 100 },
  { foodId: 'veg', grams: 120 },
  { foodId: 'curd', grams: 80 },
  { foodId: 'fruit', grams: 50 },
]

function defaultTrayForPatient(patient) {
  const allergies = patient?.allergies || []
  return BASE_TRAY.filter((it) => {
    const food = getFood(it.foodId)
    return !food?.allergens?.some((a) => allergies.includes(a))
  })
}

export default function DietitianPortal() {
  const {
    patients,
    prescriptions,
    mealPlans,
    feedback,
    patientPrefs,
    notifications,
    shortageRequests,
    saveMealPlanDraft,
    approveMealPlan,
    resolveShortage,
    getActivePrescription,
    todayStr,
  } = useHospital()

  const inbox = prescriptions.filter((p) => !p.superseded)
  const [patientId, setPatientId] = useState('p-meera')
  const patient = patients.find((p) => p.id === patientId)
  const rx = patient ? getActivePrescription(patient.id) : null
  const prefs = patientPrefs[patientId] || {}

  const [mealSlot, setMealSlot] = useState('lunch')
  const [items, setItems] = useState(() =>
    defaultTrayForPatient(patients.find((p) => p.id === 'p-meera')),
  )
  const [spiceLevel, setSpiceLevel] = useState('mild')
  const [prepNotes, setPrepNotes] = useState('Low salt; soft texture; no nuts')
  const [kcalTarget, setKcalTarget] = useState(1600)
  const [proteinTarget, setProteinTarget] = useState(45)
  const [status, setStatus] = useState('')
  const [draftId, setDraftId] = useState(null)

  const nutrients = useMemo(() => calcNutrients(items), [items])

  const selectPatient = (id) => {
    const next = patients.find((p) => p.id === id)
    setPatientId(id)
    setDraftId(null)
    setStatus('')
    setItems(defaultTrayForPatient(next))
    setSpiceLevel('mild')
    setPrepNotes(
      next?.allergies?.length
        ? `Avoid: ${next.allergies.join(', ')}`
        : 'Low salt; soft texture',
    )
  }

  const addItem = (foodId) => {
    if (items.some((i) => i.foodId === foodId)) return
    const food = getFood(foodId)
    const hit = food?.allergens?.find((a) => (patient?.allergies || []).includes(a))
    if (hit) {
      setStatus(`Blocked: ${food.name} contains allergen ${hit}`)
      return
    }
    setItems([...items, { foodId, grams: 100 }])
  }

  const saveDraft = () => {
    if (!rx || !patient) return
    const plan = saveMealPlanDraft({
      id: draftId,
      patientId: patient.id,
      prescriptionVersionId: rx.id,
      mealSlot,
      mealDate: todayStr(),
      items,
      spiceLevel,
      prepNotes,
      kcalTarget,
      proteinTarget,
      texture: rx.texture,
      author: 'Dietitian Demo',
    })
    setDraftId(plan.id)
    setStatus(`Draft saved (${plan.id})`)
  }

  const approve = () => {
    if (!rx || !patient) return
    const current = draftId ? mealPlans.find((m) => m.id === draftId) : null
    // Always create a fresh draft if none, or if previous plan was already approved
    const reuseId = current && current.status !== 'approved' && !current.superseded ? draftId : null
    const plan = saveMealPlanDraft({
      id: reuseId || undefined,
      patientId: patient.id,
      prescriptionVersionId: rx.id,
      mealSlot,
      mealDate: todayStr(),
      items,
      spiceLevel,
      prepNotes,
      kcalTarget,
      proteinTarget,
      texture: rx.texture,
      author: 'Dietitian Demo',
    })
    setDraftId(plan.id)
    const result = approveMealPlan(plan.id)
    if (result?.error) {
      setStatus(`Error: ${result.error}`)
      return
    }
    setStatus(`Approved → kitchen ticket ${result.ticket.id}`)
  }

  const patientFeedback = feedback.filter((f) => f.patientId === patientId)
  const myNotifs = notifications.filter((n) => n.recipientRole === 'dietitian').slice(0, 5)

  return (
    <AppShell subtitle="Dietitian · Individualized diet" actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">Translate clinical Rx into meals</p>
          <h1>Diet formulation</h1>
          <p className="lede">
            Estimates show kcal / protein / carbs / fat only. Approve sends a versioned ticket to
            kitchen.
          </p>
        </div>
      </section>

      <div className="dash-grid">
        <aside className="panel">
          <h3>Active prescriptions</h3>
          <ul className="patient-list">
            {inbox.map((p) => {
              const pt = patients.find((x) => x.id === p.patientId)
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className={p.patientId === patientId ? 'active' : ''}
                    onClick={() => selectPatient(p.patientId)}
                  >
                    <strong>{pt?.name || p.patientId}</strong>
                    <span>
                      {p.dietCategory} · oral={p.oralIntakeStatus} · v{p.version}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          {inbox.length === 0 ? (
            <p className="muted">Waiting for doctor Rx…</p>
          ) : null}

          <h3 style={{ marginTop: '1rem' }}>Kitchen shortages</h3>
          <ul className="history-list">
            {(shortageRequests || []).filter((r) => r.status === 'open').length === 0 ? (
              <li className="muted">No open shortages</li>
            ) : (
              (shortageRequests || [])
                .filter((r) => r.status === 'open')
                .map((r) => (
                  <li key={r.id}>
                    <strong>
                      {r.patientName} · {r.foodName || 'item'}
                    </strong>
                    <br />
                    <span className="muted tiny">{r.note}</span>
                    <br />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: '0.35rem' }}
                      onClick={() => {
                        resolveShortage(
                          r.id,
                          `OK to substitute ${r.foodName || 'item'} — revise tray if needed`,
                        )
                        setPatientId(r.patientId)
                        setStatus(
                          `Shortage resolved for ${r.patientName}. Update & re-approve meal if needed.`,
                        )
                      }}
                    >
                      Resolve → revise meal
                    </button>
                  </li>
                ))
            )}
          </ul>

          <h3 style={{ marginTop: '1rem' }}>Recent alerts</h3>
          <ul className="history-list">
            {myNotifs.map((n) => (
              <li key={n.id}>
                {n.timeLabel}: {n.message}
              </li>
            ))}
          </ul>
        </aside>

        <div className="panel main-panel">
          {!rx || !patient ? (
            <p className="muted">Select a patient with an active prescription.</p>
          ) : (
            <>
              <div className="patient-banner">
                <div>
                  <h2>{patient.name}</h2>
                  <p>
                    Rx v{rx.version}: {rx.dietCategory} · oral={rx.oralIntakeStatus} ·{' '}
                    {rx.feedingRoute} · texture={rx.texture}
                  </p>
                  <p className="muted">{rx.clinicalNotes}</p>
                </div>
              </div>

              {prefs.vegetarian != null || prefs.dislikes ? (
                <div className="pref-banner">
                  <strong>Patient prefs</strong>
                  <p>
                    Veg: {prefs.vegetarian ? 'yes' : 'no'} · Dislikes:{' '}
                    {(prefs.dislikes || []).join(', ') || '—'} · Notes: {prefs.notes || '—'}
                  </p>
                  <p className="tiny muted">Prefs never auto-change the plan — you decide.</p>
                </div>
              ) : (
                <p className="muted tiny">No patient prefs yet.</p>
              )}

              {rx.oralIntakeStatus === 'npo' ? (
                <div className="alert-lock">
                  Patient is NPO — do not approve oral meal items. Use Critical Care (Phase 2) for
                  enteral/PN.
                </div>
              ) : (
                <>
                  <div className="field-row">
                    <label>
                      Meal slot
                      <select value={mealSlot} onChange={(e) => setMealSlot(e.target.value)}>
                        {MEAL_SLOTS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Spice
                      <select value={spiceLevel} onChange={(e) => setSpiceLevel(e.target.value)}>
                        <option value="none">None</option>
                        <option value="mild">Mild</option>
                        <option value="medium">Medium</option>
                      </select>
                    </label>
                  </div>
                  <div className="field-row">
                    <label>
                      kcal target
                      <input
                        type="number"
                        value={kcalTarget}
                        onChange={(e) => setKcalTarget(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      Protein target (g)
                      <input
                        type="number"
                        value={proteinTarget}
                        onChange={(e) => setProteinTarget(Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <label>
                    Prep notes
                    <input value={prepNotes} onChange={(e) => setPrepNotes(e.target.value)} />
                  </label>

                  <div className="food-picker">
                    <span className="eyebrow">Add foods</span>
                    <div className="chip-toggle-row">
                      {FOOD_DB.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className="chip-toggle"
                          onClick={() => addItem(f.id)}
                        >
                          {f.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <table className="portion-table editable">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>g</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((it) => (
                        <tr key={it.foodId}>
                          <td>{getFood(it.foodId)?.name}</td>
                          <td>
                            <input
                              type="number"
                              value={it.grams}
                              onChange={(e) =>
                                setItems(
                                  items.map((x) =>
                                    x.foodId === it.foodId
                                      ? { ...x, grams: Number(e.target.value) }
                                      : x,
                                  ),
                                )
                              }
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setItems(items.filter((x) => x.foodId !== it.foodId))}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="target-row">
                    <div>
                      <span>kcal (est.)</span>
                      <strong>{nutrients.kcal}</strong>
                    </div>
                    <div>
                      <span>Protein g</span>
                      <strong>{nutrients.protein}</strong>
                    </div>
                    <div>
                      <span>Carbs / Fat</span>
                      <strong>
                        {nutrients.carbs} / {nutrients.fat}
                      </strong>
                    </div>
                  </div>
                  <aside className="nutrient-refs">
                    <p>
                      <strong>Estimates only</strong> — static per-100g values in-app (not a live
                      database pull). Dietitian must approve.
                    </p>
                    <p className="muted tiny">Reference sources:</p>
                    <ul>
                      {NUTRIENT_SOURCES.map((s) => (
                        <li key={s.id}>
                          <a href={s.url} target="_blank" rel="noreferrer">
                            {s.label}
                          </a>
                          <span className="muted tiny"> — {s.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>

                  <div className="cta-row">
                    <button type="button" className="btn btn-ghost" onClick={saveDraft}>
                      Save draft
                    </button>
                    <button type="button" className="btn btn-primary" onClick={approve}>
                      Approve → Kitchen
                    </button>
                  </div>
                  {status ? <p className="comorbidity">{status}</p> : null}
                </>
              )}

              <h3>Patient feedback inbox</h3>
              <ul className="history-list">
                {patientFeedback.length === 0 ? (
                  <li className="muted">No feedback yet</li>
                ) : (
                  patientFeedback.map((f) => (
                    <li key={f.id}>
                      {f.timeLabel}: rating {f.rating}/5 · spice {f.spice} · intake {f.intake} ·{' '}
                      {f.comment || ''}
                    </li>
                  ))
                )}
              </ul>

              <h3>Approved plans</h3>
              <ul className="history-list">
                {mealPlans
                  .filter((m) => m.patientId === patientId && m.status === 'approved')
                  .slice(0, 5)
                  .map((m) => (
                    <li key={m.id}>
                      {m.mealDate} {m.mealSlot} · {m.items?.length} items
                      {m.superseded ? ' · superseded' : ''}
                    </li>
                  ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}
