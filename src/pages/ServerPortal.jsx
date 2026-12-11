import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import { DISCREPANCY_REASONS, getFood } from '../data/foodDatabase'
import { useHospital } from '../hooks/useHospital'
import { makeQrDataUrl, parseVerifyHash, patientVerifyUrl } from '../utils/qr'

export default function ServerPortal({ initialPatientId }) {
  const {
    patients,
    kitchenTickets,
    getDeliverableTicket,
    canConfirmDelivery,
    confirmDeliveryYes,
    confirmDeliveryNo,
    getActivePrescription,
  } = useHospital()

  const [patientId, setPatientId] = useState(initialPatientId || 'p-meera')
  const [manual, setManual] = useState(initialPatientId || 'p-meera')
  const [checked, setChecked] = useState({})
  const [msg, setMsg] = useState('')
  const [reason, setReason] = useState('wrong_item')
  const [qr, setQr] = useState('')

  const patient = patients.find((p) => p.id === patientId)
  const ticket = patientId ? getDeliverableTicket(patientId) : null
  const rx = patientId ? getActivePrescription(patientId) : null
  const gate = ticket ? canConfirmDelivery(ticket.id) : { ok: false, reason: 'No ticket' }

  useEffect(() => {
    if (!patientId) return
    makeQrDataUrl(patientVerifyUrl(patientId)).then(setQr)
  }, [patientId])

  useEffect(() => {
    if (initialPatientId) setPatientId(initialPatientId)
  }, [initialPatientId])

  const openPatient = (id) => {
    setPatientId(id)
    setChecked({})
    setMsg('')
  }

  const allChecked =
    ticket?.items?.length > 0 && ticket.items.every((it) => checked[it.foodId])

  const onYes = () => {
    const result = confirmDeliveryYes(ticket.id, 'Server Demo')
    if (result.error) {
      setMsg(`Blocked: ${result.error}`)
      return
    }
    setMsg('YES recorded — Doctor, Dietitian, Kitchen notified (simulated).')
    setChecked({})
  }

  const onNo = () => {
    const reasonLabel = DISCREPANCY_REASONS.find((r) => r.id === reason)?.label || reason
    const result = confirmDeliveryNo(ticket.id, reasonLabel, 'Server Demo')
    if (result.error) {
      setMsg(`Error: ${result.error}`)
      return
    }
    setMsg('NO discrepancy logged — not delivered. Kitchen + Dietitian alerted.')
  }

  return (
    <AppShell subtitle="Server · QR delivery verify" actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">Case-file QR · latest prescription</p>
          <h1>Verify then confirm</h1>
          <p className="lede">
            Scan identifies the patient. Compare tray to approved items. YES = delivery confirmed
            (not consumption). Production should also check wristband.
          </p>
        </div>
      </section>

      <div className="dash-grid server-grid">
        <div className="panel">
          <h3>Open patient</h3>
          <form
            className="manual-open"
            onSubmit={(e) => {
              e.preventDefault()
              const fromHash = parseVerifyHash(manual) || parseVerifyHash(`#${manual}`)
              const id = fromHash || manual.trim()
              if (patients.some((p) => p.id === id)) openPatient(id)
              else setMsg('Patient not found')
            }}
          >
            <label>Patient ID or verify URL</label>
            <div className="login-email-row">
              <input value={manual} onChange={(e) => setManual(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-sm">
                Open
              </button>
            </div>
          </form>
          <ul className="trolley-list">
            {patients.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => openPatient(p.id)}>
                  <strong>
                    {p.name} · Bed {p.bed}
                  </strong>
                  <span>
                    {p.ward} · {p.id}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {qr ? (
            <div className="qr-block" style={{ marginTop: '1rem' }}>
              <img src={qr} alt="Case file QR" />
              <span>Demo case-file QR for {patientId}</span>
            </div>
          ) : null}
        </div>

        <div className="panel main-panel">
          {!patient ? (
            <p className="muted">Select a patient</p>
          ) : (
            <>
              <h2>{patient.name}</h2>
              <p>
                {patient.hospitalId} · {patient.ward} Bed {patient.bed}
              </p>
              {rx ? (
                <p className="status-pill">
                  Active Rx v{rx.version}: {rx.dietCategory} · oral={rx.oralIntakeStatus}
                </p>
              ) : (
                <p className="alert-lock">No active prescription</p>
              )}

              {!ticket ? (
                <p className="muted">No deliverable kitchen ticket (approve + prep first).</p>
              ) : (
                <>
                  <h3>
                    Tray checklist · {ticket.mealSlot} · {ticket.prepStatus}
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
                            {getFood(it.foodId)?.name} — <strong>{it.grams} g</strong>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  <p className="muted tiny">
                    Prep: {ticket.prepNotes} · Spice: {ticket.spiceLevel}
                  </p>

                  <div className="cta-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!gate.ok || !allChecked}
                      onClick={onYes}
                    >
                      YES — Correct food served
                    </button>
                  </div>
                  <div className="field-row" style={{ marginTop: '1rem' }}>
                    <label>
                      Discrepancy reason
                      <select value={reason} onChange={(e) => setReason(e.target.value)}>
                        {DISCREPANCY_REASONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={ticket.prepStatus === 'delivered'}
                      onClick={onNo}
                      style={{ alignSelf: 'end' }}
                    >
                      NO — Discrepancy
                    </button>
                  </div>
                  {!allChecked && gate.ok ? (
                    <p className="muted">Tick every item after comparing the physical tray.</p>
                  ) : null}
                </>
              )}

              {msg ? <p className="comorbidity">{msg}</p> : null}

              <h3>Ready / handed tickets</h3>
              <ul className="history-list">
                {kitchenTickets
                  .filter((t) => !t.superseded && ['prepared', 'handed'].includes(t.prepStatus))
                  .map((t) => (
                    <li key={t.id}>
                      <button type="button" className="linkish" onClick={() => openPatient(t.patientId)}>
                        {t.patientName} · {t.mealSlot} · {t.prepStatus}
                      </button>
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
