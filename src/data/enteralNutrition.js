/**
 * NG / NJ / PEG enteral nutrition catalogue — hackathon demo.
 * Prefer commercial sterile formulas; blenderised only for selected NG (not NJ).
 * References: BAPEN enteral feed choice, ASPEN blenderised tube-feeding guidance.
 * Values are illustrative (kcal/mL, g/100mL) — verify manufacturer labels in production.
 */

export const ENTERAL_SOURCES = [
  {
    id: 'bapen',
    label: 'BAPEN — Choice of enteral tube feed',
    url: 'https://www.bapen.org.uk/education/nutrition-support/enteral-nutrition/choice-of-enteral-tube-feed/',
  },
  {
    id: 'aspen_btf',
    label: 'ASPEN — Blenderized tube feedings practice tool',
    url: 'https://nutritioncare.org/wp-content/uploads/2024/12/Blenderized-Tube-Feedings-Practice-Tool-Section-1_4.pdf',
  },
]

export const FEED_SCHEDULES = [
  { id: 'continuous', label: 'Continuous (pump)', hint: 'Preferred for NJ' },
  { id: 'intermittent', label: 'Intermittent', hint: 'Scheduled intervals' },
  { id: 'bolus', label: 'Bolus', hint: 'Short period; usually gastric only' },
  { id: 'cyclic', label: 'Cyclic / overnight', hint: 'Defined window (e.g. night)' },
]

/** Routes that use tube / assisted enteral feeds */
export function isTubeRoute(route) {
  return route === 'ng' || route === 'nj' || route === 'peg'
}

/**
 * Dietitian consideration chips — NG vs NJ vs PEG are not interchangeable.
 * Fibre, schedule, blenderised, and access site differ by route.
 */
export const ROUTE_GUIDANCE = {
  ng: {
    title: 'NG · nasogastric (stomach)',
    summary:
      'Feed into the stomach. Bolus / intermittent often OK if gastric emptying is adequate. Fibre can be used when bowel function allows.',
    fibrePolicy: 'optional',
    fibreHint: 'Fibre OK if no ileus / obstruction and stool pattern allows — start fibre-containing if needed for regularity.',
    preferFibreFree: false,
    allowBlenderised: true,
    preferSchedule: 'intermittent',
    chips: [
      { id: 'site', label: 'Site: stomach (gastric)', tone: 'info' },
      { id: 'fibre', label: 'Fibre: allowed when bowel OK', tone: 'ok' },
      { id: 'sched', label: 'Schedule: bolus / intermittent / continuous', tone: 'info' },
      { id: 'btf', label: 'Blenderised: selected cases only (hygiene + bore size)', tone: 'warn' },
      { id: 'check', label: 'Confirm tube tip position before feed', tone: 'warn' },
      { id: 'flush', label: 'Water flushes · never mix meds in feed', tone: 'info' },
    ],
  },
  nj: {
    title: 'NJ · nasojejunal (small intestine)',
    summary:
      'Feed into the jejunum — no gastric reservoir. Prefer continuous pump, sterile commercial formula, and often fibre-free / low-residue at start. Blenderised feeds are generally not recommended.',
    fibrePolicy: 'caution',
    fibreHint:
      'Prefer fibre-free initially (jejunal tolerance / osmolarity). Add fibre only if team agrees and product is NJ-compatible — not the same as gastric fibre use.',
    preferFibreFree: true,
    allowBlenderised: false,
    preferSchedule: 'continuous',
    chips: [
      { id: 'site', label: 'Site: jejunum (post-pyloric)', tone: 'info' },
      { id: 'fibre', label: 'Fibre: prefer fibre-FREE at start', tone: 'danger' },
      { id: 'sched', label: 'Schedule: continuous pump preferred', tone: 'warn' },
      { id: 'bolus', label: 'Bolus: usually avoid into jejunum', tone: 'danger' },
      { id: 'btf', label: 'Blenderised: NOT recommended for NJ', tone: 'danger' },
      { id: 'rate', label: 'Start slower rate · watch dumping / diarrhoea', tone: 'warn' },
      { id: 'sterile', label: 'Sterile commercial formula preferred', tone: 'ok' },
      { id: 'flush', label: 'Flush carefully · blockage risk on fine bore', tone: 'warn' },
    ],
  },
  peg: {
    title: 'PEG · percutaneous endoscopic gastrostomy',
    summary:
      'Long-term gastric feeding through the abdominal wall. Similar gastric rules to NG (bolus often practical), plus stoma / site care. Fibre often helpful for long-term bowel regularity.',
    fibrePolicy: 'preferred_longterm',
    fibreHint:
      'Long-term PEG: fibre-containing formulas often help bowel regularity unless contraindicated (obstruction, severe intolerance).',
    preferFibreFree: false,
    allowBlenderised: true,
    preferSchedule: 'bolus',
    chips: [
      { id: 'site', label: 'Site: gastrostomy (stomach via abdomen)', tone: 'info' },
      { id: 'long', label: 'Long-term access · home / ward feeding', tone: 'ok' },
      { id: 'fibre', label: 'Fibre: often useful long-term for bowels', tone: 'ok' },
      { id: 'bolus', label: 'Bolus / intermittent common when stable', tone: 'info' },
      { id: 'btf', label: 'Blenderised: only if protocol + wide enough tube', tone: 'warn' },
      { id: 'stoma', label: 'PEG: check stoma site · leak / infection / buried bumper', tone: 'warn' },
      { id: 'rotate', label: 'Daily tube rotation / advancement per protocol', tone: 'info' },
      { id: 'flush', label: 'Flush before/after feeds & meds (separately)', tone: 'info' },
      { id: 'edu', label: 'Train patient/family before discharge home', tone: 'ok' },
    ],
  },
}

