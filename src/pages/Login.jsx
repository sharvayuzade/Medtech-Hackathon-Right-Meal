import { useState } from 'react'
import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { BrandMarkOnly } from '../components/AppShell'
import { ROADMAP_ITEMS } from '../data/roadmap'

const ROLE_COPY = {
  patient: { title: 'Prefs & feedback', desc: 'Taste check-in + post-meal feedback', accent: 'patient' },
  doctor: { title: 'Clinical prescription', desc: 'Diet category, oral intake & route', accent: 'doctor' },
  dietitian: { title: 'Individualized diet', desc: 'Build & approve meal plans', accent: 'dietitian' },
  kitchen: { title: 'Meal preparation', desc: 'Tickets, prep status & shortages', accent: 'kitchen' },
  server: { title: 'QR delivery verify', desc: 'Scan bedside QR · YES / NO', accent: 'server' },
}

/** Patient first on the sign-in board */
const LOGIN_ROLE_ORDER = ['patient', 'doctor', 'dietitian', 'kitchen', 'server']

const ROLE_GLYPH = {
  patient: 'P',
  doctor: 'D',
  dietitian: 'N',
  kitchen: 'K',
  server: 'S',
}

export default function Login() {
  const { loginWithRole, loginWithEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const onEmail = (e) => {
    e.preventDefault()
    if (!loginWithEmail(email))
      setError('Use doctor@, dietitian@, kitchen@, server@, or patient@rightmeal.demo')
  }

  return (
    <div className="login-page">
      <div className="login-atmosphere" aria-hidden="true">
        <span className="login-orb login-orb-1" />
        <span className="login-orb login-orb-2" />
        <span className="login-orb login-orb-3" />
        <span className="login-grid-fade" />
      </div>

      <section className="login-hero">
        <div className="login-brand-row">
          <div className="brand-mark login-brand-mark">
            <BrandMarkOnly />
          </div>
          <span className="login-brand-text">
            Right<span>Meal</span>
          </span>
        </div>
        <p className="login-eyebrow">Ward nutrition loop</p>
        <h1>
          The right tray
          <br />
          <em>every bed</em>
        </h1>
        <p className="login-lede">
          Doctor → Dietitian → Kitchen → Server → Patient. Pick a role and step into the demo.
        </p>
        <ul className="login-flow-pills" aria-hidden="true">
          <li>Prescribe</li>
          <li>Plan</li>
          <li>Prep</li>
          <li>Serve</li>
          <li>Feedback</li>
        </ul>
      </section>

      <aside className="login-panel">
        <div className="login-panel-head">
          <h2>Sign in by role</h2>
          <p className="muted">One tap · demo accounts</p>
        </div>

        <div className="role-grid">
          {LOGIN_ROLE_ORDER.map((id, index) => {
            const role = ROLES[id]
            const copy = ROLE_COPY[id]
            if (!role || !copy) return null
            return (
              <button
                key={role.id}
                type="button"
                className={`role-card role-${role.id}${index === 0 ? ' role-card-featured' : ''}`}
                onClick={() => loginWithRole(role.id)}
                style={{ '--role-i': index }}
              >
                <span className="role-card-glyph" aria-hidden="true">
                  {ROLE_GLYPH[role.id]}
                </span>
                <span className="role-card-body">
                  <span className="role-card-label">{role.label}</span>
                  <strong>{copy.title}</strong>
                  <span className="role-card-desc">{copy.desc}</span>
                </span>
                <span className="role-card-go" aria-hidden="true">
                  →
                </span>
              </button>
            )
          })}
        </div>

        <form className="login-email-form" onSubmit={onEmail}>
          <label htmlFor="demo-email">Or enter demo email</label>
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
              Enter
            </button>
          </div>
          {error ? <p className="form-error">{error}</p> : null}
        </form>

        <details className="login-roadmap">
          <summary>Product roadmap</summary>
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
