import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useHospital } from '../hooks/useHospital'

export default function NotificationBell() {
  const { user } = useAuth()
  const { notifications, markNotificationRead } = useHospital()
  const [open, setOpen] = useState(false)

  const mine = notifications.filter((n) => n.recipientRole === user?.role)
  const unread = mine.filter((n) => !n.read).length

  return (
    <div className="notif-wrap">
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen((o) => !o)}>
        Alerts {unread > 0 ? `(${unread})` : ''}
      </button>
      {open ? (
        <div className="notif-panel">
          <p className="muted tiny">Simulated in-app notifications</p>
          {mine.length === 0 ? (
            <p className="muted">No alerts</p>
          ) : (
            <ul>
              {mine.slice(0, 12).map((n) => (
                <li key={n.id} className={n.read ? 'read' : ''}>
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id)
                    }}
                  >
                    <strong>{n.type}</strong>
                    <span>{n.message}</span>
                    <em>{n.timeLabel}</em>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
