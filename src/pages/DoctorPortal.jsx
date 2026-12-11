import { useState } from 'react'
import AppShell from '../components/AppShell'
import CaseFileQr from '../components/CaseFileQr'
import NotificationBell from '../components/NotificationBell'
import {
  DIET_CATEGORIES,
  FEEDING_ROUTES,
  ORAL_INTAKE,
  ROUTE_AUTH,
  TEXTURES,
} from '../data/foodDatabase'
import { useHospital } from '../hooks/useHospital'

export default function DoctorPortal() {
  const {
    patients,
    prescriptions,
    deliveryAttempts,
    kitchenTickets,
    createPrescription,
    getActivePrescription,
  } = useHospital()

  const [selectedId, setSelectedId] = useState('p-meera')
  const patient = patients.find((p) => p.id === selectedId) || patients[0]

  const [form, setForm] = useState({
    dietCategory: 'renal',
    oralIntakeStatus: 'allowed',
    feedingRoute: 'oral',
    routeAuthorization: 'permitted',
    texture: 'soft',
    clinicalNotes: 'CKD-appropriate diet; monitor K+',
    npoScope: '',
  })
  const [msg, setMsg] = useState('')

  const active = patient ? getActivePrescription(patient.id) : null
  const history = prescriptions.filter((p) => p.patientId === patient?.id)
  const deliveries = deliveryAttempts.filter(
    (d) => d.patientId === patient?.id && d.result === 'yes',
  )
  const openTickets = kitchenTickets.filter((t) => !t.superseded && t.prepStatus !== 'delivered')
  const yesToday = deliveryAttempts.filter((d) => d.result === 'yes').length
  const noToday = deliveryAttempts.filter((d) => d.result === 'no').length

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
    <AppShell subtitle="Doctor · Clinical prescription" actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">Clinical requirements only</p>
          <h1>Prescribe dietary needs</h1>
          <p className="lede">
            Set diet category, oral intake (NPO separate), and feeding route. Food items are the
            dietitian&apos;s job.
          </p>
        </div>
      </section>

      <div className="kpi-strip">
        <div className="kpi">
          <span>Patients</span>
          <strong>{patients.length}</strong>
        </div>
        <div className="kpi">
          <span>Active Rx</span>
          <strong>{prescriptions.filter((p) => !p.superseded).length}</strong>
        </div>
        <div className="kpi">
          <span>Open tickets</span>
          <strong>{openTickets.length}</strong>
        </div>
        <div className="kpi">
          <span>Delivered</span>
          <strong>{yesToday}</strong>
        </div>
        <div className="kpi warn">
          <span>Discrepancies</span>
          <strong>{noToday}</strong>
        </div>
      </div>

      <div className="dash-grid">
        <aside className="panel">
          <h3>Admitted patients</h3>
          <ul className="patient-list">
            {patients.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={p.id === patient?.id ? 'active' : ''}
                  onClick={() => {
                    setSelectedId(p.id)
                    setMsg('')
                  }}
                >
                  <strong>{p.name}</strong>
                  <span>
                    {p.hospitalId} · {p.ward} · Bed {p.bed}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="demo-hint muted tiny">
            E2E demo: select <strong>Meera Iyer</strong> (CKD).
          </p>
        </aside>

        <div className="panel main-panel">
          {patient ? (
            <>
              <div className="patient-banner">
                <div>
                  <h2>{patient.name}</h2>
                  <p>
                    {patient.hospitalId} · {patient.ward} Bed {patient.bed} · {patient.diagnosis}
                  </p>
                  <p className="muted">
                    Allergies: {(patient.allergies || []).join(', ') || 'none'} ·{' '}
                    {patient.weightKg} kg
                  </p>
                </div>
                {active ? (
                  <span className="status-pill ok">
                    Active Rx v{active.version}: {active.dietCategory} / oral={active.oralIntakeStatus}
                  </span>
                ) : (
                  <span className="status-pill">No active Rx</span>
                )}
              </div>

              <CaseFileQr
                patientId={patient.id}
                patientName={patient.name}
                hospitalId={patient.hospitalId}
                ward={patient.ward}
                bed={patient.bed}
              />

              <form className="rx-form" onSubmit={submit}>
                <div className="field-row">
                  <label>
                    Diet category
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
                    Oral intake status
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
                <button type="submit" className="btn btn-primary">
                  Create / update prescription (new version)
                </button>
                {msg ? <p className="comorbidity">{msg}</p> : null}
              </form>

              <h3>Rx history</h3>
              <ul className="history-list">
                {history.length === 0 ? (
                  <li className="muted">No prescriptions yet</li>
                ) : (
                  history.map((p) => (
                    <li key={p.id}>
                      v{p.version} · {p.dietCategory} · oral={p.oralIntakeStatus} · route=
                      {p.feedingRoute}
                      {p.superseded ? ' · superseded' : ' · ACTIVE'}
                    </li>
                  ))
                )}
              </ul>

              <h3>Delivery confirmations</h3>
              <ul className="history-list">
                {deliveries.length === 0 ? (
                  <li className="muted">None yet</li>
                ) : (
                  deliveries.map((d) => (
                    <li key={d.id}>
                      YES · {d.timeLabel} · ticket {d.ticketId}
                    </li>
                  ))
                )}
              </ul>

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
