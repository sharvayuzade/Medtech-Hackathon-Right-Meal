import { useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import { getFood } from '../data/foodDatabase'
import { useHospital } from '../hooks/useHospital'

const FLOW = ['pending', 'preparing', 'prepared', 'handed']

export default function KitchenPortal() {
  const {
    kitchenTickets,
    shortageRequests,
    updateTicketStatus,
    requestSubstitution,
  } = useHospital()

  const [shortageFor, setShortageFor] = useState(null) // ticket
  const [foodId, setFoodId] = useState('')
  const [note, setNote] = useState('')
  const [toast, setToast] = useState('')

  const active = kitchenTickets.filter((t) => !t.superseded)
  const openShortages = (shortageRequests || []).filter((r) => r.status === 'open')
  const aggregates = useMemo(() => {
    const map = {}
    active.forEach((t) => {
      map[t.dietCategory] = (map[t.dietCategory] || 0) + 1
    })
    return map
  }, [active])

  const next = (status) => {
    const i = FLOW.indexOf(status)
    return i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1] : null
  }

  const openShortageModal = (ticket) => {
    const first = ticket.items?.[0]?.foodId || ''
    setShortageFor(ticket)
    setFoodId(first)
    setNote('')
    setToast('')
  }

  const submitShortage = (e) => {
    e.preventDefault()
    if (!shortageFor) return
    const result = requestSubstitution(shortageFor.id, {
      foodId: foodId || null,
      note:
        note.trim() ||
        `${getFood(foodId)?.name || 'Item'} unavailable — need dietitian alternative`,
    })
    if (result?.error) {
      setToast(`Error: ${result.error}`)
      return
    }
    setToast(
      `Shortage logged for ${shortageFor.patientName}. Dietitian alerted (simulated). Ticket held at preparing.`,
    )
    setShortageFor(null)
    setFoodId('')
    setNote('')
  }

  return (
    <AppShell subtitle="Kitchen · Prep tickets" actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">No full medical chart</p>
          <h1>Meal tickets</h1>
          <p className="lede">
            Prepare by ward/bed with grams and prep notes. Advance to Handed for server pickup. Use
            Shortage if an ingredient is missing — dietitian is notified.
          </p>
        </div>
      </section>

      {toast ? <p className="comorbidity">{toast}</p> : null}

      <div className="kanban-hint">
        {Object.entries(aggregates).map(([cat, n]) => (
          <span key={cat} className="status-pill">
            {cat}: {n}
          </span>
        ))}
      </div>

      <div className="kot-grid">
        {active.length === 0 ? (
          <p className="muted">No active tickets — wait for dietitian approval.</p>
        ) : (
          active.map((t) => {
            const nxt = next(t.prepStatus)
            return (
              <article
                key={t.id}
                className={`kot-card ${t.prepStatus === 'delivered' ? 'served' : ''} ${t.prepStatus === 'discrepancy' ? 'mistake' : ''} ${t.shortageRequested ? 'shortage' : ''}`}
              >
                <header>
                  <div>
                    <strong>
                      {t.patientName} · Bed {t.bed}
                    </strong>
                    <p>
                      {t.ward} · {t.mealDate} · {t.mealSlot} · {t.dietCategory}
                    </p>
                  </div>
                  <span className={`status-pill ${t.prepStatus === 'delivered' ? 'ok' : ''}`}>
                    {t.prepStatus}
                    {t.shortageRequested ? ' · shortage' : ''}
                  </span>
                </header>
                <ul className="portion-mini">
                  {(t.items || []).map((it) => (
                    <li key={it.foodId}>
                      <span>{getFood(it.foodId)?.name || it.foodId}</span>
                      <strong>{it.grams} g</strong>
                    </li>
                  ))}
                </ul>
                <p className="muted tiny">
                  Spice: {t.spiceLevel} · Texture: {t.texture}
                  {(t.allergies || []).length ? ` · Avoid: ${t.allergies.join(', ')}` : ''}
                </p>
                <p className="muted tiny">{t.prepNotes}</p>
                {t.shortageRequested ? (
                  <p className="alert-lock">Shortage: {t.shortageNote}</p>
                ) : null}
                <footer>
                  <span className="muted tiny">
                    Rx {t.prescriptionVersionId.slice(-6)} / Plan {t.mealPlanVersionId.slice(-6)}
                  </span>
                  <div className="cta-row">
                    {nxt &&
                    t.prepStatus !== 'delivered' &&
                    t.prepStatus !== 'discrepancy' &&
                    !t.shortageRequested ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => updateTicketStatus(t.id, nxt)}
                      >
                        → {nxt}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={t.prepStatus === 'delivered' || t.superseded}
                      onClick={() => openShortageModal(t)}
                    >
                      Shortage
                    </button>
                  </div>
                </footer>
              </article>
            )
          })
        )}
      </div>

      {openShortages.length > 0 ? (
        <>
          <h3 style={{ marginTop: '1.5rem' }}>Open shortage requests</h3>
          <ul className="history-list">
            {openShortages.map((r) => (
              <li key={r.id}>
                {r.timeLabel}: {r.patientName} Bed {r.bed} · {r.foodName || 'item'} — {r.note}{' '}
                <em>(waiting on dietitian)</em>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <h3 style={{ marginTop: '1.5rem' }}>Superseded / cancelled</h3>
      <ul className="history-list">
        {kitchenTickets
          .filter((t) => t.superseded)
          .slice(0, 8)
          .map((t) => (
            <li key={t.id}>
              {t.patientName} {t.mealSlot}: {t.cancellationReason || 'superseded'}
            </li>
          ))}
      </ul>

      {shortageFor ? (
        <div
          className="modal-backdrop"
          onClick={() => setShortageFor(null)}
          onKeyDown={(e) => e.key === 'Escape' && setShortageFor(null)}
          role="presentation"
        >
          <form
            className="modal panel"
            onClick={(e) => e.stopPropagation()}
            onSubmit={submitShortage}
          >
            <h3>Report shortage</h3>
            <p className="muted">
              {shortageFor.patientName} · Bed {shortageFor.bed} · {shortageFor.mealSlot}
            </p>
            <label>
              Missing / short item
              <select value={foodId} onChange={(e) => setFoodId(e.target.value)} required>
                {(shortageFor.items || []).map((it) => (
                  <option key={it.foodId} value={it.foodId}>
                    {getFood(it.foodId)?.name || it.foodId} ({it.grams} g)
                  </option>
                ))}
              </select>
            </label>
            <label>
              Note for dietitian
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Curd stockout — suggest tofu / dal bump"
              />
            </label>
            <div className="cta-row">
              <button type="button" className="btn btn-ghost" onClick={() => setShortageFor(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Send to dietitian
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </AppShell>
  )
}