export function getRouteGuidance(route) {
  return ROUTE_GUIDANCE[route] || null
}

/**
 * Commercial + modular + blenderised recipes.
 * routes: which access types may use this item
 * njSafe: false → hide for NJ (e.g. blenderised)
 */
export const ENTERAL_FORMULAS = [
  // Standard polymeric
  { id: 'ent-std-1', name: 'Standard polymeric 1.0 kcal/mL', category: 'standard', kcalPerMl: 1.0, proteinPer100ml: 4, carbsPer100ml: 12, fatPer100ml: 3.5, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: [], blurb: 'Normal digestion · complete' },
  { id: 'ent-std-fibre', name: 'Standard with fibre 1.0 kcal/mL', category: 'standard', kcalPerMl: 1.0, proteinPer100ml: 4, carbsPer100ml: 12, fatPer100ml: 3.4, fibre: true, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: [], blurb: 'Bowel regularity when fibre OK' },
  { id: 'ent-ensure-type', name: 'Ensure-type polymeric (label)', category: 'standard', kcalPerMl: 1.0, proteinPer100ml: 3.8, carbsPer100ml: 13.5, fatPer100ml: 3.3, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: [], blurb: 'Check tube-feeding suitability' },
  { id: 'ent-fresubin-std', name: 'Fresubin-type standard', category: 'standard', kcalPerMl: 1.0, proteinPer100ml: 3.8, carbsPer100ml: 13, fatPer100ml: 3.4, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: [], blurb: 'Commercial sterile formula' },
  { id: 'ent-jevity-type', name: 'Jevity-type with fibre', category: 'standard', kcalPerMl: 1.06, proteinPer100ml: 4.4, carbsPer100ml: 14, fatPer100ml: 3.5, fibre: true, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: [], blurb: 'Fibre polymeric' },

  // High protein / energy
  { id: 'ent-hp', name: 'High-protein polymeric 1.2 kcal/mL', category: 'high_protein', kcalPerMl: 1.2, proteinPer100ml: 6, carbsPer100ml: 14, fatPer100ml: 4, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['wounds', 'postop'], blurb: '↑ protein needs' },
  { id: 'ent-hp-he', name: 'High-protein high-energy 1.5 kcal/mL', category: 'high_protein', kcalPerMl: 1.5, proteinPer100ml: 7.5, carbsPer100ml: 17, fatPer100ml: 5.5, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['malnutrition'], blurb: 'Volume-sensitive + protein' },
  { id: 'ent-he-15', name: 'Energy-dense 1.5 kcal/mL', category: 'energy_dense', kcalPerMl: 1.5, proteinPer100ml: 5.5, carbsPer100ml: 18, fatPer100ml: 5.8, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['fluid_restrict'], blurb: 'Lower volume for kcal target' },
  { id: 'ent-he-20', name: 'Concentrated 2.0 kcal/mL', category: 'energy_dense', kcalPerMl: 2.0, proteinPer100ml: 8, carbsPer100ml: 22, fatPer100ml: 8, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['fluid_restrict'], blurb: 'Severe fluid restriction' },

  // Peptide / elemental
  { id: 'ent-peptide', name: 'Peptide / semi-elemental', category: 'peptide', kcalPerMl: 1.0, proteinPer100ml: 5, carbsPer100ml: 12, fatPer100ml: 3.5, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['malabsorption'], blurb: 'Impaired digestion/absorption' },
  { id: 'ent-peptide-mct', name: 'Peptide + MCT formula', category: 'peptide', kcalPerMl: 1.2, proteinPer100ml: 5.5, carbsPer100ml: 14, fatPer100ml: 4.5, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['malabsorption'], blurb: 'MCT fat source' },
  { id: 'ent-elemental', name: 'Amino-acid elemental', category: 'elemental', kcalPerMl: 1.0, proteinPer100ml: 4.5, carbsPer100ml: 14, fatPer100ml: 2.5, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['malabsorption', 'allergy'], blurb: 'Selected cases only' },

  // Disease-specific
  { id: 'ent-dm', name: 'Diabetes-specific formula', category: 'disease', kcalPerMl: 1.0, proteinPer100ml: 5, carbsPer100ml: 10, fatPer100ml: 4.5, fibre: true, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['diabetic'], blurb: 'Modified carbohydrate profile' },
  { id: 'ent-renal', name: 'Renal-specific formula', category: 'disease', kcalPerMl: 2.0, proteinPer100ml: 7, carbsPer100ml: 20, fatPer100ml: 9, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['renal'], blurb: 'Adjusted K / P / Na — dialysis status matters' },
  { id: 'ent-hepatic', name: 'Hepatic-specific (BCAA) formula', category: 'disease', kcalPerMl: 1.3, proteinPer100ml: 4, carbsPer100ml: 16, fatPer100ml: 5, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['hepatic'], blurb: 'Selected liver disease' },
  { id: 'ent-pulm', name: 'Pulmonary-modified formula', category: 'disease', kcalPerMl: 1.5, proteinPer100ml: 6, carbsPer100ml: 12, fatPer100ml: 8, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['respiratory'], blurb: 'Modified macro distribution' },
  { id: 'ent-immuno', name: 'Immunonutrition (arg / ω-3)', category: 'immuno', kcalPerMl: 1.3, proteinPer100ml: 7, carbsPer100ml: 14, fatPer100ml: 5, fibre: false, routes: ['ng', 'nj', 'peg'], njSafe: true, diseaseTags: ['critical', 'surgical'], blurb: 'Selected peri-op / ICU' },
]

