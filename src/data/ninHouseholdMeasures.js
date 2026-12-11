/**
 * ICMR–NIN Dietary Guidelines for Indians (2024) — raw quantities & household measures
 * only as printed in the cited tables. No cooked-weight conversions invented here.
 *
 * Source: https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf
 * Annexure I (utensils), Annexure II (complementary feeding), adult charts pp. 120–121,
 * pregnancy chart p. 122.
 */

export const NIN_DGI_SOURCE = {
  id: 'nin_dgi2024',
  label: 'ICMR–NIN Dietary Guidelines for Indians (2024)',
  detail:
    'Raw food quantities and household measures as printed — Annexure I/II, adult & pregnancy diet charts. Not cooked yields.',
  url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf',
}

/** Annexure I — standard household utensils */
export const NIN_UTENSILS = [
  { id: 'big_bowl', label: '1 big bowl', plain: 'Big bowl (large katori)', capacity: '360 ml' },
  { id: 'med_bowl', label: '1 medium bowl', plain: 'Medium bowl (medium katori)', capacity: '200 ml' },
  { id: 'small_bowl', label: '1 small bowl', plain: 'Small bowl (small katori)', capacity: '155 ml' },
  {
    id: 'vsmall_bowl',
    label: '1 very small bowl',
    plain: 'Very small bowl (small katori)',
    capacity: '115 ml',
  },
  { id: 'tbsp', label: '1 tablespoon', plain: 'Tablespoon', capacity: '15 g (NIN label)' },
  { id: 'tsp', label: '1 teaspoon', plain: 'Teaspoon', capacity: '5 g (NIN label)' },
  { id: 'small_glass', label: '1 small steel glass', plain: 'Small steel glass', capacity: '≈100 ml (chart)' },
]

/**
 * Map RightMeal foodIds → NIN printed examples (raw g/ml + household wording).
 * Only entries with explicit NIN support. Leave blank (no mapping) if unsupported.
 */
