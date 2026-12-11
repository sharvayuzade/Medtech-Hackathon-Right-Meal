import { BrandMarkOnly } from '../src/components/AppShell'
import { DEMO_SERVING as s } from './servingData'
import './demo-test.css'

/** One-page demo tray card. Open via #demo-test */
export default function DemoServingBoard() {
  return (
    <div className="demo-test-page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <BrandMarkOnly />
          </div>
          <div>
            <div className="brand-name">
              Nutri<span>x</span>
            </div>
            <div className="brand-tagline">Fuel to heal</div>
            <div className="brand-sub">Demo · current tray</div>
          </div>
        </div>
        <div className="topbar-right">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              window.location.hash = ''
            }}
          >
            Back
          </button>
        </div>
      </header>

      <main className="main demo-test-main">
        <article className="panel demo-serving-card">
          <p className="eyebrow">Serving now · {s.mealSlot}</p>
          <h1>{s.patientName}</h1>

          <dl className="demo-serving-meta">
            <div>
              <dt>Bed no</dt>
              <dd className="meta-big">{s.bed}</dd>
            </div>
            <div>
              <dt>Ward no</dt>
              <dd className="meta-big">{s.ward}</dd>
            </div>
            <div className="demo-serving-dabba">
              <dt>Dabba no</dt>
              <dd className="meta-dabba">{s.dabbaNumber}</dd>
            </div>
            <div className="demo-serving-dx">
              <dt>Diagnosis</dt>
              <dd>{s.diagnosis}</dd>
            </div>
          </dl>

          <p className="sheet-meta">
            {s.dietCategory} · {s.servedAt}
          </p>

          <table className="portion-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Portion</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {s.food.map((item) => (
                <tr key={item.name}>
                  <td>{item.name}</td>
                  <td>
                    <strong>{item.grams} g</strong>
                  </td>
                  <td className="muted">{item.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      </main>
    </div>
  )
}
