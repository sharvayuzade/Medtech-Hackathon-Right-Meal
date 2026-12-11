import DietSheetView from '../components/DietSheetView'
import { BrandMarkOnly } from '../components/AppShell'
import { LanguageToggle, useI18n } from '../i18n/I18nContext'
import { useHospital } from '../hooks/useHospital'

export default function PublicDietSheet({ sheetId }) {
  const { t } = useI18n()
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
              Right<span>Meal</span>
            </div>
            <div className="brand-sub">{t('sheet_public_sub')}</div>
          </div>
        </div>
        <div className="topbar-right">
          <LanguageToggle compact />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              window.location.hash = ''
            }}
          >
            {t('back')}
          </button>
        </div>
      </header>
      <main className="main">
        {live ? (
          <div className="panel">
            <DietSheetView order={live} />
            <p className="muted" style={{ marginTop: '1rem' }}>
              {t('sheet_public_hint')}
            </p>
          </div>
        ) : (
          <div className="panel">
            <h2>{t('server_not_found')}</h2>
            <p className="muted">ID: {sheetId}</p>
          </div>
        )}
      </main>
    </div>
  )
}