export const NIN_FOOD_MEASURES = {
  // Cereals — sedentary men example meal (p. 120): cereals 100 g = 1 full very small bowl
  rice: {
    group: 'cereals',
    rawGrams: 100,
    measure: '1 full very small (115 ml) bowl',
    context: 'Sedentary men – example meal · cereals (rep.)',
    page: 'p. 120',
  },
  // Soft overcooked rice — same cereal group reference; chart-specific not identical to every cereal
  khichdi: {
    group: 'cereals',
    rawGrams: 100,
    measure: '1 full very small (115 ml) bowl (cereal group example)',
    context: 'Sedentary men – cereals group example — not recipe-specific cooked khichdi',
    page: 'p. 120',
  },
  roti: {
    group: 'cereals',
    rawGrams: 100,
    measure: '100 g wheat flour (no household measure stated for phulka flour)',
    context: 'Pregnancy chart · wheat flour for phulka',
    page: 'p. 122',
  },
  'soft-idli': {
    group: 'cereals',
    rawGrams: 80,
    measure: '½ medium (200 ml) bowl (cereal group — dinner men example)',
    context: 'Sedentary men – dinner cereals 80 g',
    page: 'p. 120',
  },
  'soft-dalia': {
    group: 'cereals',
    rawGrams: 80,
    measure: '½ medium (200 ml) bowl (cereal group example)',
    context: 'Sedentary men – dinner cereals',
    page: 'p. 120',
  },
  'soft-upma': {
    group: 'cereals',
    rawGrams: 80,
    measure: '½ medium (200 ml) bowl (cereal group example)',
    context: 'Sedentary men – dinner cereals',
    page: 'p. 120',
  },

  // Pulses — men 30 g = ¼ very small bowl; women 20 g = 4 teaspoons
  dal: {
    group: 'pulses',
    rawGrams: 30,
    measure: '¼ very small (115 ml) bowl',
    context: 'Sedentary men – pulses',
    page: 'p. 120',
  },
  'liq-dal-soup': {
    group: 'pulses',
    rawGrams: 30,
    measure: '¼ very small (115 ml) bowl (raw pulse example — not cooked soup yield)',
    context: 'Sedentary men – pulses',
    page: 'p. 120',
  },

  // Vegetables — men 150 g = 1½ medium bowls
  veg: {
    group: 'vegetables',
    rawGrams: 150,
    measure: '1½ medium (200 ml) bowls',
    context: 'Sedentary men – vegetables',
    page: 'p. 120',
  },
  'soft-lauki': {
    group: 'vegetables',
    rawGrams: 100,
    measure: '1 medium (200 ml) bowl',
    context: 'Sedentary men – dinner vegetables 100 g',
    page: 'p. 120',
  },
  'soft-carrot': {
    group: 'vegetables',
    rawGrams: 100,
    measure: '1 medium (200 ml) bowl',
    context: 'Sedentary men – dinner vegetables',
    page: 'p. 120',
  },
  'soft-pumpkin': {
    group: 'vegetables',
    rawGrams: 100,
    measure: '1 medium (200 ml) bowl',
    context: 'Sedentary men – dinner vegetables',
    page: 'p. 120',
  },
  'soft-beans': {
    group: 'vegetables',
    rawGrams: 100,
    measure: '1 medium (200 ml) bowl',
    context: 'Sedentary men – dinner vegetables',
    page: 'p. 120',
  },
  'soft-aloo': {
    group: 'vegetables',
    rawGrams: 100,
    measure: '1 medium (200 ml) bowl (root veg chart uses cups elsewhere)',
    context: 'Sedentary men – dinner vegetables',
    page: 'p. 120',
  },

  // GLV — 50 g = 2 full medium bowls (men/women example)
  glv: {
    group: 'glv',
    rawGrams: 50,
    measure: '2 full medium (200 ml) bowls',
    context: 'Sedentary men/women – green leafy vegetables (edible leaves after removing stalks)',
    page: 'p. 120',
  },
  'liq-spinach': {
    group: 'glv',
    rawGrams: 50,
    measure: '2 full medium bowls (raw GLV example — not soup yield)',
    context: 'Sedentary – GLV',
    page: 'p. 120',
  },

  // Fruit — 50 g = ½ medium bowl
  fruit: {
    group: 'fruit',
    rawGrams: 50,
    measure: '½ medium (200 ml) bowl',
    context: 'Sedentary men – fruit / women dinner fruit',
    page: 'p. 120',
  },
  'soft-papaya': {
    group: 'fruit',
    rawGrams: 50,
    measure: '½ medium (200 ml) bowl',
    context: 'Sedentary – fruit',
    page: 'p. 120',
  },
  'soft-stewed-apple': {
    group: 'fruit',
    rawGrams: 40,
    measure: '¼ of a very small (115 ml) bowl',
    context: 'Annexure II complementary feeding · banana or steamed/mashed apple 40 g',
    page: 'Annexure II, p. 113',
  },
  'soft-banana-mash': {
    group: 'fruit',
    rawGrams: 40,
    measure: '¼ of a very small (115 ml) bowl',
    context: 'Annexure II · banana or steamed/mashed apple',
    page: 'Annexure II, p. 113',
  },

  // Dairy — curd 150 ml = 1½ small steel glasses; 100 ml = 1 small steel glass
  curd: {
    group: 'dairy',
    rawMl: 100,
    rawGrams: 100,
    measure: '1 small steel glass',
    context: 'Sedentary men/women – dinner curd 100 ml',
    page: 'p. 120',
  },
  'soft-paneer-raita': {
    group: 'dairy',
    rawMl: 100,
    rawGrams: 100,
    measure: '1 small steel glass (curd base example)',
    context: 'Sedentary – curd',
    page: 'p. 120',
  },
  milk: {
    group: 'dairy',
    rawMl: 100,
    rawGrams: 100,
    measure: null, // NIN chart examples use curd glasses; leave blank rather than invent
    context: 'No explicit milk glass measure in cited adult chart rows — leave blank',
    page: '—',
  },

  // Fat — oil 20 g = 4 teaspoons; 10 g = 1 tablespoon; 5 g = 1 teaspoon
  oil: {
    group: 'fat',
    rawGrams: 5,
    measure: '1 teaspoon',
    context: 'Annexure II / women dinner oil 5 g; also 1 tablespoon = 10 g (men dinner)',
    page: 'p. 113 / p. 120',
  },
  'soft-ghee': {
    group: 'fat',
    rawGrams: 5,
    measure: '1 teaspoon',
    context: 'Annexure II oil/ghee 5 g = 1 teaspoon',
    page: 'Annexure II, p. 113',
  },
}

export function getNinMeasure(foodId) {
  return NIN_FOOD_MEASURES[foodId] || null
}

/** Suggest NIN reference raw grams for a food, if mapped */
export function ninReferenceGrams(foodId) {
  const row = getNinMeasure(foodId)
  if (!row) return null
  return row.rawGrams ?? row.rawMl ?? null
}

/**
 * Approximate household label for current grams vs NIN reference.
 * Only scales the printed NIN wording — does not invent new utensils.
 */
export function ninHouseholdHint(foodId, grams) {
  const row = getNinMeasure(foodId)
  if (!row?.measure) {
    return row
      ? { text: 'NIN: no household measure stated for this item', detail: row.context }
      : null
  }
  const ref = row.rawGrams ?? row.rawMl
  const g = Number(grams) || 0
  if (!ref || g <= 0) {
    return { text: `NIN ref: ${row.measure}`, detail: `${row.context} · ${row.page}` }
  }
  const ratio = g / ref
  let scale = ''
  if (Math.abs(ratio - 1) < 0.12) scale = '≈ NIN example portion'
  else if (Math.abs(ratio - 0.5) < 0.12) scale = '≈ ½ of NIN example'
  else if (Math.abs(ratio - 1.5) < 0.15) scale = '≈ 1½ × NIN example'
  else if (Math.abs(ratio - 2) < 0.15) scale = '≈ 2 × NIN example'
  else scale = `≈ ${(ratio * 10) / 10}× NIN example raw wt`
  return {
    text: `${scale} · ${row.measure}`,
    detail: `${row.context} · ${row.page} · raw ref ${ref}${row.rawMl ? ' ml' : ' g'}`,
  }
}
