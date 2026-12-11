import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { usePhase2 } from '../Phase2Context'
import { LanguageToggle, useI18n } from '../i18n/I18nContext'
import FloatingFoods from './FloatingFoods'

function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 4.5c-2.8 2.2-4.2 5.4-3.8 8.6 2.4-1.1 4.6-1.1 7 0 .5-3.2-.8-6.4-3.2-8.6z"
        fill="#1aa89c"
      />
      <path
        d="M9.2 9.2c-2.6 2.6-3.4 6.2-2.2 9.2 2.6-1.6 4.8-1.4 7.2-.2-1.6-3.2-2.2-6.4-5-9z"
        fill="#0e8f86"
      />
      <path
        d="M22.8 9.2c2.6 2.6 3.4 6.2 2.2 9.2-2.6-1.6-4.8-1.4-7.2-.2 1.6-3.2 2.2-6.4 5-9z"
        fill="#6bc4bb"
      />
      <circle cx="16" cy="18.5" r="5.2" fill="#0e8f86" />
      <path d="M16 15.6v5.8M13.1 18.5h5.8" stroke="#fffcf7" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M7.5 26c3.2-2.2 7-3.2 8.5-3.2S21.3 23.8 24.5 26"
        stroke="#c4a35a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function BrandMarkOnly() {
  return <BrandMark />
}

export default function AppShell({ children, subtitle, actions }) {
  const { user, logout } = useAuth()
  const phase2 = usePhase2()
  const { t } = useI18n()
  const role = ROLES[user?.role]
  const roleLabel = user?.role ? t(`role_${user.role}`) : role?.label || user?.role

  return (
    <div className="app-shell">
      <FloatingFoods />
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <BrandMark />
          </div>
          <div>
            <div className="brand-name">
              Nutri<span>x</span>
            </div>
            <div className="brand-tagline">{t('tagline')}</div>
            {subtitle ? <div className="brand-sub">{subtitle}</div> : null}
          </div>
        </div>

        <div className="topbar-right">
          {actions}
          {typeof phase2?.openPhase2 === 'function' ? (
            <button type="button" className="btn btn-ghost btn-sm phase2-chip" onClick={phase2.openPhase2}>
              {t('phase2')}
            </button>
          ) : null}
          {user ? (
            <div className="user-chip">
              <span className={`role-badge role-${user.role}`}>{roleLabel}</span>
              <LanguageToggle compact />
              <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
                {t('logout')}
              </button>
            </div>
          ) : null}
        </div>
      </header>
      <main className="main">{children}</main>
    </div>
  )
}
