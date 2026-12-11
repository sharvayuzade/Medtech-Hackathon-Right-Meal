import { useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import { useHospital } from '../hooks/useHospital'
import { KOT_STATUSES, MISTAKE_REASONS } from '../data/hospital'
import { useI18n } from '../i18n/I18nContext'

const FLOW = ['queued', 'prepping', 'ready', 'dispatched', 'reached']
const STATUS_KEY = {
  queued: 'logistics_queued',
  prepping: 'logistics_prepping',
  ready: 'logistics_ready',
  dispatched: 'logistics_dispatched',
  reached: 'logistics_reached',
}
const SLOT_IDS = ['all', 'breakfast', 'lunch', 'dinner', 'snack']

function nextStatus(current) {
  const i = FLOW.indexOf(current)
  if (i < 0 || i >= FLOW.length - 1) return null
  return FLOW[i + 1]
}

export default function LogisticsDashboard() {
  const { t } = useI18n()
  const { kots, updateKot, flagMistake } = useHospital()
  const [slot, setSlot] = useState('lunch')
  const [otpModal, setOtpModal] = useState(null)
  const [otpInput, setOtpInput] = useState('')
  const [otpError, setOtpError] = useState('')
  const [mistakeModal, setMistakeModal] = useState(null)

  const filtered = useMemo(
    () => kots.filter((k) => k.slot === slot || slot === 'all'),
    [kots, slot],
  )

  const columns = KOT_STATUSES.filter((s) => s.id !== 'mistake')
  const mistakes = filtered.filter((k) => k.status === 'mistake')

  const advance = (kot) => {
    const next = nextStatus(kot.status)
    if (!next) return
    if (next === 'reached') {
      setOtpModal(kot)
      setOtpInput('')
      setOtpError('')
      return
    }
    updateKot(kot.id, { status: next })
  }

  const confirmOtp = () => {
    if (!otpModal) return
    if (otpInput.trim() !== otpModal.otp) {
      setOtpError(`OTP: ${otpModal.otp}`)
      return
    }
    updateKot(otpModal.id, { status: 'reached', cascadeAlert: false, mistake: null })
    setOtpModal(null)
  }

  return (
    <AppShell subtitle={t('logistics_sub')}>
      <section className="panel dash-panel">
        <div className="panel-head">
          <h2>{t('logistics_title')}</h2>
          <p>{t('logistics_subtext')}</p>
        </div>

        <div className="quiet-slots logistics-slots">
          {SLOT_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={`quiet-slot ${slot === id ? 'selected' : ''}`}
              onClick={() => setSlot(id)}
            >
              {t(`slot_${id}`)}
            </button>
          ))}
        </div>

        {filtered.some((k) => k.cascadeAlert) ? (
          <div className="cascade-banner">{t('logistics_cascade')}</div>
        ) : null}

        <div className="kanban">
          {columns.map((col) => {
            const items = filtered.filter((k) => k.status === col.id)
            return (
              <div key={col.id} className="kanban-col">
                <header>
                  <h3>{t(STATUS_KEY[col.id] || col.label)}</h3>
                  <span>{items.length}</span>
                </header>
                <div className="kanban-list">
                  {items.map((kot) => {
                    const nxt = nextStatus(kot.status)
                    return (
                      <article
                        key={kot.id}
                        className={`kot-card ${kot.cascadeAlert ? 'alert' : ''}`}
                      >
                        <strong>{kot.mealName}</strong>
                        <p>
                          {kot.patientName} · {kot.ward} · {kot.bed}
                        </p>
                        <div className="nutrient-row">
                          {kot.dietTags?.slice(0, 3).map((tag) => (
                            <span key={tag} className="nutrient-pill">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="kot-actions">
                          {nxt ? (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => advance(kot)}
                            >
                              {nxt === 'reached'
                                ? t('logistics_otp')
                                : `${t('logistics_mark')} ${t(STATUS_KEY[nxt])}`}
                            </button>
                          ) : null}
                          {kot.status !== 'reached' ? (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setMistakeModal(kot)}
                            >
                              {t('logistics_flag')}
                            </button>
                          ) : null}
                        </div>
                      </article>
                    )
                  })}
                  {!items.length ? <p className="empty-col">{t('logistics_empty')}</p> : null}
                </div>
              </div>
            )
          })}
        </div>

        {mistakes.length ? (
          <div className="side-card" style={{ marginTop: '1.25rem' }}>
            <h3>{t('logistics_mistakes')}</h3>
            <div className="blocked-grid">
              {mistakes.map((k) => (
                <div key={k.id} className="blocked-item">
                  <strong>{k.mealName}</strong>
                  <span>
                    {k.patientName} ·{' '}
                    {MISTAKE_REASONS.find((m) => m.id === k.mistake)?.label || k.mistake}
                  </span>
                  <button
                    type="button"
                    className="btn btn-amber btn-sm"
                    style={{ marginTop: '0.5rem' }}
                    onClick={() =>
                      updateKot(k.id, { status: 'queued', mistake: null, cascadeAlert: true })
                    }
                  >
                    {t('logistics_requeue')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {otpModal ? (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <h2>{t('logistics_otp_title')}</h2>
            <p className="meal-desc">
              {otpModal.ward} · {otpModal.bed} · {otpModal.patientName}
            </p>
            <div className="field">
              <label htmlFor="otp">{t('logistics_otp_label')}</label>
              <input
                id="otp"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="****"
                maxLength={4}
                inputMode="numeric"
              />
            </div>
            {otpError ? <p className="form-error">{otpError}</p> : null}
            <div className="footer-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setOtpModal(null)}>
                {t('logistics_cancel')}
              </button>
              <button type="button" className="btn btn-primary" onClick={confirmOtp}>
                {t('logistics_confirm')}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {mistakeModal ? (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <h2>{t('logistics_mistake_title')}</h2>
            <p className="meal-desc">
              {mistakeModal.mealName} → {mistakeModal.patientName}
            </p>
            <div className="chip-grid">
              {MISTAKE_REASONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="chip warn"
                  onClick={() => {
                    flagMistake(mistakeModal.id, r.id)
                    setMistakeModal(null)
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="footer-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setMistakeModal(null)}>
                {t('logistics_cancel')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  )
}
