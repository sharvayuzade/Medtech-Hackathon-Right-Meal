import { useMemo } from 'react'
import AppShell from '../components/AppShell'
import { useHospital } from '../hooks/useHospital'
import { WARDS } from '../data/hospital'
import { INFECTIONS, COMORBIDITIES, CANCERS } from '../data/diagnosisDiets'
import { summarizeRules } from '../data/patientQuiz'
import { useI18n } from '../i18n/I18nContext'

const labelMap = Object.fromEntries(
  [...INFECTIONS, ...COMORBIDITIES, ...CANCERS].map((d) => [d.id, d.label]),
)

export default function AdminDashboard({ onOpenClinical }) {
  const { t } = useI18n()
  const { policy, patients, kots, nearMisses, patientCheckIn, setPolicy } = useHospital()

  const kpis = useMemo(() => {
    const traysToday = kots.length
    const reached = kots.filter((k) => k.status === 'reached').length
    const mistakes = kots.filter((k) => k.status === 'mistake').length
    const recalls = kots.filter((k) => k.cascadeAlert && k.status !== 'reached').length
    const compliance = traysToday
      ? Math.round(((traysToday - mistakes) / traysToday) * 100)
      : 100
    return { traysToday, reached, mistakes, recalls, compliance }
  }, [kots])

  const heatmap = useMemo(() => {
    return WARDS.map((ward) => {
      const wardPatients = patients.filter((p) => p.ward === ward)
      const allergenCount = wardPatients.reduce((n, p) => n + (p.allergens?.length || 0), 0)
      const infectionCount = wardPatients.reduce((n, p) => n + (p.infections?.length || 0), 0)
      return { ward, patients: wardPatients.length, allergenCount, infectionCount }
    })
  }, [patients])

  return (
    <AppShell
      subtitle={t('admin_sub')}
      actions={
        <button type="button" className="btn btn-amber btn-sm" onClick={onOpenClinical}>
          {t('admin_open_clinical')}
        </button>
      }
    >
      <section className="panel dash-panel">
        <div className="panel-head">
          <h2>{t('admin_title')}</h2>
          <p>{t('admin_subtext')}</p>
        </div>

        <div className="kpi-strip">
          <div className="kpi">
            <span>{t('admin_trays')}</span>
            <strong>{kpis.traysToday}</strong>
          </div>
          <div className="kpi">
            <span>{t('admin_compliance')}</span>
            <strong>{kpis.compliance}%</strong>
          </div>
          <div className="kpi warn">
            <span>{t('admin_mistakes')}</span>
            <strong>{kpis.mistakes}</strong>
          </div>
          <div className="kpi">
            <span>{t('admin_recalls')}</span>
            <strong>{kpis.recalls}</strong>
          </div>
          <div className="kpi">
            <span>{t('admin_reached')}</span>
            <strong>{kpis.reached}</strong>
          </div>
        </div>

        <div className="admin-grid">
          <div className="side-card">
            <h3>{t('admin_policy')}</h3>
            <div className="field">
              <label>{t('admin_model')}</label>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`chip ${policy.hospitalModel === 'government' ? 'selected' : ''}`}
                  onClick={() => setPolicy({ hospitalModel: 'government' })}
                >
                  {t('admin_govt')}
                </button>
                <button
                  type="button"
                  className={`chip ${policy.hospitalModel === 'private' ? 'selected' : ''}`}
                  onClick={() => setPolicy({ hospitalModel: 'private' })}
                >
                  {t('admin_private')}
                </button>
              </div>
              <p className="hint-inline">
                {policy.hospitalModel === 'government' ? t('admin_govt_hint') : t('admin_private_hint')}
              </p>
            </div>
            <div className="field">
              <label>{t('admin_kitchen')}</label>
              <button
                type="button"
                className={`chip ${policy.vegetarianKitchen ? 'selected' : ''}`}
                onClick={() => setPolicy({ vegetarianKitchen: !policy.vegetarianKitchen })}
              >
                {policy.vegetarianKitchen ? t('admin_veg_on') : t('admin_veg_off')}
              </button>
              <p className="hint-inline">{t('admin_veg_hint')}</p>
            </div>
          </div>

          <div className="side-card">
            <h3>{t('admin_heatmap')}</h3>
            <div className="heat-grid">
              {heatmap.map((h) => {
                const intensity = Math.min(1, (h.allergenCount + h.infectionCount) / 6)
                return (
                  <div
                    key={h.ward}
                    className="heat-cell"
                    style={{ '--intensity': intensity }}
                  >
                    <strong>{h.ward}</strong>
                    <span>
                      {h.patients} · A{h.allergenCount} · I{h.infectionCount}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="side-card table-card">
          <h3>{t('admin_patients')}</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Location</th>
                  <th>Diagnosis</th>
                  <th>Diet</th>
                  <th>Allergies</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => {
                  const dx = [
                    ...(p.infections || []),
                    ...(p.comorbidities || []),
                    ...(p.cancers || []),
                  ]
                    .map((id) => labelMap[id] || id)
                    .join(', ')
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>
                        {p.ward} · {p.bed}
                      </td>
                      <td>{dx || '—'}</td>
                      <td>{p.dietPathway}</td>
                      <td>{(p.allergens || []).join(', ') || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {patientCheckIn ? (
          <div className="side-card checkin-card">
            <h3>{t('admin_checkin')}</h3>
            <p className="meal-desc">
              {t('admin_checkin_from')} · {patientCheckIn.ward} · {patientCheckIn.bed} ·{' '}
              {t(`slot_${patientCheckIn.slot}`)}
            </p>
            <ul className="pass-list">
              {summarizeRules(patientCheckIn, t).map((line) => (
                <li key={line}>✓ {line}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="side-card">
          <h3>{t('admin_audit')}</h3>
          <ul className="audit-list">
            {nearMisses.map((n) => (
              <li key={n.id}>
                <span className={`audit-type ${n.type}`}>{n.type}</span>
                <div>
                  <strong>{n.detail}</strong>
                  <span>
                    {n.at} · {n.ward}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </AppShell>
  )
}
