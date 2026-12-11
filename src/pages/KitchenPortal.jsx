import { useMemo } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import { getFood } from '../data/foodDatabase'
import { useHospital } from '../hooks/useHospital'

const FLOW = ['pending', 'preparing', 'prepared', 'handed']

export default function KitchenPortal() {
  const { kitchenTickets, updateTicketStatus, requestSubstitution } = useHospital()

  const active = kitchenTickets.filter((t) => !t.superseded)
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

  return (
    <AppShell subtitle="Kitchen · Prep tickets" actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">No full medical chart</p>
          <h1>Meal tickets</h1>
          <p className="lede">
            Prepare by ward/bed with grams and prep notes. Advance to Handed for server pickup.
          </p>
        </div>
      </section>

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
                className={`kot-card ${t.prepStatus === 'delivered' ? 'served' : ''} ${t.prepStatus === 'discrepancy' ? 'mistake' : ''}`}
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
                <footer>
                  <span className="muted tiny">
                    Rx {t.prescriptionVersionId.slice(-6)} / Plan{' '}
                    {t.mealPlanVersionId.slice(-6)}
                  </span>
                  <div className="cta-row">
                    {nxt && t.prepStatus !== 'delivered' && t.prepStatus !== 'discrepancy' ? (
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
                      onClick={() =>
                        requestSubstitution(t.id, 'Ingredient unavailable — need alternative')
                      }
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
    </AppShell>
  )
}
