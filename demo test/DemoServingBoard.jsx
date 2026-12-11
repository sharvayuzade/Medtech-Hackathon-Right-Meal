import { DEMO_SERVINGS } from './servingData'
import './demo-test.css'

/**
 * Demo / test board: patient identity + food being served now.
 * Open via #demo-test (no login required).
 */
export default function DemoServingBoard() {
  return (
    <div className="demo-test-page">
      <header className="demo-test-header">
        <div>
          <p className="demo-test-eyebrow">Nutrix · demo test</p>
          <h1>Current tray servings</h1>
          <p className="demo-test-sub">
            Patient name, bed, ward, diagnosis, and food on the tray at this meal time.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            window.location.hash = ''
          }}
        >
          Back to app
        </button>
      </header>

      <div className="demo-test-grid">
        {DEMO_SERVINGS.map((s) => (
          <article key={s.id} className="demo-serving-card">
            <div className="demo-serving-id">
              <h2>{s.patientName}</h2>
              <dl className="demo-serving-meta">
                <div>
                  <dt>Bed</dt>
                  <dd>{s.bed}</dd>
                </div>
                <div>
                  <dt>Ward</dt>
                  <dd>{s.ward}</dd>
                </div>
                <div className="demo-serving-dx">
                  <dt>Diagnosis</dt>
                  <dd>{s.diagnosis}</dd>
                </div>
              </dl>
            </div>

            <div className="demo-serving-food">
              <div className="demo-serving-food-head">
                <span className="demo-serving-slot">{s.mealSlot}</span>
                <span className="demo-serving-time">Served · {s.servedAt}</span>
              </div>
              <p className="demo-serving-diet">{s.dietCategory}</p>
              <table className="demo-food-table">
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
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
