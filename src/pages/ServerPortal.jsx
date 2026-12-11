import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import { DISCREPANCY_REASONS, getFood } from '../data/foodDatabase'
import { useHospital } from '../hooks/useHospital'
import { parseVerifyHash } from '../utils/qr'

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

  const [patientId, setPatientId] = useState(initialPatientId || '')
  const [manual, setManual] = useState(initialPatientId || '')
  const [checked, setChecked] = useState({})
  const [msg, setMsg] = useState('')
  const [reason, setReason] = useState('wrong_item')

  const patient = patients.find((p) => p.id === patientId)
  const ticket = patientId ? getDeliverableTicket(patientId) : null
  const rx = patientId ? getActivePrescription(patientId) : null
  const gate = ticket ? canConfirmDelivery(ticket.id) : { ok: false, reason: 'No ticket' }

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
    <AppShell subtitle="Server · Scan bedside QR" actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">Scan case-file / bed QR</p>
          <h1>Verify then confirm</h1>
          <p className="lede">
            QR lives on the <strong>patient bed or case file</strong>. Scan it (or demo-open by ID)
            to load the tray. Compare items, then YES = delivery confirmed — not consumption.
            Production should also check wristband.
          </p>
        </div>
      </section>

      <div className="dash-grid server-grid">
        <div className="panel">
          <h3>Scan / open patient</h3>
          <p className="muted tiny">
            Demo: paste patient ID (e.g. <code>p-meera</code>) or tap a bed below. Live: scan the
            bedside QR — Doctor prints that QR on the case file.
          </p>
          <form
            className="manual-open"
            onSubmit={(e) => {
              e.preventDefault()
              const fromHash = parseVerifyHash(manual) || parseVerifyHash(`#${manual}`)
              const id = fromHash || manual.trim()
              if (patients.some((p) => p.id === id)) openPatient(id)
              else setMsg('Patient not found — check case-file QR / ID')
            }}
          >
            <label>Scanned QR payload or patient ID</label>
            <div className="login-email-row">
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="p-meera or #/verify/p-meera"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Open
              </button>
            </div>
          </form>

          <h3 className="panel-subhead">Beds on this round</h3>
          <ul className="trolley-list">
            {patients.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={p.id === patientId ? 'active' : ''}
                  onClick={() => openPatient(p.id)}
                >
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
        </div>

        <div className="panel main-panel">
          {!patient ? (
            <div className="scan-empty">
              <h2>Waiting for scan</h2>
              <p className="muted">
                Scan the QR on the patient&apos;s bed or case file to open their meal checklist.
              </p>
            </div>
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
                <p className="muted">
                  No deliverable kitchen ticket yet (Dietitian must approve; Kitchen must mark
                  prepared / handed).
                </p>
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
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}
