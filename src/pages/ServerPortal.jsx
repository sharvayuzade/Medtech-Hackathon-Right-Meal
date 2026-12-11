import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import PlateVisionResult from '../components/PlateVisionResult'
import { estimateCookedPortion } from '../data/cookedYields'
import { DISCREPANCY_REASONS, getFood } from '../data/foodDatabase'
import { PLATE_INTAKE_OPTS, plateIntakeLabel } from '../data/plateIntake'
import { formatWardLabel } from '../data/patientPrefs'
import { analyzePlatePhoto, hasGeminiKey } from '../data/plateVision'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'
import { useNavFocus } from '../NavFocusContext'
import { parseVerifyHash } from '../utils/qr'

export default function ServerPortal({ initialPatientId }) {
  const { t } = useI18n()
  const {
    patients,
    kitchenTickets,
    trayIntakes,
    getDeliverableTicket,
    getCollectableTicket,
    canConfirmDelivery,
    confirmDeliveryYes,
    confirmDeliveryNo,
    recordTrayIntake,
    resolveAccessToken,
    getActivePrescription,
  } = useHospital()

  const [patientId, setPatientId] = useState(initialPatientId || '')
  const [manual, setManual] = useState(initialPatientId || '')
  const [checked, setChecked] = useState({})
  const [msg, setMsg] = useState('')
  const [reason, setReason] = useState('missing_item')
  const [noNote, setNoNote] = useState('')
  const [plateIntake, setPlateIntake] = useState('most')
  const [idCheck, setIdCheck] = useState('')
  const [plateFile, setPlateFile] = useState(null)
  const [platePreview, setPlatePreview] = useState('')
  const [visionBusy, setVisionBusy] = useState(false)
  const [visionAnalysis, setVisionAnalysis] = useState(null)
  const [visionError, setVisionError] = useState('')
  const { focus, clearFocus } = useNavFocus()

  const patient = patients.find((p) => p.id === patientId)
  const ticket = patientId ? getDeliverableTicket(patientId) : null
  const collectTicket = patientId ? getCollectableTicket(patientId) : null
  const rx = patientId ? getActivePrescription(patientId) : null
  const gate = ticket ? canConfirmDelivery(ticket.id) : { ok: false, reason: 'No ticket' }
  const recentIntakes = (trayIntakes || [])
    .filter((r) => !patientId || r.patientId === patientId)
    .slice(0, 6)

  const idCheckOk = (() => {
    if (!patient || !idCheck.trim()) return false
    const v = idCheck.trim().toLowerCase()
    const nameOk = patient.name.toLowerCase() === v || patient.name.toLowerCase().includes(v)
    const wbOk = (patient.wristbandId || '').toLowerCase() === v
    const hospOk = (patient.hospitalId || '').toLowerCase() === v
    return nameOk || wbOk || hospOk
  })()

  useEffect(() => {
    if (initialPatientId) {
      setPatientId(initialPatientId)
      setManual(initialPatientId)
    }
  }, [initialPatientId])

  const openPatient = (id) => {
    setPatientId(id)
    setManual(id)
    setChecked({})
    setPlateIntake('most')
    setIdCheck('')
    setMsg('')
  }

  useEffect(() => {
    if (!focus?.patientId) return
    openPatient(focus.patientId)
    setMsg('Opened from notification — bed selected for delivery check.')
    clearFocus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.id])

  const allChecked =
    ticket?.items?.length > 0 && ticket.items.every((it) => checked[it.foodId])

  const onYes = () => {
    if (!idCheckOk) {
      setMsg('Blocked: confirm wristband ID or full patient name (two-identifier check).')
      return
    }
    const result = confirmDeliveryYes(ticket.id, 'Server Demo')
    if (result.error) {
      setMsg(`Blocked: ${result.error}`)
      return
    }
    setMsg('YES recorded — Doctor, Dietitian, Kitchen notified (simulated).')
    setChecked({})
    setIdCheck('')
  }

  const onNo = () => {
    if (!ticket) return
    const reasonLabel =
      DISCREPANCY_REASONS.find((r) => r.id === reason)?.label ||
      'Not all food delivered'
    const missingFoodIds = (ticket.items || [])
      .filter((it) => !checked[it.foodId])
      .map((it) => it.foodId)
    const result = confirmDeliveryNo(
      ticket.id,
      {
        reason: reasonLabel,
        missingFoodIds:
          missingFoodIds.length > 0
            ? missingFoodIds
            : (ticket.items || []).map((it) => it.foodId),
        note: noNote.trim() || 'Not all food on trolley — kitchen must fulfill',
      },
      'Server Demo',
    )
    if (result.error) {
      setMsg(`Error: ${result.error}`)
      return
    }
    setMsg(
      'NO — incomplete tray reported. Kitchen notified to fulfill / re-prep missing items.',
    )
    setChecked({})
    setNoNote('')
    setIdCheck('')
  }

  const onPickPlatePhoto = (file) => {
    setVisionError('')
    setVisionAnalysis(null)
    setPlateFile(file || null)
    if (platePreview) URL.revokeObjectURL(platePreview)
    setPlatePreview(file ? URL.createObjectURL(file) : '')
  }

  const onAnalyzePlate = async () => {
    if (!collectTicket) return
    if (!plateFile) {
      setVisionError('Upload a leftover plate photo first.')
      return
    }
    if (!hasGeminiKey()) {
      setVisionError('Missing VITE_GEMINI_API_KEY in .env.local — restart Vite after adding it.')
      return
    }
    setVisionBusy(true)
    setVisionError('')
    const servedItems = (collectTicket.items || []).map((it) => ({
      foodId: it.foodId,
      label: it.label,
      name: it.label || getFood(it.foodId)?.name || it.foodId,
      grams: it.grams,
    }))
    const result = await analyzePlatePhoto(plateFile, servedItems)
    setVisionBusy(false)
    if (result.error) {
      setVisionError(result.error)
      return
    }
    setVisionAnalysis(result.analysis)
    if (result.analysis?.plateIntake) setPlateIntake(result.analysis.plateIntake)
    setMsg('Gemini scanned the plate — review macros, then save to notify Doctor + Dietitian.')
  }

  const onCollectIntake = () => {
    if (!collectTicket) return
    const result = recordTrayIntake(
      collectTicket.id,
      plateIntake,
      'Server Demo',
      visionAnalysis,
    )
    if (result.error) {
      setMsg(`Blocked: ${result.error}`)
      return
    }
    const eaten = visionAnalysis?.totalsEaten
    setMsg(
      eaten
        ? `Tray collected — ate ${plateIntakeLabel(plateIntake)} · ~${Math.round(eaten.kcal || 0)} kcal / P ${Math.round(eaten.proteinG || 0)}g. Doctor + Dietitian notified.`
        : `Tray collected — ate ${plateIntakeLabel(plateIntake)}. Doctor + Dietitian notified.`,
    )
    setPlateIntake('most')
    setVisionAnalysis(null)
    onPickPlatePhoto(null)
  }

  return (
    <AppShell subtitle={t('server_sub')} actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">{t('server_eyebrow')}</p>
          <h1>{t('server_title')}</h1>
          <p className="lede">{t('server_lede')}</p>
        </div>
      </section>

      <div className="dash-grid server-grid">
        <div className="panel">
          <h3>{t('server_open')}</h3>
          <p className="muted tiny">{t('server_open_hint')}</p>
          <form
            className="manual-open"
            onSubmit={(e) => {
              e.preventDefault()
              const fromHash = parseVerifyHash(manual) || parseVerifyHash(`#${manual}`)
              const raw = fromHash || manual.trim()
              const resolved = resolveAccessToken(raw)
              if (resolved) openPatient(resolved.id)
              else setMsg('Token / patient not found — scan case-file QR (random token) while logged in as Server')
            }}
          >
            <label>{t('server_token_label')}</label>
            <div className="login-email-row">
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder={t('server_token_ph')}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Open
              </button>
            </div>
          </form>
          <p className="muted tiny">
            QR uses random tokens (not p-meera). Demo bed list below is for hackathon only.
          </p>

          <h3 className="panel-subhead">{t('server_beds')}</h3>
          <ul className="trolley-list">
            {patients.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={p.id === patientId ? 'active' : ''}
                  onClick={() => openPatient(p.id)}
                >
                  <strong>
                    {p.name} · {t('bed')} {p.bed}
                  </strong>
                  <span>
                    {formatWardLabel(p.ward, t)} · {p.id}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel main-panel">
          {!patient ? (
            <div className="scan-empty">
              <h2>{t('server_waiting')}</h2>
              <p className="muted">
                Scan the QR on the patient&apos;s bed or case file to open their meal checklist.
              </p>
            </div>
          ) : (
            <>
              <h2>{patient.name}</h2>
              <p>
                {patient.hospitalId} · {formatWardLabel(patient.ward, t)} · {t('bed')}{' '}
                {patient.bed}
              </p>
              {rx ? (
                <p className="status-pill">
                  Active Rx v{rx.version}: {rx.dietCategory} · oral={rx.oralIntakeStatus}
                </p>
              ) : (
                <p className="alert-lock">{t('server_no_rx')}</p>
              )}

              {ticket ? (
                <>
                  <h3>
                    1 · Serve tray · {ticket.mealSlot} · {ticket.prepStatus}
                  </h3>
                  {!gate.ok ? <div className="alert-lock">{gate.reason}</div> : null}
                  <ul className="serve-check">
                    {ticket.items.map((it) => (
                      <li key={it.foodId}>
                        <label>
                          <input
                            type="checkbox"
                            checked={!!checked[it.foodId]}
                            onChange={() =>
                              setChecked((c) => ({ ...c, [it.foodId]: !c[it.foodId] }))
                            }
                          />
                          <span>
                            {getFood(it.foodId)?.name} —{' '}
                            <strong>{it.grams} g uncooked</strong>
                            {(() => {
                              const c = estimateCookedPortion(it.foodId, it.grams)
                              return c.cookedGrams != null ? (
                                <span className="muted"> · ≈ {c.cookedGrams} g cooked</span>
                              ) : null
                            })()}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  <p className="muted tiny">
                    Prep: {ticket.prepNotes} · Spice: {ticket.spiceLevel}
                  </p>

                  <label className="patient-field" style={{ marginTop: '0.75rem' }}>
                    <span className="patient-field-label">
                      2nd ID check — wristband ID or patient full name
                    </span>
                    <input
                      value={idCheck}
                      onChange={(e) => setIdCheck(e.target.value)}
                      placeholder={`e.g. ${patient.wristbandId || patient.name}`}
                      autoComplete="off"
                    />
                    <span className="muted tiny">
                      Required with QR before YES (wristband {patient.wristbandId || '—'}).
                    </span>
                  </label>

                  <div className="cta-row serve-yes-no">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!gate.ok || !allChecked || !idCheckOk}
                      onClick={onYes}
                    >
                      {t('server_confirm_yes')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={!gate.ok || ticket.prepStatus === 'delivered'}
                      onClick={onNo}
                    >
                      {t('server_confirm_no')}
                    </button>
                  </div>
                  <div className="field-row" style={{ marginTop: '0.85rem' }}>
                    <label>
                      Why incomplete?
                      <select value={reason} onChange={(e) => setReason(e.target.value)}>
                        {DISCREPANCY_REASONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Note for kitchen
                      <input
                        value={noNote}
                        onChange={(e) => setNoNote(e.target.value)}
                        placeholder="e.g. Dal missing, roti cold"
                      />
                    </label>
                  </div>
                  <p className="muted tiny">
                    Unticked items are reported as missing. NO alerts Kitchen to fulfill / re-prep —
                    tray is not marked delivered.
                  </p>
                  {!allChecked && gate.ok ? (
                    <p className="muted">
                      Tick every item for YES — or leave gaps and hit NO to send kitchen a fulfill
                      request.
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="muted">
                  No tray ready to serve (Dietitian approve → Kitchen prepared/handed). After NO,
                  Kitchen re-preps then hands again.
                </p>
              )}

              {collectTicket ? (
                <div className="panel tray-collect-panel" style={{ marginTop: '1.25rem' }}>
                  <h3>{t('server_collect')}</h3>
                  <p className="muted tiny">
                    {collectTicket.patientName} · {collectTicket.mealSlot} · delivered — photo the
                    leftovers for Gemini macros, or pick portion manually. Updates Doctor +
                    Dietitian.
                  </p>

                  <div className="plate-vision-box">
                    <p className="eyebrow">AI plate photo · Gemini</p>
                    <label className="plate-vision-upload">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        capture="environment"
                        onChange={(e) => onPickPlatePhoto(e.target.files?.[0] || null)}
                      />
                      <span>{plateFile ? plateFile.name : 'Upload / capture leftover plate photo'}</span>
                    </label>
                    {platePreview ? (
                      <img
                        className="plate-vision-preview"
                        src={platePreview}
                        alt="Leftover plate preview"
                      />
                    ) : null}
                    <div className="cta-row" style={{ marginTop: '0.55rem' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={visionBusy || !plateFile}
                        onClick={onAnalyzePlate}
                      >
                        {visionBusy ? 'Analyzing…' : 'Analyze with Gemini'}
                      </button>
                    </div>
                    {visionError ? <p className="form-error">{visionError}</p> : null}
                    {visionAnalysis ? <PlateVisionResult analysis={visionAnalysis} /> : null}
                  </div>

                  <div className="patient-intake" style={{ marginTop: '0.75rem' }}>
                    {PLATE_INTAKE_OPTS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        className={`patient-intake-btn ${plateIntake === o.value ? 'active' : ''}`}
                        onClick={() => setPlateIntake(o.value)}
                      >
                        <strong>{o.label}</strong>
                        <span>{o.hint}</span>
                      </button>
                    ))}
                  </div>
                  <div className="cta-row" style={{ marginTop: '0.85rem' }}>
                    <button type="button" className="btn btn-primary" onClick={onCollectIntake}>
                      Save intake · notify Doctor + Dietitian
                    </button>
                  </div>
                </div>
              ) : null}

              {msg ? <p className="comorbidity">{msg}</p> : null}

              <h3>{t('server_ready')}</h3>
              <ul className="history-list">
                {kitchenTickets
                  .filter((t) => !t.superseded && ['prepared', 'handed'].includes(t.prepStatus))
                  .map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        className="linkish"
                        onClick={() => openPatient(t.patientId)}
                      >
                        {t.patientName} · {t.mealSlot} · {t.prepStatus}
                      </button>
                    </li>
                  ))}
              </ul>

              <h3>{t('server_await_collect')}</h3>
              <ul className="history-list">
                {kitchenTickets
                  .filter(
                    (t) =>
                      !t.superseded && t.prepStatus === 'delivered' && !t.plateIntake,
                  )
                  .map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        className="linkish"
                        onClick={() => openPatient(t.patientId)}
                      >
                        {t.patientName} · {t.mealSlot} · log plate intake
                      </button>
                    </li>
                  ))}
              </ul>

              {recentIntakes.length ? (
                <>
                  <h3>{t('server_recent_intake')}</h3>
                  <ul className="history-list">
                    {recentIntakes.map((r) => (
                      <li key={r.id}>
                        {r.timeLabel}: {r.patientName} · {r.mealSlot} ·{' '}
                        {plateIntakeLabel(r.plateIntake)}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}
