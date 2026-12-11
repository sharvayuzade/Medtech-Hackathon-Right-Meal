import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useHospital } from '../hooks/useHospital'
import { useNavFocus } from '../NavFocusContext'

const TYPE_LABEL = {
  delivered: 'Meal delivered',
  discrepancy: 'Incomplete tray — fulfill',
  fulfillment: 'Kitchen re-prep',
  new_rx: 'New prescription',
  meal_approved: 'Meal approved',
  substitution: 'Kitchen shortage',
  feedback: 'Patient feedback',
  tray_intake: 'Tray intake (ate)',
  malnutrition_alert: 'Malnutrition risk',
  prefs: 'Patient preferences',
  dish_choice: 'Patient dish choice',
  discharge: 'Home diet / discharge',
  ticket_invalidated: 'Ticket invalidated',
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none">
      <path
        d="M12 3a5.5 5.5 0 0 0-5.5 5.5v2.1c0 .7-.2 1.4-.6 2L4.6 15a1.2 1.2 0 0 0 1 1.9h12.8a1.2 1.2 0 0 0 1-1.9l-1.3-2.4c-.4-.6-.6-1.3-.6-2V8.5A5.5 5.5 0 0 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 17.2a2.5 2.5 0 0 0 5 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function NotificationBell() {
  const { user } = useAuth()
  const { notifications, markNotificationRead } = useHospital()
  const { navigateFromNotification } = useNavFocus()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  const mine = notifications.filter((n) => n.recipientRole === user?.role)
  const unread = mine.filter((n) => !n.read).length

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <div className="notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`notif-bell-btn ${unread > 0 ? 'has-unread' : ''}`}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <BellIcon />
        {unread > 0 ? <span className="notif-badge">{unread > 9 ? '9+' : unread}</span> : null}
      </button>
      {open ? (
        <div className="notif-panel">
          <div className="notif-panel-head">
            <strong>Notifications</strong>
            <span className="muted tiny">Tap to open · simulated</span>
          </div>
          {mine.length === 0 ? (
            <p className="muted" style={{ padding: '0.5rem 0' }}>
              No notifications yet. When Server taps YES, Doctor, Dietitian, and Kitchen are alerted
              here.
            </p>
          ) : (
            <ul>
              {mine.slice(0, 16).map((n) => (
                <li key={n.id} className={n.read ? 'read' : ''}>
                  <button
                    type="button"
                    className="notif-go"
                    onClick={() => {
                      markNotificationRead(n.id)
                      navigateFromNotification(n)
                      setOpen(false)
                    }}
                  >
                    <strong>{TYPE_LABEL[n.type] || n.type}</strong>
                    <span>{n.message}</span>
                    <em>
                      {n.timeLabel}
                      {n.simulated ? ' · demo' : ''}
                      {n.meta?.patientId ? ' · open →' : ''}
                    </em>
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
