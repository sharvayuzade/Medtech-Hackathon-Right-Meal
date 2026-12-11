import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import { getFood } from '../data/foodDatabase'
import { COOKED_YIELD_SOURCES, estimateCookedPortion } from '../data/cookedYields'
import { useHospital } from '../hooks/useHospital'
import { useNavFocus } from '../NavFocusContext'

const FLOW = ['pending', 'preparing', 'prepared', 'handed']

export default function KitchenPortal() {
  const {
    kitchenTickets,
    shortageRequests,
    dishChoiceRequests,
    updateTicketStatus,
    requestSubstitution,
    fulfillDiscrepancy,
  } = useHospital()

  const [shortageFor, setShortageFor] = useState(null) // ticket
  const [foodId, setFoodId] = useState('')
  const [note, setNote] = useState('')
  const [toast, setToast] = useState('')
  const [focusTicketId, setFocusTicketId] = useState('')
  const { focus, clearFocus } = useNavFocus()

  const active = kitchenTickets.filter((t) => !t.superseded)
  const fulfillQueue = active.filter(
    (t) => t.prepStatus === 'discrepancy' || t.needsFulfillment,
  )
  const openShortages = (shortageRequests || []).filter((r) => r.status === 'open')
  const pendingDishHolds = (dishChoiceRequests || []).filter(
    (r) => r.status === 'pending_dietitian',
  )
  const acceptedDishNotes = (dishChoiceRequests || []).filter((r) => r.status === 'accepted')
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

  useEffect(() => {
    if (!focus) return
    const byTicket =
      (focus.ticketId && kitchenTickets.find((t) => t.id === focus.ticketId)) ||
      (focus.patientId &&
        kitchenTickets.find((t) => t.patientId === focus.patientId && !t.superseded))
    if (byTicket) {
      setFocusTicketId(byTicket.id)
      setToast(
        `Opened from notification — ${byTicket.patientName} · Bed ${byTicket.bed} · ${byTicket.mealSlot}`,
      )
      requestAnimationFrame(() => {
        document.getElementById(`kot-${byTicket.id}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      })
    } else if (focus.patientId) {
      setToast('Opened from notification — no active kitchen ticket for that patient yet.')
    }
    clearFocus()
  }, [focus?.id])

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
            Ticket grams are <strong>uncooked (raw)</strong> edible weights (NIN DGI / IFCT). Each
            line also shows an <strong>estimated cooked</strong> plating weight from published
            yields (not NIN cooked values). Advance to Handed for server pickup; use Shortage if an
            ingredient is missing.
          </p>
        </div>
      </section>

      {toast ? <p className="comorbidity">{toast}</p> : null}

      {pendingDishHolds.length ? (
        <div className="panel dish-choice-urgent" style={{ marginBottom: '1rem' }}>
          <h3>Patient dish requests — wait for dietitian</h3>
          <p className="muted">
            Cook the prescribed ticket unless dietitian accepts the patient choice.
          </p>
          <ul className="history-list">
            {pendingDishHolds.map((r) => (
              <li key={r.id}>
                <strong>
                  {r.patientName} · Bed {r.bed} · {r.mealSlot}
                </strong>
                : wants {r.selectedDishNames.join(', ')} — status pending validation
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {acceptedDishNotes.length ? (
        <div className="panel" style={{ marginBottom: '1rem' }}>
          <h3>Dietitian-approved dish swaps</h3>
          <ul className="history-list">
            {acceptedDishNotes.slice(0, 5).map((r) => (
              <li key={r.id}>
                {r.patientName} · {r.mealSlot}: cook{' '}
                <strong>{r.selectedDishNames.join(', ')}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="kanban-hint">
        {Object.entries(aggregates).map(([cat, n]) => (
          <span key={cat} className="status-pill">
            {cat}: {n}
          </span>
        ))}
        {fulfillQueue.length ? (
          <span className="status-pill kot-fulfill-pill">
            fulfill: {fulfillQueue.length}
          </span>
        ) : null}
      </div>

      {fulfillQueue.length ? (
        <div className="panel kot-fulfill-queue" style={{ marginBottom: '1rem' }}>
          <h3>Server reported incomplete — fulfill these</h3>
          <ul className="history-list">
            {fulfillQueue.map((t) => (
              <li key={t.id}>
                <strong>
                  {t.patientName} · Bed {t.bed} · {t.mealSlot}
                </strong>
                : {t.discrepancyReason || 'Not all food delivered'}{' '}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const result = fulfillDiscrepancy(t.id)
                    if (result?.error) setToast(result.error)
                    else setToast(`Re-prep started for ${t.patientName}`)
                  }}
                >
                  Fulfill · re-prep
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="kot-grid">
        {active.length === 0 ? (
          <p className="muted">No active tickets — wait for dietitian approval.</p>
        ) : (
          active.map((t) => {
            const nxt = next(t.prepStatus)
            return (
              <article
                key={t.id}
                id={`kot-${t.id}`}
                className={`kot-card ${t.prepStatus === 'delivered' ? 'served' : ''} ${t.prepStatus === 'discrepancy' ? 'mistake' : ''} ${t.shortageRequested ? 'shortage' : ''} ${t.feedType === 'enteral' ? 'enteral' : ''} ${focusTicketId === t.id ? 'notif-focus' : ''}`}
              >
                <header>
                  <div>
                    <strong>
                      {t.patientName} · Bed {t.bed}
                    </strong>
                    <p>
                      {t.ward} · {t.mealDate} · {t.mealSlot} · {t.dietCategory}
                      {t.feedType === 'enteral'
                        ? ` · ENTERAL ${String(t.feedingRoute || '').toUpperCase()}`
                        : ''}
                    </p>
                  </div>
                  <span className={`status-pill ${t.prepStatus === 'delivered' ? 'ok' : ''}`}>
                    {t.prepStatus}
                    {t.shortageRequested ? ' · shortage' : ''}
                    {t.feedType === 'enteral' ? ' · tube' : ''}
                  </span>
                </header>
                <ul className="portion-mini">
                  {(t.items || []).map((it) => {
                    if (t.feedType === 'enteral') {
                      return (
                        <li key={it.foodId || it.label}>
                          <span>{it.label || getFood(it.foodId)?.name || it.foodId}</span>
                          <strong>{it.grams} mL</strong>
                        </li>
                      )
                    }
                    const est = estimateCookedPortion(it.foodId, it.grams)
                    return (
                      <li key={it.foodId || it.label} className="kot-portion-row">
                        <span className="kot-portion-name">
                          {it.label || getFood(it.foodId)?.name || it.foodId}
                        </span>
                        <span className="kot-portion-weights">
                          <strong className="kot-raw">
                            {est.rawGrams} g <em>uncooked</em>
                          </strong>
                          <strong className="kot-cooked">
                            {est.cookedGrams != null
                              ? `≈ ${est.cookedGrams} g cooked`
                              : 'cooked: weigh batch'}
                          </strong>
                        </span>
                      </li>
                    )
                  })}
                </ul>
                {(t.allergies || []).length ? (
                  <div className="kot-allergy-alert" role="alert">
                    ALLERGY ALERT — do not serve: {t.allergies.join(', ').toUpperCase()}
                  </div>
                ) : null}
                {t.patientPrefs ? (
                  <p className="kot-prefs-note">
                    Prefs: {t.patientPrefs.vegetarian ? 'Veg only' : 'Mixed'}
                    {t.patientPrefs.dislikes?.length
                      ? ` · Skip ${t.patientPrefs.dislikes.join(', ')}`
                      : ''}
                    {t.patientPrefs.spice ? ` · spice ${t.patientPrefs.spice}` : ''}
                  </p>
                ) : null}
                {t.feedType !== 'enteral' ? (
                  <p className="muted tiny kot-yield-note">
                    Uncooked = NIN/IFCT raw edible. Cooked ≈ published yield (Bognár / IDA hospital
                    standardization) — validate on your batch scale.
                  </p>
                ) : null}
                <p className="muted tiny">
                  {t.feedType === 'enteral'
                    ? `Schedule: ${t.enteral?.schedule || '—'} · Rate: ${t.enteral?.rateMlHr || '—'} mL/h`
                    : `Spice: ${t.spiceLevel} · Texture: ${t.texture}`}
                </p>
                <p className="muted tiny">{t.prepNotes}</p>
                {t.shortageRequested ? (
                  <p className="alert-lock">Shortage: {t.shortageNote}</p>
                ) : null}
                {t.prepStatus === 'discrepancy' || t.needsFulfillment ? (
                  <div className="kot-fulfill-alert" role="alert">
                    <strong>Server NO — incomplete tray</strong>
                    <p>{t.discrepancyReason || 'Not all food delivered'}</p>
                    {(t.missingFoodIds || []).length ? (
                      <p className="muted tiny">
                        Missing:{' '}
                        {t.missingFoodIds
                          .map(
                            (fid) =>
                              t.items?.find((i) => i.foodId === fid)?.label ||
                              getFood(fid)?.name ||
                              fid,
                          )
                          .join(', ')}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <footer>
                  <span className="muted tiny">
                    Rx {t.prescriptionVersionId.slice(-6)} / Plan {t.mealPlanVersionId.slice(-6)}
                  </span>
                  <div className="cta-row">
                    {t.prepStatus === 'discrepancy' || t.needsFulfillment ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          const result = fulfillDiscrepancy(t.id)
                          if (result?.error) setToast(result.error)
                          else
                            setToast(
                              `Fulfilling ${t.patientName} — re-prep, then → prepared → handed`,
                            )
                        }}
                      >
                        Fulfill · start re-prep
                      </button>
                    ) : null}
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
                    {getFood(it.foodId)?.name || it.foodId} ({it.grams} g uncooked)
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

      <details className="panel kot-yield-sources" style={{ marginTop: '1.5rem' }}>
        <summary>Raw vs cooked — sources</summary>
        <p className="muted tiny">
          NIN DGI 2024 gives raw/uncooked quantities only. Cooked plating weights are estimates from
          published yield factors and hospital standardization practice (not labelled as NIN cooked
          values). Prefer weighing your own batch (IDA method).
        </p>
        <ul className="history-list">
          {COOKED_YIELD_SOURCES.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.label}
              </a>
              <span className="muted tiny"> — {s.detail}</span>
            </li>
          ))}
        </ul>
      </details>
    </AppShell>
  )
}