export const ENTERAL_MODULES = [
  { id: 'mod-whey', name: 'Whey protein isolate module', goal: 'protein', unit: 'g scoop', blurb: '↑ protein without full formula change' },
  { id: 'mod-casein', name: 'Casein protein module', goal: 'protein', unit: 'g scoop', blurb: 'Slower protein' },
  { id: 'mod-maltodextrin', name: 'Maltodextrin / glucose polymer', goal: 'carbohydrate', unit: 'g', blurb: '↑ carbs / kcal' },
  { id: 'mod-mct', name: 'MCT oil module', goal: 'fat', unit: 'mL', blurb: 'Calorie-dense fat' },
  { id: 'mod-fibre', name: 'Soluble fibre (e.g. PHGG)', goal: 'fibre', unit: 'g', blurb: 'When fibre permitted' },
  { id: 'mod-mv', name: 'Enteral multivitamin-mineral', goal: 'micronutrients', unit: 'dose', blurb: 'Per protocol' },
]

/** Blenderised — NG/PEG only in demo; blocked for NJ */
export const BLENDERISED_RECIPES = [
  {
    id: 'btf-veg-balanced',
    name: 'Vegetarian soft blenderised (rice + moong + veg + paneer)',
    kcalPerMl: 0.9,
    proteinPer100ml: 3.5,
    routes: ['ng', 'peg'],
    njSafe: false,
    blurb: 'Hospital-analysed recipe · hygiene & particle size critical',
  },
  {
    id: 'btf-chicken',
    name: 'Chicken + rice + pumpkin blenderised',
    kcalPerMl: 1.0,
    proteinPer100ml: 4.5,
    routes: ['ng', 'peg'],
    njSafe: false,
    blurb: 'Non-veg BTF · not for NJ',
  },
  {
    id: 'btf-hp-dairy',
    name: 'High-protein dairy BTF (paneer + milk powder + oats)',
    kcalPerMl: 1.2,
    proteinPer100ml: 5.5,
    routes: ['ng', 'peg'],
    njSafe: false,
    blurb: 'Selected gastric tube patients only',
  },
]

