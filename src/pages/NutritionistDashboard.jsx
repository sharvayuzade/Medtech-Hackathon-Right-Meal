import { useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import DietSheetView from '../components/DietSheetView'
import { DISEASES, STAGES } from '../data/clinicalRules'
import { MEAL_SLOTS, WARDS } from '../data/hospital'
import { recommendDiet } from '../engine/recommendDiet'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'

export default function NutritionistDashboard() {
  const { t } = useI18n()
  const { patients, orders, patientCheckIn, addPatient, lockDietOrder } = useHospital()

  const [selectedId, setSelectedId] = useState(patients[0]?.id || '')
  const [slot, setSlot] = useState('lunch')
  const [draftItems, setDraftItems] = useState(null)
  const [lockedSheet, setLockedSheet] = useState(null)
  const [showAdmit, setShowAdmit] = useState(false)
  const [admit, setAdmit] = useState({
    name: '',
    hospitalId: '',
    ward: WARDS[0],
    bed: '',
    diseases: ['dm'],
    primaryDisease: 'dm',
    stageId: 'controlled',
    vegetarian: false,
    weightKg: 60,
  })

  const patient = patients.find((p) => p.id === selectedId) || patients[0]

  const prefs = useMemo(() => {
    const p = {}
    if (patientCheckIn) {
      if (patientCheckIn.religion === 'vegetarian' || patientCheckIn.avoidTags?.includes?.('nonveg')) {
        p.vegetarian = true
      }
      if (patientCheckIn.allergens?.includes?.('dairy')) p.noDairy = true
      if (patientCheckIn.texture === 'soft' || patientCheckIn.texture === 'pureed') p.softOnly = true
    }
    if (patient?.vegetarian) p.vegetarian = true
    if (patient?.allergens?.includes('dairy')) p.noDairy = true
    return p
  }, [patient, patientCheckIn])

  const [stageId, setStageId] = useState(patient?.stageId || 'soft')
  const [diseases, setDiseases] = useState(patient?.diseases || ['oral_ca', 'dm'])
  const [primaryDisease, setPrimaryDisease] = useState(patient?.primaryDisease || 'oral_ca')

  // Sync when patient changes
  const onSelectPatient = (id) => {
    const p = patients.find((x) => x.id === id)
    setSelectedId(id)
    if (p) {
      setDiseases(p.diseases || [])
      setPrimaryDisease(p.primaryDisease || p.diseases?.[0] || 'dm')
      setStageId(p.stageId || 'controlled')
      setDraftItems(null)
      setLockedSheet(null)
    }
  }

  const rec = useMemo(
    () =>
      recommendDiet({
        diseases,
        primaryDisease,
        stageId,
        vegetarian: patient?.vegetarian || prefs.vegetarian,
        weightKg: patient?.weightKg,
        prefs,
      }),
    [diseases, primaryDisease, stageId, patient, prefs],
  )

  const items = draftItems || rec.items

  const toggleDisease = (id) => {
    setDiseases((prev) => {
      const next = prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
      if (!next.length) return [id]
      if (!next.includes(primaryDisease)) setPrimaryDisease(next[0])
      return next
    })
  }

  const updateGrams = (itemId, grams) => {
    const base = draftItems || rec.items
    setDraftItems(
      base.map((it) => (it.id === itemId ? { ...it, grams: Number(grams) || 0 } : it)),
    )
  }

  const lockOrder = () => {
    if (!patient || rec.route === 'npo') return
    const order = lockDietOrder({
      patientId: patient.id,
      hospitalId: patient.hospitalId,
      patientName: patient.name,
      ward: patient.ward,
      bed: patient.bed,
      slot,
      diseases,
      primaryDisease,
      stageId,
      texture: rec.texture,
      route: rec.route,
      mealTitle: rec.mealTitle,
      items,
      bans: rec.bans,
      targets: rec.targets,
      notes: [...(rec.notes || []), rec.comorbidity].filter(Boolean),
      kcalTarget: rec.kcalTarget,
      proteinTarget: rec.proteinTarget,
    })
    setLockedSheet(order)
  }

  const submitAdmit = (e) => {
    e.preventDefault()
    const p = addPatient({
      ...admit,
      diseases: admit.diseases,
      primaryDisease: admit.primaryDisease,
      stageId: admit.stageId,
    })
    setShowAdmit(false)
    onSelectPatient(p.id)
  }

  const stageOptions = STAGES[primaryDisease] || STAGES.dm
  const patientOrders = orders.filter((o) => o.patientId === patient?.id)
  const servedCount = orders.filter((o) => o.served).length

  return (
    <AppShell
      subtitle={t('nutritionist_sub')}
      actions={
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAdmit(true)}>
          {t('nutritionist_admit')}
        </button>
      }
    >
      <section className="page-head">
        <div>
          <p className="eyebrow">{t('nutritionist_eyebrow')}</p>
          <h1>{t('nutritionist_title')}</h1>
          <p className="lede">{t('nutritionist_lede')}</p>
        </div>
        <div className="stat-strip">
          <div className="stat-card">
            <span>{t('nutritionist_served_today')}</span>
            <strong>{servedCount}</strong>
          </div>
          <div className="stat-card">
            <span>{t('nutritionist_open_orders')}</span>
            <strong>{orders.filter((o) => !o.served).length}</strong>
          </div>
        </div>
      </section>

      <div className="dash-grid">
        <aside className="panel">
          <h3>{t('nutritionist_patients')}</h3>
          <ul className="patient-list">
            {patients.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={p.id === patient?.id ? 'active' : ''}
                  onClick={() => onSelectPatient(p.id)}
                >
                  <strong>{p.name}</strong>
                  <span>
                    {p.hospitalId} · {p.ward} · Bed {p.bed}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {patientCheckIn ? (
            <div className="pref-banner">
              <strong>{t('nutritionist_prefs')}</strong>
              <p>
                {patientCheckIn.name || 'Patient'} · {patientCheckIn.ward} / Bed{' '}
                {patientCheckIn.bed}
              </p>
            </div>
          ) : null}
        </aside>

        <div className="panel main-panel">
          {patient ? (
            <>
              <div className="patient-banner">
                <div>
                  <h2>{patient.name}</h2>
                  <p>
                    ID {patient.hospitalId} · {patient.ward} · Bed {patient.bed} · {patient.weightKg}{' '}
                    kg
                  </p>
                </div>
                <label>
                  {t('nutritionist_slot')}
                  <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                    {MEAL_SLOTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="field-block">
                <span className="eyebrow">{t('nutritionist_diseases')}</span>
                <div className="chip-toggle-row">
                  {DISEASES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`chip-toggle ${diseases.includes(d.id) ? 'on' : ''}`}
                      onClick={() => toggleDisease(d.id)}
                    >
                      {d.short}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-row">
                <label>
                  {t('nutritionist_primary')}
                  <select
                    value={primaryDisease}
                    onChange={(e) => {
                      setPrimaryDisease(e.target.value)
                      const opts = STAGES[e.target.value] || []
                      if (opts.length) setStageId(opts[0].id)
                      setDraftItems(null)
                    }}
                  >
                    {diseases.map((id) => {
                      const d = DISEASES.find((x) => x.id === id)
                      return (
                        <option key={id} value={id}>
                          {d?.label || id}
                        </option>
                      )
                    })}
                  </select>
                </label>
                <label>
                  {t('nutritionist_stage')}
                  <select
                    value={stageId}
                    onChange={(e) => {
                      setStageId(e.target.value)
                      setDraftItems(null)
                    }}
                  >
                    {stageOptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="target-row">
                <div>
                  <span>Energy</span>
                  <strong>~{rec.kcalTarget} kcal</strong>
                </div>
                <div>
                  <span>Protein</span>
                  <strong>~{rec.proteinTarget} g</strong>
                </div>
                <div>
                  <span>Salt / oil</span>
                  <strong>
                    ≤{rec.targets.saltG} g / ≤{rec.targets.oilG} g
                  </strong>
                </div>
              </div>

              {rec.comorbidity ? <p className="comorbidity">{rec.comorbidity}</p> : null}
              {rec.notes?.map((n) => (
                <p key={n} className="note-line">
                  {n}
                </p>
              ))}

              {rec.route === 'npo' ? (
                <div className="alert-lock">{t('nutritionist_npo')}</div>
              ) : (
                <>
                  <h3>
                    {rec.mealTitle} — {t('nutritionist_portions')}
                  </h3>
                  <table className="portion-table editable">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>g</th>
                        <th>Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((it) => (
                        <tr key={it.id}>
                          <td>{it.name}</td>
                          <td>
                            <input
                              type="number"
                              min={0}
                              value={it.grams}
                              onChange={(e) => updateGrams(it.id, e.target.value)}
                            />
                          </td>
                          <td className="muted">{it.note || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="cta-row" style={{ marginTop: '1rem' }}>
                    <button type="button" className="btn btn-primary" onClick={lockOrder}>
                      {t('nutritionist_lock')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setDraftItems(null)}
                    >
                      {t('nutritionist_reset')}
                    </button>
                  </div>
                </>
              )}

              {(lockedSheet || patientOrders[0]) && (
                <div className="sheet-preview">
                  <h3>{t('nutritionist_sheet')}</h3>
                  <DietSheetView order={lockedSheet || patientOrders[0]} />
                </div>
              )}
            </>
          ) : (
            <p className="muted">No patients.</p>
          )}
        </div>
      </div>

      {showAdmit ? (
        <div className="modal-backdrop" onClick={() => setShowAdmit(false)}>
          <form
            className="modal panel"
            onClick={(e) => e.stopPropagation()}
            onSubmit={submitAdmit}
          >
            <h3>{t('nutritionist_admit')}</h3>
            <label>
              Name
              <input
                required
                value={admit.name}
                onChange={(e) => setAdmit({ ...admit, name: e.target.value })}
              />
            </label>
            <label>
              Patient ID
              <input
                value={admit.hospitalId}
                placeholder="Auto if blank"
                onChange={(e) => setAdmit({ ...admit, hospitalId: e.target.value })}
              />
            </label>
            <div className="field-row">
              <label>
                Ward
                <select
                  value={admit.ward}
                  onChange={(e) => setAdmit({ ...admit, ward: e.target.value })}
                >
                  {WARDS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Bed
                <input
                  required
                  value={admit.bed}
                  onChange={(e) => setAdmit({ ...admit, bed: e.target.value })}
                />
              </label>
            </div>
            <label>
              Weight (kg)
              <input
                type="number"
                value={admit.weightKg}
                onChange={(e) => setAdmit({ ...admit, weightKg: Number(e.target.value) })}
              />
            </label>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={admit.vegetarian}
                onChange={(e) => setAdmit({ ...admit, vegetarian: e.target.checked })}
              />
              Vegetarian
            </label>
            <div className="cta-row">
              <button type="submit" className="btn btn-primary">
                Save
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAdmit(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </AppShell>
  )
}
