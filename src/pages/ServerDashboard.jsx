import { useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import DietSheetView from '../components/DietSheetView'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'
import { parseSheetHash } from '../utils/qr'

export default function ServerDashboard() {
  const { t } = useI18n()
  const { orders, markServed, flagWrongBed, getOrderBySheetId } = useHospital()
  const [activeId, setActiveId] = useState(null)
  const [manualId, setManualId] = useState('')
  const [checked, setChecked] = useState({})

  const trolley = useMemo(
    () =>
      orders.filter(
        (o) =>
          !o.served &&
          (o.kitchenStatus === 'dispatched' ||
            o.kitchenStatus === 'ready' ||
            o.kitchenStatus === 'mistake'),
      ),
    [orders],
  )

  const active = activeId
    ? orders.find((o) => o.dietSheetId === activeId) || getOrderBySheetId(activeId)
    : null

  const openSheet = (id) => {
    setActiveId(id)
    setChecked({})
  }

  const openManual = (e) => {
    e.preventDefault()
    const raw = manualId.trim()
    const fromHash = parseSheetHash(raw) || parseSheetHash(raw.replace(/^.*#/, '#'))
    const id = fromHash || raw.replace(/^.*sheet[/-]/i, '').trim() || raw
    const order = getOrderBySheetId(id) || orders.find((o) => o.dietSheetId === id)
    if (order) openSheet(order.dietSheetId)
    else alert(t('server_not_found'))
  }

  const toggleItem = (itemId) => {
    setChecked((c) => ({ ...c, [itemId]: !c[itemId] }))
  }

  const allChecked =
    active?.items?.length > 0 && active.items.every((it) => checked[it.id || it.name])

  const onServe = () => {
    if (!active) return
    markServed(active.dietSheetId, 'Server Demo')
    setActiveId(null)
    setChecked({})
  }

  return (
    <AppShell subtitle={t('server_sub')}>
      <section className="page-head">
        <div>
          <p className="eyebrow">{t('server_eyebrow')}</p>
          <h1>{t('server_title')}</h1>
          <p className="lede">{t('server_lede')}</p>
        </div>
      </section>

      <div className="dash-grid server-grid">
        <div className="panel">
          <h3>{t('server_trolley')}</h3>
          <form className="manual-open" onSubmit={openManual}>
            <label htmlFor="sheet-id">{t('server_open_sheet')}</label>
            <div className="login-email-row">
              <input
                id="sheet-id"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="sheet-demo-oral"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                {t('server_open')}
              </button>
            </div>
            <p className="muted tiny">{t('server_open_hint')}</p>
          </form>

          <ul className="trolley-list">
            {trolley.length === 0 ? (
              <li className="muted">{t('server_empty')}</li>
            ) : (
              trolley.map((o) => (
                <li key={o.dietSheetId}>
                  <button type="button" onClick={() => openSheet(o.dietSheetId)}>
                    <strong>
                      {o.ward} · Bed {o.bed}
                    </strong>
                    <span>
                      {o.patientName} · {o.mealTitle}
                    </span>
                    <em>{o.dietSheetId}</em>
                  </button>
                </li>
              ))
            )}
          </ul>

          <h3 style={{ marginTop: '1.5rem' }}>{t('server_all')}</h3>
          <ul className="trolley-list dim">
            {orders.slice(0, 8).map((o) => (
              <li key={o.dietSheetId}>
                <button type="button" onClick={() => openSheet(o.dietSheetId)}>
                  <strong>
                    Bed {o.bed} {o.served ? '✓' : ''}
                  </strong>
                  <span>{o.patientName}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel main-panel">
          {active ? (
            <>
              <DietSheetView order={active} showQr={false} />
              <h3>{t('server_checklist')}</h3>
              <ul className="serve-check">
                {(active.items || []).map((it) => {
                  const key = it.id || it.name
                  return (
                    <li key={key}>
                      <label>
                        <input
                          type="checkbox"
                          checked={!!checked[key]}
                          onChange={() => toggleItem(key)}
                        />
                        <span>
                          {it.name} — <strong>{it.grams} g</strong>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              <div className="cta-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={active.served || !allChecked}
                  onClick={onServe}
                >
                  {active.served ? t('server_already') : t('server_mark')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={active.served}
                  onClick={() => {
                    flagWrongBed(active.dietSheetId, 'Wrong bed')
                    setActiveId(null)
                  }}
                >
                  {t('server_wrong_bed')}
                </button>
              </div>
              {!allChecked && !active.served ? (
                <p className="muted">{t('server_check_hint')}</p>
              ) : null}
            </>
          ) : (
            <div className="empty-serve">
              <h3>{t('server_pick')}</h3>
              <p className="muted">{t('server_pick_hint')}</p>
              <p className="demo-hint">
                Demo sheet: <code>sheet-demo-oral</code> (Ward 3A · Bed 07)
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
