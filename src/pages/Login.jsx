import { useState } from 'react'
import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { BrandMarkOnly } from '../components/AppShell'
import FoodFactsSlideshow from '../components/FoodFactsSlideshow'
import { LanguageToggle, useI18n } from '../i18n/I18nContext'

const LOGIN_ROLE_ORDER = ['patient', 'doctor', 'dietitian', 'kitchen', 'server']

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
          <path d="M12 4v16M8.5 8.5h7" />
          <rect x="7" y="11.5" width="10" height="8.5" rx="1.5" />
        </svg>
      )
    case 'dietitian':
      return (
        <svg {...common}>
          <path d="M8 4h8l1.5 4.5H6.5L8 4z" />
          <path d="M7 8.5h10v2.2c0 2.8-2.2 5-5 5s-5-2.2-5-5V8.5z" />
          <path d="M12 15.7V20" />
        </svg>
      )
    case 'kitchen':
      return (
        <svg {...common}>
          <path d="M7 4v7.5a2.5 2.5 0 0 0 5 0V4" />
          <path d="M9.5 4v4M12 4v4" />
          <path d="M16 4v16" />
          <path d="M16 8h2.5a1.5 1.5 0 0 1 0 3H16" />
        </svg>
      )
    case 'server':
      return (
        <svg {...common}>
          <rect x="5" y="5" width="14" height="14" rx="2" />
          <path d="M8 12h8M12 8v8" />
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

  const onEmail = (e) => {
    e.preventDefault()
    if (!loginWithEmail(email)) setError(t('login_error'))
  }

  return (
    <div className="login-page login-page-v2">
      <div className="login-top">
        <LanguageToggle compact />
      </div>

      {/* Layer 1 — brand */}
      <header className="login-layer login-layer-brand">
        <div className="login-brand-block">
          <div className="brand-mark login-brand-mark">
            <BrandMarkOnly />
          </div>
          <div>
            <h1 className="login-brand-title">
              Nu<span>trix</span>
            </h1>
            <p className="login-brand-tag">{t('tagline')}</p>
          </div>
        </div>
        <p className="login-brand-lede">{t('login_lede')}</p>
      </header>

      {/* Layer 2 — floating role bubbles */}
      <section className="login-layer login-layer-roles" aria-label={t('login_choose')}>
        <p className="login-roles-kicker">{t('login_choose')}</p>
        <div className="login-role-bubbles" role="list">
          {LOGIN_ROLE_ORDER.map((id, index) => {
            const role = ROLES[id]
            if (!role) return null
            return (
              <button
                key={role.id}
                type="button"
                role="listitem"
                className={`login-role-bubble role-${role.id}`}
                style={{ '--bubble-i': index }}
                onClick={() => loginWithRole(role.id)}
              >
                <span className="login-role-bubble-icon" aria-hidden="true">
                  <RoleIcon id={role.id} />
                </span>
                <span className="login-role-bubble-label">{t(`role_${role.id}`)}</span>
                <span className="login-role-bubble-desc">{t(`role_${role.id}_title`)}</span>
              </button>
            )
          })}
        </div>

        <form className="login-email-inline" onSubmit={onEmail}>
          <label htmlFor="demo-email" className="sr-only">
            {t('login_email')}
          </label>
          <input
            id="demo-email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            placeholder="patient@rightmeal.demo"
          />
          <button type="submit" className="btn btn-primary btn-sm">
            {t('enter')}
          </button>
          {error ? <p className="form-error login-email-error">{error}</p> : null}
        </form>
      </section>

      {/* Layer 3 — food facts slideshow */}
      <div className="login-layer login-layer-facts">
        <FoodFactsSlideshow />
      </div>
    </div>
  )
}
