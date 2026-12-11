import { useEffect, useId, useRef, useState } from 'react'
import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { useI18n } from '../i18n/I18nContext'

const SWITCH_ORDER = ['patient', 'doctor', 'dietitian', 'kitchen', 'server']

export default function RoleSwitcher() {
  const { user, loginWithRole } = useAuth()
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const switchTo = (roleId) => {
    if (roleId === user?.role) {
      setOpen(false)
      return
    }
    if (window.location.hash) window.location.hash = ''
    loginWithRole(roleId)
    setOpen(false)
  }

  return (
    <div className={`role-switcher${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="btn btn-ghost btn-sm role-switcher-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        {t('switch_role')}
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path
            d="M7 10l5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <div className="role-switcher-menu" id={menuId} role="menu">
          <p className="role-switcher-hint">{t('jump_station')}</p>
          {SWITCH_ORDER.map((id) => {
            const role = ROLES[id]
            if (!role) return null
            const active = user?.role === id
            return (
              <button
                key={id}
                type="button"
                role="menuitem"
                className={`role-switcher-item${active ? ' is-active' : ''}`}
                onClick={() => switchTo(id)}
                disabled={active}
              >
                <span className="role-switcher-item-label">{t(`role_${id}`)}</span>
                <span className="role-switcher-item-desc">{t(`role_${id}_title`)}</span>
                {active ? <span className="role-switcher-now">{t('now')}</span> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