export const ENTERAL_CATEGORIES = [
  { id: 'standard', label: 'Standard polymeric' },
  { id: 'high_protein', label: 'High protein' },
  { id: 'energy_dense', label: 'Energy-dense / concentrated' },
  { id: 'peptide', label: 'Peptide / semi-elemental' },
  { id: 'elemental', label: 'Elemental' },
  { id: 'disease', label: 'Disease-specific' },
  { id: 'immuno', label: 'Immunonutrition' },
]

export function getEnteralFormula(id) {
  return ENTERAL_FORMULAS.find((f) => f.id === id) || null
}

export function getBlenderised(id) {
  return BLENDERISED_RECIPES.find((r) => r.id === id) || null
}

export function formulasForRoute(route = 'ng', { dietCategory } = {}) {
  const r = route || 'ng'
  const guide = getRouteGuidance(r)
  let list = ENTERAL_FORMULAS.filter((f) => f.routes.includes(r) && (r !== 'nj' || f.njSafe))

  // NJ: surface fibre-free first; fibre formulas last with caution
  if (guide?.preferFibreFree) {
    list = [...list].sort((a, b) => Number(a.fibre) - Number(b.fibre))
  }
  // PEG long-term: gently prefer fibre options near the top among standards
  if (r === 'peg') {
    list = [...list].sort((a, b) => Number(b.fibre) - Number(a.fibre))
  }

  if (dietCategory === 'diabetic') {
    list = [...list].sort((a, b) => (b.diseaseTags.includes('diabetic') ? 1 : 0) - (a.diseaseTags.includes('diabetic') ? 1 : 0))
  }
  if (dietCategory === 'renal') {
    list = [...list].sort((a, b) => (b.diseaseTags.includes('renal') ? 1 : 0) - (a.diseaseTags.includes('renal') ? 1 : 0))
  }
  if (dietCategory === 'hepatic') {
    list = [...list].sort((a, b) => (b.diseaseTags.includes('hepatic') ? 1 : 0) - (a.diseaseTags.includes('hepatic') ? 1 : 0))
  }
  return list
}

export function formulaChipLabel(formula, route) {
  const fibreTag = formula.fibre ? ' · fibre' : ' · fibre-free'
  if (route === 'nj' && formula.fibre) return `${formula.name}${fibreTag} ⚠`
  if (route === 'peg' && formula.fibre) return `${formula.name}${fibreTag}`
  return `${formula.name}${fibreTag}`
}

export function blenderisedForRoute(route = 'ng') {
  if (route === 'nj') return []
  return BLENDERISED_RECIPES.filter((r) => r.routes.includes(route) && r.njSafe !== false)
}

export function estimateEnteralDay({ formulaId, volumeMl = 0, blenderisedId }) {
  const f = getEnteralFormula(formulaId) || getBlenderised(blenderisedId)
  if (!f || !volumeMl) return { kcal: 0, protein: 0 }
  const kcal = Math.round(f.kcalPerMl * volumeMl)
  const protein = Math.round(((f.proteinPer100ml || 0) * volumeMl) / 100 * 10) / 10
  return { kcal, protein }
}

export function defaultScheduleForRoute(route) {
  if (route === 'nj') return 'continuous'
  return 'intermittent'
}
