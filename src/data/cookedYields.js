/**
 * Raw (uncooked) → estimated cooked serving weights for kitchen KOTs.
 *
 * ICMR–NIN Dietary Guidelines for Indians (2024) print RAW quantities only —
 * no cooked-weight column (see project NIN extract / DGI Annexure I–II).
 * Cooked estimates below are therefore labelled separately and cited from
 * IFCT context, IDA hospital standardization practice, and published yield tables
 * used with FAO/INFOODS food-matching guidance — NOT as NIN DGI values.
 *
 * yieldFactor = cooked edible weight ÷ raw edible ingredient weight
 * cookedGrams ≈ rawGrams × yieldFactor
 */

export const COOKED_YIELD_SOURCES = [
  {
    id: 'nin_dgi2024_raw',
    label: 'ICMR–NIN Dietary Guidelines for Indians (2024)',
    detail:
      'Diet-chart quantities are raw/uncooked edible portion only. No official cooked-weight column.',
    url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf',
    role: 'raw_basis',
  },
  {
    id: 'ifct2017',
    label: 'ICMR–NIN Indian Food Composition Tables (IFCT 2017)',
    detail:
      'MoHFW / ICMR–NIN: nutrient values are per 100 g edible portion; data concern raw foods except poultry & egg — cooked tray weight needs a separate yield factor.',
    url: 'https://www.nin.res.in/ebooks/IFCT2017_16122024.pdf',
    role: 'raw_basis',
  },
  {
    id: 'ida_cooked',
    label: 'Indian Dietetic Association — Standardization of Cooked Foods',
    detail:
      'Hospital RD intern methodology: cook known raw amounts, weigh finished batch, convert household servings back to raw equivalents (and the reverse for plating).',
    url: 'https://idaindia.com/wp-content/uploads/2017/07/STANDARDIZATION-OF-COOKED-FOODS.pdf',
    role: 'method',
  },
  {
    id: 'bognar2002',
    label: 'Bognár (2002) — weight yield tables (BFE-R-02-03)',
    detail:
      'Published cooked÷raw factors for boiled/stewed rice & lentils; used internationally with FAO/INFOODS when regional batch yields are unavailable.',
    url: 'https://www.fao.org/infoods/infoods/standards-guidelines/en/',
    role: 'yield_factor',
  },
  {
    id: 'fao_infoods',
    label: 'FAO/INFOODS Guidelines for Food Matching (2012)',
    detail:
      'Prefer recipe calculation or documented yield/retention factors; do not apply raw IFCT values directly to cooked serving weights.',
    url: 'https://www.fao.org/infoods/infoods/standards-guidelines/en/',
    role: 'method',
  },
  {
    id: 'icds_poshan',
    label: 'MoWCD ICDS / Poshan Abhiyaan SNP practice',
    detail:
      'Government supplementary nutrition rations are planned on raw ingredient quantities; kitchens convert to cooked servings by local recipe yield (not a national cooked-g table).',
    url: 'https://wcd.nic.in/schemes/integrated-child-development-services-icds-scheme',
    role: 'context',
  },
]

/**
 * Per-food yield factors for RightMeal catalogue items.
 * basis: 'raw_ingredient' | 'as_served' (already prepared / no cook gain)
 */
