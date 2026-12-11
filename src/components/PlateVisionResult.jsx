import { formatVisionMacros } from '../data/plateVision'

export default function PlateVisionResult({ analysis, compact = false }) {
  if (!analysis) return null
  const eaten = analysis.totalsEaten
  const left = analysis.totalsLeft

  return (
    <div className={`plate-vision-result${compact ? ' compact' : ''}`}>
      <p className="plate-vision-summary">
        <strong>AI plate scan</strong>
        {analysis.confidence != null ? (
          <span className="muted tiny"> · conf {Math.round(analysis.confidence * 100)}%</span>
        ) : null}
      </p>
      {analysis.summary ? <p className="muted tiny">{analysis.summary}</p> : null}
      {eaten ? (
        <p className="plate-vision-macros">
          <span>Eaten</span> {formatVisionMacros(eaten)}
        </p>
      ) : null}
      {left ? (
        <p className="plate-vision-macros left">
          <span>Left on plate</span> {formatVisionMacros(left)}
        </p>
      ) : null}
      {!compact && Array.isArray(analysis.items) && analysis.items.length ? (
        <ul className="plate-vision-items">
          {analysis.items.slice(0, 8).map((it, idx) => (
            <li key={`${it.name}-${idx}`}>
              <strong>{it.name}</strong>
              <span className="muted tiny">
                {' '}
                left ~{Math.round(it.leftoverGramsEst || 0)} g · eaten ~{Math.round(it.eatenGramsEst || 0)} g
                {it.kcal != null ? ` · ${Math.round(it.kcal)} kcal` : ''}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {analysis.notes ? <p className="muted tiny">{analysis.notes}</p> : null}
    </div>
  )
}
