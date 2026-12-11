import {
  buildPortionRecommendation,
  comorbidityHint,
  DISEASES,
  STAGES,
  ICMR_CAPS,
} from '../data/clinicalRules'

/**
 * Portion-aware recommendation for Nutritionist UI.
 */
export function recommendDiet(input) {
  const diseases = input.diseases?.length ? input.diseases : [input.primaryDisease || 'dm']
  const rec = buildPortionRecommendation({
    diseases,
    primaryDisease: input.primaryDisease || diseases[0],
    stageId: input.stageId,
    vegetarian: input.vegetarian,
    prefs: input.prefs || {},
  })

  const weightKg = input.weightKg || 60
  const kcalTarget = Math.round(weightKg * (rec.targets.kcalPerKg || 25))
  const proteinTarget = Math.round(weightKg * (rec.targets.proteinPerKg || 1) * 10) / 10

  return {
    ...rec,
    diseases,
    comorbidity: comorbidityHint(diseases),
    icmr: ICMR_CAPS,
    kcalTarget,
    proteinTarget,
    diseaseMeta: DISEASES.filter((d) => diseases.includes(d.id)),
    stageOptions: STAGES[input.primaryDisease || diseases[0]] || STAGES.dm,
  }
}

export { DISEASES, STAGES, ICMR_CAPS }