export const COOKED_YIELDS = {
  // Cereals — Bognár polished rice boiled/stewed ≈ 2.94–2.98; soft hospital rice slightly wetter
  rice: {
    yieldFactor: 2.95,
    method: 'Boiled / stewed milled rice (soft)',
    sourceIds: ['bognar2002', 'ifct2017'],
    note: 'Bognár polished long-grain boiled ≈2.98, stewed ≈2.94',
  },
  khichdi: {
    yieldFactor: 3.2,
    method: 'Soft moong khichdi (rice + dal + water, hospital soft)',
    sourceIds: ['ida_cooked', 'ifct2017'],
    note: 'Recipe-style estimate (IDA batch weigh) — softer than plain rice',
  },
  roti: {
    yieldFactor: 1.4,
    method: 'Phulka from wheat flour (dough water absorbed)',
    sourceIds: ['ida_cooked', 'ifct2017'],
    note: 'Flour → cooked roti; hospital-validated batch preferred',
  },
  'soft-idli': {
    yieldFactor: 2.2,
    method: 'Idli batter steamed (rice+urad batter)',
    sourceIds: ['ida_cooked'],
    note: 'Recipe yield estimate — validate on steamer batch',
  },
  'soft-upma': {
    yieldFactor: 3.0,
    method: 'Suji upma (semolina + water)',
    sourceIds: ['ida_cooked'],
    note: 'Recipe yield estimate',
  },
  'soft-dalia': {
    yieldFactor: 3.0,
    method: 'Broken-wheat dalia porridge',
    sourceIds: ['ida_cooked', 'ifct2017'],
    note: 'Recipe yield estimate',
  },
  'soft-sevai': {
    yieldFactor: 2.8,
    method: 'Rice sevai cooked soft',
    sourceIds: ['ida_cooked', 'bognar2002'],
    note: 'Aligned toward soft rice absorption',
  },

  // Pulses — Shaheen et al. split green gram boiled 2.13; Bognár lentils ≈2.73; soft dal with liquid higher
  dal: {
    yieldFactor: 2.5,
    method: 'Well-cooked soft dal (pulse + cooking liquid served)',
    sourceIds: ['bognar2002', 'ifct2017', 'ida_cooked'],
    note: 'Between split-moong ~2.13 and thicker lentil stew; include gravy eaten',
  },

  // Vegetables — weight change depends on method; moist sabzi ≈1.0 raw edible; GLV wilts
  veg: {
    yieldFactor: 0.95,
    method: 'Soft cooked mixed vegetables (moist sabzi)',
    sourceIds: ['ida_cooked', 'ifct2017'],
    note: 'Near 1:1 edible raw→cooked; gravy not counted separately',
  },
  glv: {
    yieldFactor: 0.55,
    method: 'Soft cooked leafy greens (wilted)',
    sourceIds: ['ida_cooked', 'ifct2017'],
    note: 'Leaves lose water on cooking; NIN raw weighs edible leaves only',
  },
  'soft-lauki': {
    yieldFactor: 0.9,
    method: 'Soft lauki sabzi',
    sourceIds: ['ida_cooked', 'ifct2017'],
    note: 'Recipe estimate',
  },
  'soft-aloo': {
    yieldFactor: 0.95,
    method: 'Soft mashed potato (boiled)',
    sourceIds: ['ida_cooked', 'bognar2002'],
    note: 'Boiled potato yield ≈ raw edible after peel',
  },
  'soft-carrot': {
    yieldFactor: 0.95,
    method: 'Soft stewed carrot',
    sourceIds: ['ida_cooked'],
    note: 'Recipe estimate',
  },
  'soft-pumpkin': {
    yieldFactor: 0.9,
    method: 'Soft pumpkin pieces',
    sourceIds: ['ida_cooked'],
    note: 'Recipe estimate',
  },
  'soft-beans': {
    yieldFactor: 0.95,
    method: 'Soft French beans',
    sourceIds: ['ida_cooked'],
    note: 'Recipe estimate',
  },

  // Proteins
  egg: {
    yieldFactor: 0.88,
    method: 'Soft boiled egg (shell discarded)',
    sourceIds: ['ifct2017'],
    note: 'IFCT treats egg as non-raw exception; shell loss ≈ edible fraction',
  },
  'soft-egg-bhurji': {
    yieldFactor: 0.95,
    method: 'Soft egg bhurji',
    sourceIds: ['ida_cooked'],
    note: 'Recipe estimate',
  },
  paneer: {
    yieldFactor: 1.0,
    method: 'Soft paneer cubes (as plated)',
    sourceIds: ['ifct2017'],
    note: 'Already prepared — plate as weighed',
  },
  'soft-paneer-bhurji': {
    yieldFactor: 1.05,
    method: 'Soft paneer bhurji',
    sourceIds: ['ida_cooked'],
    note: 'Slight moisture from cooking',
  },
  tofu: {
    yieldFactor: 1.0,
    method: 'Soft tofu (as plated)',
    sourceIds: ['ifct2017'],
    note: 'As-served',
  },
  chicken: {
    yieldFactor: 0.75,
    method: 'Soft shredded chicken (cooked from raw flesh)',
    sourceIds: ['bognar2002', 'ida_cooked'],
    note: 'Cooked flesh yield after moisture loss',
  },
  'soft-mince-chicken': {
    yieldFactor: 0.78,
    method: 'Soft minced chicken',
    sourceIds: ['bognar2002', 'ida_cooked'],
    note: 'Cooked yield estimate',
  },
  fish: {
    yieldFactor: 0.8,
    method: 'Soft flaked fish (deboned)',
    sourceIds: ['bognar2002', 'ida_cooked'],
    note: 'Cooked edible yield',
  },
  'soft-fish-stew': {
    yieldFactor: 0.95,
    method: 'Soft fish stew pieces (with light gravy)',
    sourceIds: ['ida_cooked'],
    note: 'Recipe estimate',
  },

  // Dairy / fruit / fat — as served (NIN curd/fruit already edible as plated)
  curd: {
    yieldFactor: 1.0,
    method: 'Plain soft curd (as served)',
    sourceIds: ['nin_dgi2024_raw', 'ifct2017'],
    note: 'NIN charts list curd as ml/g as served — not dry solids',
  },
  'soft-paneer-raita': {
    yieldFactor: 1.0,
    method: 'Soft curd raita',
    sourceIds: ['ida_cooked'],
    note: 'As served',
  },
  fruit: {
    yieldFactor: 1.0,
    method: 'Ripe soft fruit edible portion',
    sourceIds: ['nin_dgi2024_raw', 'ifct2017'],
    note: 'NIN: weigh edible after peel/seeds as applicable',
  },
  'soft-stewed-apple': {
    yieldFactor: 0.9,
    method: 'Stewed soft apple',
    sourceIds: ['ida_cooked'],
    note: 'Slight cook loss',
  },
  'soft-banana-mash': {
    yieldFactor: 1.0,
    method: 'Banana mash',
    sourceIds: ['nin_dgi2024_raw'],
    note: 'As mashed edible',
  },
  'soft-papaya': {
    yieldFactor: 1.0,
    method: 'Soft papaya cubes',
    sourceIds: ['nin_dgi2024_raw'],
    note: 'As served edible',
  },
  'soft-custard-set': {
    yieldFactor: 1.0,
    method: 'Soft set custard',
    sourceIds: ['ida_cooked'],
    note: 'As served',
  },
  'soft-kheer': {
    yieldFactor: 1.0,
    method: 'Soft rice kheer',
    sourceIds: ['ida_cooked'],
    note: 'As served (recipe already cooked)',
  },
  oil: {
    yieldFactor: 1.0,
    method: 'Cooking oil / ghee as added',
    sourceIds: ['nin_dgi2024_raw', 'ifct2017'],
    note: 'NIN teaspoons for oil/ghee — weigh as added',
  },
  'soft-ghee': {
    yieldFactor: 1.0,
    method: 'Ghee enrichment',
    sourceIds: ['nin_dgi2024_raw'],
    note: 'As added',
  },
}

