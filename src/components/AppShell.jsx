import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { usePhase2 } from '../Phase2Context'
import FloatingFoods from './FloatingFoods'
import RoleSwitcher from './RoleSwitcher'

function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 16c0-4 3.2-7 7-7s7 3 7 7"
        stroke="#F4C95F"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="8" r="2.3" fill="#F4C95F" />
      <path d="M7 18h10" stroke="#E8F4F2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function BrandMarkOnly() {
  return <BrandMark />
}

export default function AppShell({ children, subtitle, actions }) {
  const { user, logout } = useAuth()
  const phase2 = usePhase2()
  const role = ROLES[user?.role]
  const roleLabel = role?.label || user?.role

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
              Nu<span>trix</span>
            </div>
            <div className="brand-tagline">Fuel to heal</div>
            {subtitle ? <div className="brand-sub">{subtitle}</div> : null}
          </div>
        </div>

        <div className="topbar-right">
          {actions}
          {typeof phase2?.openPhase2 === 'function' ? (
            <button type="button" className="btn btn-ghost btn-sm phase2-chip" onClick={phase2.openPhase2}>
              Phase 2
            </button>
          ) : null}
          {user ? (
            <div className="user-chip">
              <span className={`role-badge role-${user.role}`}>{roleLabel}</span>
              <RoleSwitcher />
              <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
                Logout
              </button>
            </div>
          ) : null}
        </div>
      </header>
      <main className="main">{children}</main>
    </div>
  )
}
