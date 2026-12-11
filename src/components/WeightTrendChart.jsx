import { useMemo, useState } from 'react'
import {
  formatShortDate,
  normalizeWeightHistory,
  summarizeWeightTrend,
} from '../data/weightTrend'
import { useI18n } from '../i18n/I18nContext'

export default function WeightTrendChart({
  patient,
  onRecordWeight,
  showRecord = false,
  onApplyTargets,
}) {
  const { t } = useI18n()
  const history = useMemo(() => normalizeWeightHistory(patient), [patient])
  const summary = useMemo(
    () => summarizeWeightTrend(history, patient?.heightCm),
    [history, patient?.heightCm],
  )
  const [newKg, setNewKg] = useState(String(summary.latestKg ?? patient?.weightKg ?? ''))

  const chart = useMemo(() => {
    const w = 320
    const h = 128
    const pad = { t: 14, r: 12, b: 24, l: 34 }
    const innerW = w - pad.l - pad.r
    const innerH = h - pad.t - pad.b
    const kgs = history.map((p) => p.kg)
    const min = Math.min(...kgs) - 0.6
    const max = Math.max(...kgs) + 0.6
    const span = Math.max(0.8, max - min)
    const xAt = (i) => pad.l + (history.length <= 1 ? innerW / 2 : (i / (history.length - 1)) * innerW)
    const yAt = (kg) => pad.t + ((max - kg) / span) * innerH
    const points = history.map((p, i) => ({ ...p, x: xAt(i), y: yAt(p.kg) }))
    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    const area =
      points.length > 1
        ? `${path} L${points[points.length - 1].x},${pad.t + innerH} L${points[0].x},${pad.t + innerH} Z`
        : ''
    const yTicks = [min + span * 0.15, min + span * 0.5, max - span * 0.1].map((v) =>
      Number(v.toFixed(1)),
    )
    return { w, h, pad, points, path, area, yTicks, yAt, min, max }
  }, [history])

  const dirClass =
    summary.direction === 'down'
      ? 'weight-dir-down'
      : summary.direction === 'up'
        ? 'weight-dir-up'
        : 'weight-dir-flat'

  return (
    <section className="weight-trend-card" aria-label={t('weight_trend')}>
      <header className="weight-trend-head">
        <div>
          <p className="eyebrow">{t('weight_trend')}</p>
          <h3>
            {summary.latestKg != null ? `${summary.latestKg} kg` : '—'}
            {summary.bmi != null ? <span className="weight-bmi">BMI {summary.bmi}</span> : null}
          </h3>
        </div>
        <div className={`weight-delta ${dirClass}`}>
          {summary.deltaKg > 0 ? '+' : ''}
          {summary.deltaKg} kg
          <span>
            {summary.firstDate && summary.lastDate
              ? `${formatShortDate(summary.firstDate)}–${formatShortDate(summary.lastDate)}`
              : ''}
          </span>
        </div>
      </header>

      <svg
        className="weight-trend-svg"
        viewBox={`0 0 ${chart.w} ${chart.h}`}
        role="img"
        aria-label={`Weight from ${summary.firstDate} to ${summary.lastDate}`}
      >
        {chart.yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={chart.pad.l}
              x2={chart.w - chart.pad.r}
              y1={chart.yAt(tick)}
              y2={chart.yAt(tick)}
              className="weight-grid"
            />
            <text x={4} y={chart.yAt(tick) + 3} className="weight-axis">
              {tick}
            </text>
          </g>
        ))}
        {chart.area ? <path d={chart.area} className="weight-area" /> : null}
        <path d={chart.path} className="weight-line" fill="none" />
        {chart.points.map((p) => (
          <g key={p.date}>
            <circle cx={p.x} cy={p.y} r="3.2" className="weight-dot" />
            <title>
              {p.date}: {p.kg} kg
            </title>
          </g>
        ))}
        {chart.points.length ? (
          <>
            <text
              x={chart.points[0].x}
              y={chart.h - 6}
              className="weight-axis weight-x"
              textAnchor="start"
            >
              {formatShortDate(chart.points[0].date)}
            </text>
            <text
              x={chart.points[chart.points.length - 1].x}
              y={chart.h - 6}
              className="weight-axis weight-x"
              textAnchor="end"
            >
              {formatShortDate(chart.points[chart.points.length - 1].date)}
            </text>
          </>
        ) : null}
      </svg>

      <p className="weight-tip">{t(summary.tipKey || 'weight_tip_flat', summary.tipVars)}</p>

      <div className="weight-suggest-row">
        <div className="weight-suggest-chip">
          <span>{t('weight_suggested_kcal')}</span>
          <strong>{summary.suggestedKcal}</strong>
        </div>
        <div className="weight-suggest-chip">
          <span>{t('weight_protein')}</span>
          <strong>{summary.suggestedProteinG} g</strong>
        </div>
        {typeof onApplyTargets === 'function' ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() =>
              onApplyTargets({
                kcal: summary.suggestedKcal,
                proteinG: summary.suggestedProteinG,
              })
            }
          >
            {t('weight_apply')}
          </button>
        ) : null}
      </div>

      {showRecord && typeof onRecordWeight === 'function' ? (
        <form
          className="weight-record-row"
          onSubmit={(e) => {
            e.preventDefault()
            const kg = Number(newKg)
            if (!Number.isFinite(kg) || kg < 20 || kg > 250) return
            onRecordWeight(kg)
            setNewKg(String(kg))
          }}
        >
          <label>
            {t('weight_log')}
            <input
              type="number"
              step="0.1"
              min="20"
              max="250"
              value={newKg}
              onChange={(e) => setNewKg(e.target.value)}
            />
          </label>
          <button type="submit" className="btn btn-primary btn-sm">
            {t('weight_record')}
          </button>
        </form>
      ) : null}
    </section>
  )
}