/** Liquids / broths / ONS — tray mL is already the served volume */
const AS_SERVED_PREFIXES = ['liq-', 'soup', 'porridge', 'milk']

function isAsServedLiquid(foodId) {
  if (!foodId) return false
  if (AS_SERVED_PREFIXES.some((p) => foodId === p || foodId.startsWith(p))) return true
  return false
}

export function getCookedYield(foodId) {
  if (COOKED_YIELDS[foodId]) return COOKED_YIELDS[foodId]
  if (isAsServedLiquid(foodId)) {
    return {
      yieldFactor: 1.0,
      method: 'Served liquid / pourable volume',
      sourceIds: ['ida_cooked'],
      note: 'mL/g on ticket = served volume (not a dry→cooked conversion)',
    }
  }
  return null
}

/**
 * @returns {{
 *   rawGrams: number,
 *   cookedGrams: number | null,
 *   yieldFactor: number | null,
 *   method: string | null,
 *   sources: typeof COOKED_YIELD_SOURCES,
 *   note: string | null,
 *   mapped: boolean
 * }}
 */
export function estimateCookedPortion(foodId, rawGrams) {
  const raw = Math.round(Number(rawGrams) || 0)
  const row = getCookedYield(foodId)
  if (!row) {
    return {
      rawGrams: raw,
      cookedGrams: null,
      yieldFactor: null,
      method: null,
      sources: [],
      note: 'No published yield mapped — weigh cooked batch on ward scale (IDA method)',
      mapped: false,
    }
  }
  const cooked = Math.round(raw * row.yieldFactor)
  const sources = (row.sourceIds || [])
    .map((id) => COOKED_YIELD_SOURCES.find((s) => s.id === id))
    .filter(Boolean)
  return {
    rawGrams: raw,
    cookedGrams: cooked,
    yieldFactor: row.yieldFactor,
    method: row.method,
    sources,
    note: row.note || null,
    mapped: true,
  }
}

export function formatCookedHint(foodId, rawGrams) {
  const e = estimateCookedPortion(foodId, rawGrams)
  if (!e.mapped || e.cookedGrams == null) {
    return { rawLabel: `${e.rawGrams} g uncooked`, cookedLabel: 'Cooked: weigh batch', detail: e.note }
  }
  if (e.yieldFactor === 1) {
    return {
      rawLabel: `${e.rawGrams} g as served`,
      cookedLabel: `${e.cookedGrams} g plated`,
      detail: e.method,
    }
  }
  return {
    rawLabel: `${e.rawGrams} g uncooked (raw)`,
    cookedLabel: `≈ ${e.cookedGrams} g cooked`,
    detail: `${e.method} · ×${e.yieldFactor}`,
  }
}
