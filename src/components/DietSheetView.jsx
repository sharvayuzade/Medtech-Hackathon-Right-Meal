import { useEffect, useState } from 'react'
import { dietSheetUrl, makeQrDataUrl } from '../utils/qr'

export default function DietSheetView({ order, compact = false, showQr = true }) {
  const [qr, setQr] = useState('')

  useEffect(() => {
    if (!order?.dietSheetId || !showQr) return
    let cancelled = false
    makeQrDataUrl(dietSheetUrl(order.dietSheetId)).then((url) => {
      if (!cancelled) setQr(url)
    })
    return () => {
      cancelled = true
    }
  }, [order?.dietSheetId, showQr])

  if (!order) return <p className="muted">No diet sheet.</p>

  return (
    <div className={`diet-sheet ${compact ? 'compact' : ''}`}>
      <div className="diet-sheet-head">
        <div>
          <p className="eyebrow">Diet sheet · {order.dietSheetId}</p>
          <h2>{order.patientName}</h2>
          <p className="sheet-meta">
            ID <strong>{order.hospitalId}</strong> · {order.ward} · Bed {order.bed} ·{' '}
            {order.slot}
          </p>
          <p className="sheet-meta">
            {order.mealTitle} · Texture: <strong>{order.texture}</strong> · Route:{' '}
            <strong>{order.route}</strong>
          </p>
        </div>
        {showQr && qr ? (
          <div className="qr-block">
            <img src={qr} alt={`QR for ${order.dietSheetId}`} />
            <span>Scan at bedside</span>
          </div>
        ) : null}
      </div>

      <table className="portion-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Grams</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {(order.items || []).map((it) => (
            <tr key={it.id || it.name}>
              <td>{it.name}</td>
              <td>
                <strong>{it.grams} g</strong>
              </td>
              <td className="muted">{it.note || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {order.bans?.length ? (
        <div className="ban-chips">
          <span className="eyebrow">Do not serve</span>
          <div className="chip-row">
            {order.bans.map((b) => (
              <span key={b} className="chip danger">
                {b.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {order.notes?.length ? (
        <ul className="sheet-notes">
          {order.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      ) : null}

      <div className="sheet-status">
        {order.served ? (
          <span className="status-pill ok">Served {order.servedAt}</span>
        ) : (
          <span className="status-pill">{order.kitchenStatus}</span>
        )}
      </div>
    </div>
  )
}
