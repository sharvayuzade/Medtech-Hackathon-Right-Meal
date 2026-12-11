import { useState } from 'react'
import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { BrandMarkOnly } from '../components/AppShell'
import FloatingFoods from '../components/FloatingFoods'
import { ROADMAP_ITEMS } from '../data/roadmap'
import { LanguageToggle, useI18n } from '../i18n/I18nContext'

/** Patient first on the sign-in board */
const LOGIN_ROLE_ORDER = ['patient', 'doctor', 'dietitian', 'kitchen', 'server']

function RoleIcon({ id }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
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
    <div className="login-page">
      <div className="login-top">
        <LanguageToggle compact />
      </div>

      <div className="login-atmosphere" aria-hidden="true">
        <span className="login-orb login-orb-1" />
        <span className="login-orb login-orb-2" />
        <span className="login-orb login-orb-3" />
        <span className="login-grid-fade" />
      </div>

      <section className="login-hero">
        <FloatingFoods variant="login" />
        <div className="login-hero-content">
          <div className="login-brand-row">
            <div className="brand-mark login-brand-mark">
              <BrandMarkOnly />
            </div>
            <span className="login-brand-text">
              Nu<span>trix</span>
            </span>
          </div>
          <p className="brand-tagline login-brand-tagline">{t('tagline')}</p>
          <p className="login-eyebrow">{t('login_eyebrow')}</p>
          <h1>
            {t('login_title_1')}
            <br />
            <em>{t('login_title_2')}</em>
          </h1>
          <p className="login-lede">{t('login_lede')}</p>
          <ul className="login-flow-pills" aria-hidden="true">
            <li>{t('login_flow_prescribe')}</li>
            <li>{t('login_flow_plan')}</li>
            <li>{t('login_flow_prep')}</li>
            <li>{t('login_flow_serve')}</li>
            <li>{t('login_flow_feedback')}</li>
          </ul>
        </div>
      </section>

      <aside className="login-panel">
        <div className="login-panel-head">
          <p className="login-panel-kicker">{t('login_kicker')}</p>
          <h2>{t('login_choose')}</h2>
          <p className="muted">{t('login_choose_sub')}</p>
        </div>

        <div className="role-grid" role="list">
          {LOGIN_ROLE_ORDER.map((id, index) => {
            const role = ROLES[id]
            if (!role) return null
            const featured = index === 0
            return (
              <button
                key={role.id}
                type="button"
                role="listitem"
                className={`role-card role-${role.id}${featured ? ' role-card-featured' : ''}`}
                onClick={() => loginWithRole(role.id)}
                style={{ '--role-i': index }}
              >
                <span className="role-card-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="role-card-icon" aria-hidden="true">
                  <RoleIcon id={role.id} />
                </span>
                <span className="role-card-body">
                  <span className="role-card-label">{t(`role_${role.id}`)}</span>
                  <strong>{t(`role_${role.id}_title`)}</strong>
                  <span className="role-card-desc">{t(`role_${role.id}_desc`)}</span>
                </span>
                <span className="role-card-go" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            )
          })}
        </div>

        <form className="login-email-form" onSubmit={onEmail}>
          <label htmlFor="demo-email">{t('login_email')}</label>
          <div className="login-email-row">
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
          </div>
          {error ? <p className="form-error">{error}</p> : null}
        </form>

        <details className="login-roadmap">
          <summary>{t('login_roadmap')}</summary>
          <ul>
            {ROADMAP_ITEMS.map((item) => (
              <li key={item.id}>
                <strong>
                  [{item.phase}] {item.title}
                </strong>
                <span className="muted tiny"> — {item.detail}</span>
              </li>
            ))}
          </ul>
        </details>
      </aside>
    </div>
  )
}
