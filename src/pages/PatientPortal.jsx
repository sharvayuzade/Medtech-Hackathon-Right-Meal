import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { getFood } from '../data/foodDatabase'
import { useHospital } from '../hooks/useHospital'

export default function PatientPortal() {
  const {
    patients,
    kitchenTickets,
    mealPlans,
    setPatientPrefs,
    submitFeedback,
    patientPrefs,
  } = useHospital()

  const admitted = patients.filter((p) => p.admissionStatus !== 'discharged')
  const [patientId, setPatientId] = useState(() => admitted[0]?.id || '')

  const patient = patients.find((p) => p.id === patientId) || admitted[0]
  const activeId = patient?.id || ''
  const prefs = patientPrefs[activeId] || {}

  const [vegetarian, setVegetarian] = useState(!!prefs.vegetarian)
  const [dislikes, setDislikes] = useState((prefs.dislikes || []).join(', '))
  const [notes, setNotes] = useState(prefs.notes || '')
  const [prefMsg, setPrefMsg] = useState('')
  const [fbMsg, setFbMsg] = useState('')

  const delivered = kitchenTickets.filter(
    (t) => t.patientId === activeId && t.prepStatus === 'delivered' && !t.superseded,
  )
  const upcoming = mealPlans.filter(
    (m) => m.patientId === activeId && m.status === 'approved' && !m.superseded,
  )

  const [ticketId, setTicketId] = useState('')
  const [rating, setRating] = useState(4)
  const [spice, setSpice] = useState('just_right')
  const [intake, setIntake] = useState('most')
  const [comment, setComment] = useState('')

  useEffect(() => {
    if (!patientId && admitted[0]?.id) setPatientId(admitted[0].id)
  }, [admitted, patientId])

  useEffect(() => {
    const nextPrefs = patientPrefs[activeId] || {}
    setVegetarian(!!nextPrefs.vegetarian)
    setDislikes((nextPrefs.dislikes || []).join(', '))
    setNotes(nextPrefs.notes || '')
    setPrefMsg('')
    setFbMsg('')
    setTicketId('')
    setComment('')
  }, [activeId, patientPrefs])

  useEffect(() => {
    if (delivered[0]?.id && !ticketId) setTicketId(delivered[0].id)
  }, [delivered, ticketId])

  const selectPatient = (id) => {
    setPatientId(id)
  }

  const savePrefs = (e) => {
    e.preventDefault()
    if (!activeId) return
    setPatientPrefs(activeId, {
      vegetarian,
      dislikes: dislikes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      notes,
    })
    setPrefMsg('Preferences sent to dietitian (will not auto-change your plan).')
  }

  const sendFeedback = (e) => {
    e.preventDefault()
    if (!activeId) return
    const tid = ticketId || delivered[0]?.id
    if (!tid) {
      setFbMsg('No delivered meal to rate yet — complete Server YES first.')
      return
    }
    submitFeedback({
      patientId: activeId,
      ticketId: tid,
      rating,
      spice,
      intake,
      comment,
    })
    setFbMsg('Feedback sent to dietitian.')
  }

  return (
    <AppShell subtitle="Patient · Prefs & feedback">
      <section className="page-head">
        <div>
          <p className="eyebrow">Signed in as patient</p>
          <h1>My meals</h1>
          <p className="lede">
            Choose your bed profile for the demo, then share preferences and post-meal feedback.
          </p>
        </div>
      </section>

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <label>
          Who am I? (demo patient switcher)
          <select
            value={activeId}
            onChange={(e) => selectPatient(e.target.value)}
          >
            {admitted.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.ward} Bed {p.bed} · {p.diagnosis}
              </option>
            ))}
          </select>
        </label>
        {patient ? (
          <p className="muted tiny" style={{ marginTop: '0.5rem' }}>
            {patient.hospitalId} · Allergies:{' '}
            {(patient.allergies || []).join(', ') || 'none'}
          </p>
        ) : null}
      </div>

      <div className="dash-grid patient-grid">
        <div className="panel">
          <h3>Preferences — {patient?.name || '…'}</h3>
          <form onSubmit={savePrefs}>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={vegetarian}
                onChange={(e) => setVegetarian(e.target.checked)}
              />
              Vegetarian
            </label>
            <label>
              Dislikes (comma-separated)
              <input value={dislikes} onChange={(e) => setDislikes(e.target.value)} />
            </label>
            <label>
              Notes
              <input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-primary">
              Save preferences
            </button>
            {prefMsg ? <p className="comorbidity">{prefMsg}</p> : null}
          </form>

          <h3 className="panel-subhead">Approved upcoming</h3>
          <ul className="history-list">
            {upcoming.length === 0 ? (
              <li className="muted">None yet</li>
            ) : (
              upcoming.map((m) => (
                <li key={m.id}>
                  {m.mealDate} {m.mealSlot}:{' '}
                  {(m.items || []).map((i) => getFood(i.foodId)?.name).join(', ')}
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="panel">
          <h3>Post-meal feedback</h3>
          <form onSubmit={sendFeedback}>
            <label>
              Delivered meal
              <select value={ticketId} onChange={(e) => setTicketId(e.target.value)}>
                <option value="">Select…</option>
                {delivered.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.mealSlot} · {t.mealDate} · delivered
                  </option>
                ))}
              </select>
            </label>
            <div className="field-row">
              <label>
                Rating (1–5)
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                />
              </label>
              <label>
                Spice
                <select value={spice} onChange={(e) => setSpice(e.target.value)}>
                  <option value="too_spicy">Too spicy</option>
                  <option value="just_right">Just right</option>
                  <option value="bland">Not spicy enough</option>
                </select>
              </label>
            </div>
            <label>
              How much eaten?
              <select value={intake} onChange={(e) => setIntake(e.target.value)}>
                <option value="all">All</option>
                <option value="most">Most</option>
                <option value="half">Half</option>
                <option value="little">Very little</option>
                <option value="none">None</option>
              </select>
            </label>
            <label>
              Comment
              <input value={comment} onChange={(e) => setComment(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-primary">
              Submit feedback
            </button>
            {fbMsg ? <p className="comorbidity">{fbMsg}</p> : null}
          </form>
        </div>
      </div>
    </AppShell>
  )
}
