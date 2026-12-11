import { useState } from 'react'
import { ROLES } from '../auth/roles'
import { useAuth } from '../auth/AuthContext'
import { BrandMarkOnly } from '../components/AppShell'
import { DEMO_DISCLAIMER, ROADMAP_ITEMS } from '../data/roadmap'

const ROLE_COPY = {
  doctor: { title: 'Clinical prescription', desc: 'Diet category + oral intake + route' },
  dietitian: { title: 'Individualized diet', desc: 'Build & approve meal plans' },
  kitchen: { title: 'Meal preparation', desc: 'Tickets & prep status' },
  server: { title: 'QR delivery verify', desc: 'Scan, YES/NO, notify' },
  patient: { title: 'Prefs & feedback', desc: 'Preferences + post-meal feedback' },
}

export default function Login() {
  const { loginWithRole, loginWithEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const onEmail = (e) => {
    e.preventDefault()
    if (!loginWithEmail(email)) setError('Use doctor@, dietitian@, kitchen@, server@, or patient@rightmeal.demo')
  }

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-brand-row">
          <div className="brand-mark">
            <BrandMarkOnly />
          </div>
          <span className="login-brand-text">
            Right<span>Meal</span>
          </span>
        </div>
        <h1>
          Hospital nutrition
          <br />
          <em>coordination</em>
        </h1>
      </section>

      <aside className="login-panel">
        <h2>Sign in by role</h2>
        <p className="demo-disclaimer">{DEMO_DISCLAIMER}</p>
        <p className="muted">One-click demo accounts</p>
        <div className="role-grid">
          {Object.values(ROLES).map((role) => {
            const copy = ROLE_COPY[role.id]
            return (
              <button
                key={role.id}
                type="button"
                className={`role-card role-${role.id}`}
                onClick={() => loginWithRole(role.id)}
              >
                <span className="role-card-label">{role.label}</span>
                <strong>{copy.title}</strong>
                <span>{copy.desc}</span>
                <span className="role-email">{role.email}</span>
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
              placeholder="doctor@rightmeal.demo"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Enter
            </button>
          </div>
          {error ? <p className="form-error">{error}</p> : null}
        </form>

        <details className="login-roadmap">
          <summary>Product roadmap (auth, EHR, pilot…)</summary>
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
