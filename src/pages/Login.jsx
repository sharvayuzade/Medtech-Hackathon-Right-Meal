import { useState } from 'react'
import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { BrandMarkOnly } from '../components/AppShell'
import FloatingFoods from '../components/FloatingFoods'
import FoodFactsSlideshow from '../components/FoodFactsSlideshow'
import LoginFoodBackdrop from '../components/LoginFoodBackdrop'
import { LanguageToggle, useI18n } from '../i18n/I18nContext'

const LOGIN_ROLE_ORDER = ['patient', 'doctor', 'dietitian', 'kitchen', 'server']
const FLOW_ROLES = ['doctor', 'dietitian', 'kitchen', 'server', 'patient']

function RoleIcon({ id }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (id) {
    case 'patient':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5.5 19.2c1.4-3.2 3.6-4.8 6.5-4.8s5.1 1.6 6.5 4.8" />
        </svg>
      )
    case 'doctor':
      return (
        <svg {...common}>
          <path d="M8.5 4.5h2.2v3.2H8.5zM13.3 4.5h2.2v3.2h-2.2z" />
          <path d="M6.5 7.7h11" />
          <path d="M7.2 7.7v8.6a2.2 2.2 0 0 0 2.2 2.2h5.2a2.2 2.2 0 0 0 2.2-2.2V7.7" />
          <path d="M12 11.2v4.2M10 13.3h4" />
        </svg>
      )
    case 'dietitian':
      return (
        <svg {...common}>
          <path d="M12 20.5c4.2-2.2 6.5-5.4 6.5-9.2 0-2.4-1.4-3.8-3.2-3.8-1.2 0-2.2.6-3.3 1.8-1.1-1.2-2.1-1.8-3.3-1.8-1.8 0-3.2 1.4-3.2 3.8 0 3.8 2.3 7 6.5 9.2z" />
          <path d="M12 9.3V6.8" />
        </svg>
      )
    case 'kitchen':
      return (
        <svg {...common}>
          <path d="M7 10.5c0-2.8 1.8-5 4-5.5.4 1.6 1.2 2.4 2.4 2.4S15.4 6.6 15.8 5c2.2.5 4 2.7 4 5.5v1H7v-1z" />
          <path d="M8 11.5h8v7.2a1.8 1.8 0 0 1-1.8 1.8H9.8A1.8 1.8 0 0 1 8 18.7v-7.2z" />
        </svg>
      )
    case 'server':
      return (
        <svg {...common}>
          <path d="M5 14.5h14" />
          <path d="M6.2 14.5c.4-3.4 2.8-5.5 5.8-5.5s5.4 2.1 5.8 5.5" />
          <path d="M12 5.5v3.5" />
          <path d="M4.5 17h15" />
          <path d="M6 17v1.8a1.2 1.2 0 0 0 1.2 1.2h9.6a1.2 1.2 0 0 0 1.2-1.2V17" />
        </svg>
      )
    default:
      return null
  }
}

export default function Login() {
  const { loginWithRole, loginWithEmail } = useAuth()
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [selected, setSelected] = useState('patient')

  const enterStation = () => {
    if (email.trim()) {
      if (!loginWithEmail(email)) setError(t('login_error'))
      return
    }
    if (selected) loginWithRole(selected)
  }

  const onEmail = (e) => {
    e.preventDefault()
    enterStation()
  }

  return (
    <div className="login-page login-page-v2">
      <div className="login-atmosphere" aria-hidden="true">
        <LoginFoodBackdrop />
        <FloatingFoods variant="login" />
        <span className="login-blob login-blob-tl" />
        <span className="login-blob login-blob-br" />
        <span className="login-plus-field" />
      </div>

      <div className="login-top">
        <LanguageToggle compact />
      </div>

      <header className="login-layer login-layer-brand">
        <div className="login-brand-block">
          <div className="brand-mark login-brand-mark">
            <BrandMarkOnly />
          </div>
          <div>
            <h1 className="login-brand-title">
              Nutri<span className="login-brand-x">x</span>
            </h1>
            <p className="login-brand-tag">— {t('tagline')} —</p>
          </div>
        </div>

        <nav className="login-flow" aria-label={t('login_eyebrow')}>
          {FLOW_ROLES.map((id, i) => (
            <span key={id} className="login-flow-item">
              {i > 0 ? <span className="login-flow-arrow" aria-hidden="true">→</span> : null}
              <span>{t(`role_${id}`)}</span>
            </span>
          ))}
        </nav>
      </header>

      <section className="login-layer login-layer-roles" aria-label={t('login_choose')}>
        <p className="login-roles-kicker">{t('login_choose')}</p>
        <div className="login-role-cards" role="list">
          {LOGIN_ROLE_ORDER.map((id) => {
            const role = ROLES[id]
            if (!role) return null
            const isActive = selected === role.id
            return (
              <button
                key={role.id}
                type="button"
                role="listitem"
                className={`login-role-card role-${role.id}${isActive ? ' is-selected' : ''}`}
                aria-pressed={isActive}
                onClick={() => {
                  setSelected(role.id)
                  setError('')
                }}
                onDoubleClick={() => loginWithRole(role.id)}
              >
                {isActive ? (
                  <span className="login-role-check" aria-hidden="true">
                    ✓
                  </span>
                ) : null}
                <span className="login-role-card-icon" aria-hidden="true">
                  <RoleIcon id={role.id} />
                </span>
                <span className="login-role-card-label">{t(`role_${role.id}`)}</span>
                <span className="login-role-card-desc">{t(`role_${role.id}_title`)}</span>
              </button>
            )
          })}
        </div>

        <form className="login-email-inline" onSubmit={onEmail}>
          <label htmlFor="demo-email" className="sr-only">
            {t('login_email')}
          </label>
          <span className="login-email-shell">
            <span className="login-email-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                <rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </span>
            <input
              id="demo-email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              placeholder="patient@rightmeal.demo"
            />
          </span>
          <button type="submit" className="btn btn-primary login-enter-btn">
            {t('enter')}
            <span aria-hidden="true">→</span>
          </button>
          {error ? <p className="form-error login-email-error">{error}</p> : null}
        </form>
      </section>

      <div className="login-layer login-layer-facts">
        <FoodFactsSlideshow />
      </div>
    </div>
  )
}
