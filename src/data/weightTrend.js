/** Ward weight trend helpers for Doctor / Dietitian calorie decisions. */

function isoDaysAgo(n, from = new Date()) {
  const d = new Date(from)
  d.setHours(8, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

/**
 * Build a short admission weight series ending at current weightKg.
 * Pattern varies by diagnosis so charts look clinically distinct.
 */
export function buildSeedWeightHistory(patient, days = 10) {
  const end = Number(patient.weightKg) || 60
  const dx = String(patient.diagnosis || '').toLowerCase()
  let start = end
  if (/ckd|cirrhosis|pneumonia|frailty|stroke/.test(dx)) start = end + 2.4
  else if (/diabetes|obesity|acs|nstemi|cardiac/.test(dx)) start = end + 1.6
  else if (/injury|orif|appendectomy|recovery/.test(dx)) start = end - 1.8
  else if (/gastritis/.test(dx)) start = end + 0.8
  else start = end + 1.2

  const points = []
  for (let i = days - 1; i >= 0; i -= 1) {
    const t = (days - 1 - i) / Math.max(1, days - 1)
    const wobble = Math.sin(i * 1.7) * 0.18
    const kg = Number((start + (end - start) * t + wobble).toFixed(1))
    points.push({ date: isoDaysAgo(i), kg })
  }
  points[points.length - 1] = { date: isoDaysAgo(0), kg: end }
  return points
}

export function normalizeWeightHistory(patient) {
  const hist = Array.isArray(patient?.weightHistory) ? patient.weightHistory : []
  if (hist.length >= 2) {
    return [...hist]
      .filter((p) => p && p.date && Number.isFinite(Number(p.kg)))
      .map((p) => ({ date: String(p.date).slice(0, 10), kg: Number(p.kg) }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }
  return buildSeedWeightHistory(patient || { weightKg: 60 })
}

export function summarizeWeightTrend(history = [], heightCm) {
  const pts = [...history].sort((a, b) => a.date.localeCompare(b.date))
  if (!pts.length) {
    return {
      latestKg: null,
      deltaKg: 0,
      deltaPct: 0,
      direction: 'flat',
      bmi: null,
      suggestedKcal: 1600,
      suggestedProteinG: 60,
      tip: 'No weight readings yet.',
    }
  }
  const first = pts[0]
  const last = pts[pts.length - 1]
  const deltaKg = Number((last.kg - first.kg).toFixed(1))
  const deltaPct = first.kg ? Number(((deltaKg / first.kg) * 100).toFixed(1)) : 0
  const direction = deltaKg <= -0.8 ? 'down' : deltaKg >= 0.8 ? 'up' : 'flat'
  const hM = heightCm ? Number(heightCm) / 100 : null
  const bmi = hM ? Number((last.kg / (hM * hM)).toFixed(1)) : null

  // Simple ward heuristic: ~25–30 kcal/kg; nudge by trend + BMI band
  let perKg = 27
  if (bmi != null && bmi >= 30) perKg = 22
  else if (bmi != null && bmi < 18.5) perKg = 32
  if (direction === 'down') perKg += 3
  if (direction === 'up' && bmi != null && bmi >= 27) perKg -= 3

  const suggestedKcal = Math.round((last.kg * perKg) / 50) * 50
  const suggestedProteinG = Math.round(last.kg * (bmi != null && bmi < 18.5 ? 1.4 : 1.1))

  let tip = 'Weight stable — hold calorie target near maintenance.'
  if (direction === 'down') {
    tip = `Down ${Math.abs(deltaKg)} kg over series — consider raising kcal / protein to protect lean mass.`
  } else if (direction === 'up') {
    tip =
      bmi != null && bmi >= 27
        ? `Up ${deltaKg} kg — tighten calories if clinically appropriate.`
        : `Up ${deltaKg} kg — review fluid / intake; may still need recovery calories.`
  }

  return {
    latestKg: last.kg,
    deltaKg,
    deltaPct,
    direction,
    bmi,
    suggestedKcal: Math.min(2800, Math.max(1000, suggestedKcal)),
    suggestedProteinG: Math.min(140, Math.max(40, suggestedProteinG)),
    tip,
    firstDate: first.date,
    lastDate: last.date,
  }
}

export function formatShortDate(iso) {
  if (!iso) return ''
  const [, m, d] = String(iso).split('-')
  return `${d}/${m}`
}
