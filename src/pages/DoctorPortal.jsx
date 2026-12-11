import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import CaseFileQr from '../components/CaseFileQr'
import NotificationBell from '../components/NotificationBell'
import PlateVisionResult from '../components/PlateVisionResult'
import WeightTrendChart from '../components/WeightTrendChart'
import {
  DIET_CATEGORIES,
  FEEDING_ROUTES,
  ORAL_INTAKE,
  ROUTE_AUTH,
  TEXTURES,
} from '../data/foodDatabase'
import { plateIntakeLabel } from '../data/plateIntake'
import {
  formatAllergyList,
  formatWardLabel,
  prefsBannerLinesLocalized,
} from '../data/patientPrefs'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'
import { useNavFocus } from '../NavFocusContext'

export default function DoctorPortal() {
  const { t } = useI18n()
  const {
    patients,
    prescriptions,
    deliveryAttempts,
    trayIntakes,
    kitchenTickets,
    doctorNotes,
    patientPrefs,
    feedback,
    createPrescription,
    getActivePrescription,
    setDoctorNotes,
    recordPatientWeight,
  } = useHospital()

  const [selectedId, setSelectedId] = useState(() => patients[0]?.id || '')
  const patient = patients.find((p) => p.id === selectedId) || patients[0]

  const formFromRx = (rx, fallbackPatient) => ({
    dietCategory: rx?.dietCategory || 'normal',
    oralIntakeStatus: rx?.oralIntakeStatus || 'allowed',
    feedingRoute: rx?.feedingRoute || 'oral',
    routeAuthorization: rx?.routeAuthorization || 'permitted',
    texture: rx?.texture || 'regular',
    clinicalNotes: rx?.clinicalNotes || fallbackPatient?.notes || '',
    clinicalFlags: rx?.clinicalFlags || '',
    fluidLimitMlDay: rx?.fluidLimitMlDay || (fallbackPatient?.diagnosis?.includes('CKD') ? '1500' : ''),
    carbCapGMeal: rx?.carbCapGMeal || '',
    npoScope: rx?.npoScope || '',
  })

  const [form, setForm] = useState(() => formFromRx(null, patients[0]))
  const [msg, setMsg] = useState('')
  const { focus, clearFocus } = useNavFocus()

  const active = patient ? getActivePrescription(patient.id) : null
  const history = prescriptions.filter((p) => p.patientId === patient?.id)
  const deliveries = deliveryAttempts.filter((d) => d.patientId === patient?.id)
  const intakes = (trayIntakes || []).filter((r) => r.patientId === patient?.id)
  const patientFeedback = (feedback || []).filter((f) => f.patientId === patient?.id)
  const notes = doctorNotes[patient?.id] || { rxHistoryNote: '', deliveryNote: '' }

  const happinessEmoji = (n) => {
    if (n >= 5) return '🤩'
    if (n >= 4) return '😊'
    if (n >= 3) return '🙂'
    if (n >= 2) return '😐'
    if (n >= 1) return '😔'
    return '—'
  }
  const prefs = patientPrefs[patient?.id] || {}
  const prefLines = prefsBannerLinesLocalized(prefs, t)
  const openTickets = kitchenTickets.filter(
    (ticket) => !ticket.superseded && ticket.prepStatus !== 'delivered',
  )
  const yesToday = deliveryAttempts.filter((d) => d.result === 'yes').length
  const noToday = deliveryAttempts.filter((d) => d.result === 'no').length

  const selectPatient = (id) => {
    const next = patients.find((p) => p.id === id) || patients[0]
    const rx = next ? getActivePrescription(next.id) : null
    setSelectedId(id)
    setForm(formFromRx(rx, next))
    setMsg('')
  }

  useEffect(() => {
    if (!focus?.patientId) return
    selectPatient(focus.patientId)
    setMsg('Opened from notification — patient chart loaded.')
    clearFocus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.id])

  const loadRxIntoForm = (rx) => {
    setForm(formFromRx(rx, patient))
    setMsg(`Loaded Rx v${rx.version} into form — edit fields, then save as a new version.`)
  }

  const submit = (e) => {
    e.preventDefault()
    if (!patient) return
    const rx = createPrescription({
      patientId: patient.id,
      ...form,
      author: 'Doctor Demo',
    })
    setMsg(`Prescription v${rx.version} created — dietitian notified (simulated).`)
  }

  return (
    <AppShell subtitle={t('doctor_sub')} actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">{t('doctor_eyebrow')}</p>
          <h1>{t('doctor_title')}</h1>
          <p className="lede">{t('doctor_lede')}</p>
        </div>
      </section>

      <div className="kpi-strip">
        <div className="kpi">
          <span>{t('doctor_kpi_patients')}</span>
          <strong>{patients.length}</strong>
        </div>
        <div className="kpi">
          <span>{t('doctor_kpi_rx')}</span>
          <strong>{prescriptions.filter((p) => !p.superseded).length}</strong>
        </div>
        <div className="kpi">
          <span>{t('doctor_kpi_tickets')}</span>
          <strong>{openTickets.length}</strong>
        </div>
        <div className="kpi">
          <span>{t('doctor_kpi_delivered')}</span>
          <strong>{yesToday}</strong>
        </div>
        <div className="kpi warn">
          <span>{t('doctor_kpi_discrepancies')}</span>
          <strong>{noToday}</strong>
        </div>
      </div>

      <div className="dash-grid">
        <aside className="panel">
          <h3>{t('doctor_admitted')}</h3>
          <ul className="patient-list">
            {patients.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={p.id === patient?.id ? 'active' : ''}
                  onClick={() => selectPatient(p.id)}
                >
                  <strong>{p.name}</strong>
                  <span>
                    {p.hospitalId} · {formatWardLabel(p.ward, t)} · {t('bed')} {p.bed}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="demo-hint muted tiny">{t('doctor_select_hint')}</p>
        </aside>

        <div className="panel main-panel">
          {patient ? (
            <>
              <div className="patient-banner">
                <div>
                  <h2>{patient.name}</h2>
                  <p>
                    {patient.hospitalId} · {formatWardLabel(patient.ward, t)} · {t('bed')}{' '}
                    {patient.bed} · {patient.diagnosis}
                  </p>
                  <p className="muted">
                    {t('allergies')}: {formatAllergyList(patient.allergies || [], t)} ·{' '}
                    {patient.weightKg} kg
                  </p>
                </div>
                {active ? (
                  <span className="status-pill ok">
                    {t('doctor_active_rx', { version: active.version })}: {active.dietCategory} /
                    oral={active.oralIntakeStatus}
                  </span>
                ) : (
                  <span className="status-pill">{t('doctor_no_rx')}</span>
                )}
              </div>

              {prefLines.length ? (
                <div className="pref-banner pref-banner-active">
                  <strong>{t('doctor_prefs')}</strong>
                  <div className="pref-chip-row">
                    {prefLines.map((line) => (
                      <span key={line} className="pref-signal-chip">
                        {line}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="muted tiny">{t('doctor_no_prefs')}</p>
              )}

              <WeightTrendChart
                patient={patient}
                showRecord
                onRecordWeight={(kg) => {
                  const result = recordPatientWeight(patient.id, kg)
                  if (result?.error) setMsg(result.error)
                  else setMsg(`Weight updated to ${kg} kg — dietitian notified.`)
                }}
              />

              <CaseFileQr
                patientId={patient.id}
                accessToken={patient.accessToken}
                wristbandId={patient.wristbandId}
                patientName={patient.name}
                hospitalId={patient.hospitalId}
                ward={patient.ward}
                bed={patient.bed}
              />

              <form className="rx-form" onSubmit={submit}>
                <div className="field-row">
                  <label>
                    {t('doctor_diet_category')}
                    <select
                      value={form.dietCategory}
                      onChange={(e) => setForm({ ...form, dietCategory: e.target.value })}
                    >
                      {DIET_CATEGORIES.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t('doctor_oral')}
                    <select
                      value={form.oralIntakeStatus}
                      onChange={(e) => setForm({ ...form, oralIntakeStatus: e.target.value })}
                    >
                      {ORAL_INTAKE.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="field-row">
                  <label>
                    Feeding route
                    <select
                      value={form.feedingRoute}
                      onChange={(e) => setForm({ ...form, feedingRoute: e.target.value })}
                    >
                      {FEEDING_ROUTES.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Route authorization
                    <select
                      value={form.routeAuthorization}
                      onChange={(e) => setForm({ ...form, routeAuthorization: e.target.value })}
                    >
                      {ROUTE_AUTH.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="field-row">
                  <label>
                    Texture
                    <select
                      value={form.texture}
                      onChange={(e) => setForm({ ...form, texture: e.target.value })}
                    >
                      {TEXTURES.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    NPO scope (if NPO)
                    <input
                      value={form.npoScope}
                      onChange={(e) => setForm({ ...form, npoScope: e.target.value })}
                      placeholder="All oral solids/liquids"
                    />
                  </label>
                </div>
                <label>
                  Clinical notes
                  <textarea
                    rows={2}
                    value={form.clinicalNotes}
                    onChange={(e) => setForm({ ...form, clinicalNotes: e.target.value })}
                  />
                </label>
                <label>
                  Clinical flags (Phase 2 · drug–food / labs)
                  <textarea
                    rows={2}
                    value={form.clinicalFlags}
                    onChange={(e) => setForm({ ...form, clinicalFlags: e.target.value })}
                    placeholder="e.g. Warfarin — limit vitamin K greens; K+ 5.2 — low-K tray"
                  />
                </label>
                <p className="muted tiny phase2-inline">
                  Phase 2: auto-pull labs + meds. For now this free-text flag rides with the Rx to
                  dietitian.
                </p>
                <div className="field-row">
                  <label>
                    Fluid limit (mL / day)
                    <input
                      type="number"
                      value={form.fluidLimitMlDay}
                      onChange={(e) => setForm({ ...form, fluidLimitMlDay: e.target.value })}
                      placeholder="e.g. 1500 for CKD"
                    />
                  </label>
                  <label>
                    Carb cap (g / meal)
                    <input
                      type="number"
                      value={form.carbCapGMeal}
                      onChange={(e) => setForm({ ...form, carbCapGMeal: e.target.value })}
                      placeholder="e.g. 45 for DM"
                    />
                  </label>
                </div>
                <button type="submit" className="btn btn-primary">
                  {t('doctor_save_rx')}
                </button>
                {msg ? <p className="comorbidity">{msg}</p> : null}
              </form>

              <div className="editable-block">
                <h3>{t('doctor_rx_history')}</h3>
                <p className="muted tiny">
                  Tap a version to load it into the form above, edit, then create a new version.
                  History is never overwritten.
                </p>
                <ul className="history-list editable-history">
                  {history.length === 0 ? (
                    <li className="muted">No prescriptions yet — use the form above.</li>
                  ) : (
                    history.map((p) => (
                      <li key={p.id}>
                        <button type="button" className="history-edit-btn" onClick={() => loadRxIntoForm(p)}>
                          <strong>
                            v{p.version}
                            {p.superseded ? '' : ' · ACTIVE'}
                          </strong>
                          <span>
                            {p.dietCategory} · oral={p.oralIntakeStatus} · {p.feedingRoute} ·{' '}
                            {p.texture}
                            {p.superseded ? ' · superseded' : ''}
                          </span>
                          <em>Edit in form</em>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
                <label>
                  Editable Rx notes
                  <textarea
                    rows={3}
                    value={notes.rxHistoryNote || ''}
                    placeholder="Add clinical history notes for this patient…"
                    onChange={(e) =>
                      setDoctorNotes(patient.id, { rxHistoryNote: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="editable-block">
                <h3>{t('doctor_delivery')}</h3>
                <ul className="history-list">
                  {deliveries.length === 0 ? (
                    <li className="muted">None yet — appear after Server YES/NO.</li>
                  ) : (
                    deliveries.map((d) => (
                      <li key={d.id}>
                        {d.result === 'yes' ? 'YES' : 'NO'} · {d.timeLabel}
                        {d.discrepancyReason ? ` · ${d.discrepancyReason}` : ''} · ticket{' '}
                        {d.ticketId}
                      </li>
                    ))
                  )}
                </ul>
                <h3 style={{ marginTop: '1rem' }}>{t('doctor_plate_intake')}</h3>
                <ul className="history-list">
                  {intakes.length === 0 ? (
                    <li className="muted">
                      None yet — Server logs All / ~¾ / ~½ / little / none when collecting the tray.
                    </li>
                  ) : (
                    intakes.map((r) => (
                      <li key={r.id}>
                        {r.timeLabel}: {r.mealSlot} · ate {plateIntakeLabel(r.plateIntake)} ·{' '}
                        {r.serverId}
                        {r.visionAnalysis ? (
                          <PlateVisionResult analysis={r.visionAnalysis} compact />
                        ) : null}
                      </li>
                    ))
                  )}
                </ul>

                <h3 style={{ marginTop: '1rem' }}>{t('doctor_patient_feedback')}</h3>
                <ul className="history-list">
                  {patientFeedback.length === 0 ? (
                    <li className="muted">{t('doctor_patient_feedback_empty')}</li>
                  ) : (
                    patientFeedback.map((f) => (
                      <li key={f.id} className="doctor-feedback-row">
                        <span className="doctor-happy-pill" title={t('patient_happiness')}>
                          <span aria-hidden="true">{happinessEmoji(f.happiness)}</span>
                          {t('patient_happiness')}: {f.happiness != null ? `${f.happiness}/5` : '—'}
                        </span>
                        <span>
                          {f.timeLabel}: taste {f.rating}/5 · spice {f.spice} · fullness {f.intake}
                          {f.comment ? ` · “${f.comment}”` : ''}
                        </span>
                      </li>
                    ))
                  )}
                </ul>

                <label>
                  Editable delivery follow-up
                  <textarea
                    rows={3}
                    value={notes.deliveryNote || ''}
                    placeholder="Notes on delivery / intake follow-up…"
                    onChange={(e) =>
                      setDoctorNotes(patient.id, { deliveryNote: e.target.value })
                    }
                  />
                </label>
              </div>

              <p className="muted tiny">
                Open tickets for patient:{' '}
                {kitchenTickets.filter((t) => t.patientId === patient.id && !t.superseded).length}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </AppShell>
  )
}
