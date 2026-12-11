import DietSheetView from '../components/DietSheetView'
import { BrandMarkOnly } from '../components/AppShell'
import { useHospital } from '../hooks/useHospital'

export default function PublicDietSheet({ sheetId }) {
  const { orders } = useHospital()
  const live = orders.find((o) => o.dietSheetId === sheetId)

  return (
    <div className="public-sheet-page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <BrandMarkOnly />
          </div>
          <div>
            <div className="brand-name">
              Nu<span>trix</span>
            </div>
            <div className="brand-tagline">Fuel to heal</div>
            <div className="brand-sub">Case-file meal sheet</div>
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
      <main className="main">
        {live ? (
          <div className="panel">
            <DietSheetView order={live} />
            <p className="muted" style={{ marginTop: '1rem' }}>
              Prototype case-file view for meal verification.
            </p>
          </div>
        ) : (
          <div className="panel">
            <h2>Sheet not found</h2>
            <p className="muted">ID: {sheetId}</p>
          </div>
        )}
      </main>
    </div>
  )
}
