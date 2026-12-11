import { useMemo } from 'react'
import AppShell from '../components/AppShell'
import { KITCHEN_STATUSES } from '../data/hospital'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'

const FLOW = ['queued', 'prepping', 'ready', 'dispatched']

export default function KitchenDashboard() {
  const { t } = useI18n()
  const { orders, updateKitchenStatus } = useHospital()

  const byWard = useMemo(() => {
    const map = {}
    orders
      .filter((o) => o.route !== 'npo')
      .forEach((o) => {
        if (!map[o.ward]) map[o.ward] = []
        map[o.ward].push(o)
      })
    return map
  }, [orders])

  const nextStatus = (current) => {
    const i = FLOW.indexOf(current)
    if (i < 0 || i >= FLOW.length - 1) return null
    return FLOW[i + 1]
  }

  return (
    <AppShell subtitle={t('kitchen_sub')}>
      <section className="page-head">
        <div>
          <p className="eyebrow">{t('kitchen_eyebrow')}</p>
          <h1>{t('kitchen_title')}</h1>
          <p className="lede">{t('kitchen_lede')}</p>
        </div>
      </section>

      <div className="kanban-hint">
        {FLOW.map((id) => {
          const s = KITCHEN_STATUSES.find((x) => x.id === id)
          return (
            <span key={id} className="status-pill">
              {s?.label || id}
            </span>
          )
        })}
      </div>

      {Object.keys(byWard).length === 0 ? (
        <p className="muted">{t('kitchen_empty')}</p>
      ) : (
        Object.entries(byWard).map(([ward, list]) => (
          <section key={ward} className="ward-block">
            <h2>{ward}</h2>
            <div className="kot-grid">
              {list.map((o) => {
                const nxt = nextStatus(o.kitchenStatus)
                return (
                  <article
                    key={o.dietSheetId}
                    className={`kot-card ${o.served ? 'served' : ''} ${o.kitchenStatus === 'mistake' ? 'mistake' : ''}`}
                  >
                    <header>
                      <div>
                        <strong>{o.patientName}</strong>
                        <p>
                          Bed {o.bed} · {o.slot} · {o.mealTitle}
                        </p>
                      </div>
                      <span className={`status-pill ${o.served ? 'ok' : ''}`}>
                        {o.served ? 'Served' : o.kitchenStatus}
                      </span>
                    </header>
                    <ul className="portion-mini">
                      {(o.items || []).slice(0, 6).map((it) => (
                        <li key={it.id || it.name}>
                          <span>{it.name}</span>
                          <strong>{it.grams} g</strong>
                        </li>
                      ))}
                    </ul>
                    {o.items?.length > 6 ? (
                      <p className="muted">+{o.items.length - 6} more</p>
                    ) : null}
                    <footer>
                      <span className="muted">Sheet {o.dietSheetId}</span>
                      {!o.served && nxt ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => updateKitchenStatus(o.dietSheetId, nxt)}
                        >
                          → {KITCHEN_STATUSES.find((s) => s.id === nxt)?.label}
                        </button>
                      ) : null}
                    </footer>
                  </article>
                )
              })}
            </div>
          </section>
        ))
      )}
    </AppShell>
  )
}
