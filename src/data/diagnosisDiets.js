/** Infections, co-morbidities, cancer — each maps to diet pathway + nutrient targets */

export const INFECTIONS = [
  {
    id: 'tb',
    label: 'TB',
    highlight: true,
    diets: ['high-protein', 'high-calorie', 'general'],
    nutrientCaps: {},
    nutrientTargets: { calories: 2200, protein: 75, carbs: 280, fat: 70 },
    vitamins: ['B-complex', 'Vitamin D'],
    minerals: ['Iron', 'Zinc'],
    preferTags: ['high-protein', 'high-calorie'],
    avoidTags: ['fried'],
    note: 'High-protein recovery diet for TB.',
  },
  {
    id: 'typhoid',
    label: 'Typhoid',
    diets: ['soft', 'bland', 'high-calorie'],
    nutrientCaps: { fat: 20 },
    nutrientTargets: { calories: 2000, protein: 60, carbs: 260, fat: 45 },
    vitamins: ['Vitamin C', 'B-complex'],
    minerals: ['Sodium', 'Potassium'],
    preferTags: ['soft-texture', 'bland'],
    avoidTags: ['spicy', 'fried', 'hard-texture'],
    note: 'Soft, bland, energy-dense during recovery.',
  },
  {
    id: 'dengue',
    label: 'Dengue',
    highlight: true,
    diets: ['soft', 'high-protein', 'general'],
    nutrientCaps: {},
    nutrientTargets: { calories: 2100, protein: 70, carbs: 250, fat: 55 },
    vitamins: ['Vitamin C', 'Folate'],
    minerals: ['Iron', 'Fluids'],
    preferTags: ['high-protein', 'soft-texture'],
    avoidTags: ['fried', 'hard-texture'],
    note: 'Hydration-friendly soft diet with protein support.',
  },
  {
    id: 'malaria',
    label: 'Malaria',
    diets: ['high-calorie', 'soft', 'general'],
    nutrientCaps: {},
    nutrientTargets: { calories: 2100, protein: 65, carbs: 270, fat: 55 },
    vitamins: ['Vitamin C'],
    minerals: ['Iron'],
    preferTags: ['high-calorie'],
    avoidTags: ['spicy'],
    note: 'Supportive calorie intake while febrile.',
  },
  {
    id: 'hep-a',
    label: 'Hepatitis A',
    diets: ['bland', 'soft', 'low-fat'],
    nutrientCaps: { fat: 15 },
    nutrientTargets: { calories: 1800, protein: 55, carbs: 250, fat: 30 },
    vitamins: ['Vitamin K', 'B-complex'],
    minerals: [],
    preferTags: ['bland'],
    avoidTags: ['fried', 'spicy', 'dairy-heavy'],
    note: 'Low-fat, bland liver-friendly meals.',
  },
]

export const COMORBIDITIES = [
  {
    id: 'dyslipidemia',
    label: 'Dyslipidemia',
    group: 'general',
    diets: ['cardiac', 'diabetic', 'general'],
    nutrientCaps: { fat: 20 },
    nutrientTargets: { calories: 1800, protein: 60, carbs: 200, fat: 40 },
    vitamins: ['Vitamin E'],
    minerals: [],
    avoidTags: ['fried'],
    preferTags: [],
    note: 'Limit saturated fat and fried items.',
  },
  {
    id: 'htn',
    label: 'HTN',
    group: 'general',
    highlight: true,
    diets: ['cardiac', 'low-sodium', 'general'],
    nutrientCaps: { sodium: 600 },
    nutrientTargets: { calories: 1800, protein: 60, carbs: 210, fat: 45 },
    vitamins: ['Vitamin C'],
    minerals: ['Potassium', 'Magnesium'],
    avoidTags: ['high-sodium', 'fried'],
    preferTags: ['low-sodium'],
    note: 'Low-sodium cardiac pathway.',
  },
  {
    id: 'dm',
    label: 'DM',
    group: 'general',
    highlight: true,
    diets: ['diabetic', 'cardiac', 'general'],
    nutrientCaps: { carbs: 55, sugar: 12 },
    nutrientTargets: { calories: 1800, protein: 65, carbs: 180, fat: 50 },
    vitamins: ['Vitamin D', 'B12'],
    minerals: ['Chromium', 'Magnesium'],
    avoidTags: ['high-sugar', 'fried'],
    preferTags: [],
    note: 'Controlled carbs and sugars.',
  },
  {
    id: 'obesity',
    label: 'Obesity',
    group: 'general',
    diets: ['diabetic', 'cardiac', 'general'],
    nutrientCaps: { calories: 400, fat: 18 },
    nutrientTargets: { calories: 1600, protein: 70, carbs: 160, fat: 40 },
    vitamins: [],
    minerals: [],
    avoidTags: ['fried', 'high-calorie'],
    preferTags: ['high-protein'],
    note: 'Calorie-aware portions with protein priority.',
  },
  {
    id: 'fatty-liver',
    label: 'Fatty liver',
    group: 'general',
    diets: ['bland', 'cardiac', 'general'],
    nutrientCaps: { fat: 15 },
    nutrientTargets: { calories: 1700, protein: 60, carbs: 200, fat: 35 },
    vitamins: ['Vitamin E'],
    minerals: [],
    avoidTags: ['fried', 'high-calorie'],
    preferTags: [],
    note: 'Low-fat, liver-sparing meals.',
  },
  {
    id: 'ckd',
    label: 'CKD',
    group: 'general',
    diets: ['renal', 'low-sodium'],
    nutrientCaps: { sodium: 500, potassium: 600, protein: 25 },
    nutrientTargets: { calories: 1800, protein: 45, carbs: 220, fat: 50 },
    vitamins: [],
    minerals: ['Controlled potassium', 'Controlled phosphorus'],
    avoidTags: ['high-potassium', 'high-protein', 'dairy-heavy'],
    preferTags: ['low-sodium'],
    note: 'Renal limits on Na, K, and protein.',
  },
  {
    id: 'thyroid',
    label: 'Thyroid',
    group: 'general',
    diets: ['general', 'high-protein'],
    nutrientCaps: {},
    nutrientTargets: { calories: 1900, protein: 65, carbs: 220, fat: 55 },
    vitamins: ['Vitamin D', 'B12'],
    minerals: ['Iodine', 'Selenium'],
    avoidTags: [],
    preferTags: [],
    note: 'Balanced intake; avoid extreme goitrogen-heavy patterns.',
  },
]

export const CANCERS = [
  {
    id: 'ca-breast',
    label: 'Breast cancer',
    group: 'cancer',
    diets: ['high-protein', 'high-calorie', 'soft', 'general'],
    nutrientCaps: {},
    nutrientTargets: { calories: 2200, protein: 80, carbs: 260, fat: 65 },
    vitamins: ['Vitamin D', 'Antioxidants'],
    minerals: ['Zinc'],
    preferTags: ['high-protein', 'high-calorie'],
    avoidTags: ['fried'],
    note: 'Protein-forward supportive nutrition.',
  },
  {
    id: 'ca-lung',
    label: 'Lung cancer',
    group: 'cancer',
    diets: ['high-protein', 'high-calorie', 'soft'],
    nutrientCaps: {},
    nutrientTargets: { calories: 2300, protein: 85, carbs: 270, fat: 70 },
    vitamins: ['Vitamin C', 'Vitamin D'],
    minerals: ['Zinc'],
    preferTags: ['high-protein', 'high-calorie', 'soft-texture'],
    avoidTags: ['hard-texture'],
    note: 'Energy-dense soft meals for intake support.',
  },
  {
    id: 'ca-colorectal',
    label: 'Colorectal',
    group: 'cancer',
    diets: ['soft', 'bland', 'high-protein'],
    nutrientCaps: { fat: 20 },
    nutrientTargets: { calories: 2000, protein: 70, carbs: 240, fat: 50 },
    vitamins: ['Folate', 'Vitamin D'],
    minerals: ['Iron'],
    preferTags: ['soft-texture', 'bland'],
    avoidTags: ['spicy', 'hard-texture'],
    note: 'Gentle GI textures with protein support.',
  },
  {
    id: 'ca-prostate',
    label: 'Prostate',
    group: 'cancer',
    diets: ['cardiac', 'general', 'high-protein'],
    nutrientCaps: { fat: 22 },
    nutrientTargets: { calories: 2000, protein: 70, carbs: 230, fat: 55 },
    vitamins: ['Vitamin D', 'Lycopene'],
    minerals: ['Selenium', 'Zinc'],
    preferTags: ['high-protein'],
    avoidTags: ['fried'],
    note: 'Balanced supportive diet with lean protein.',
  },
  {
    id: 'ca-cervical',
    label: 'Cervical',
    group: 'cancer',
    diets: ['high-protein', 'high-calorie', 'general'],
    nutrientCaps: {},
    nutrientTargets: { calories: 2100, protein: 75, carbs: 250, fat: 60 },
    vitamins: ['Folate', 'Vitamin C'],
    minerals: ['Iron'],
    preferTags: ['high-protein', 'high-calorie'],
    avoidTags: [],
    note: 'Supportive calorie and protein density.',
  },
  {
    id: 'ca-oral',
    label: 'Oral',
    group: 'cancer',
    diets: ['soft', 'pureed', 'liquid', 'high-calorie'],
    nutrientCaps: {},
    nutrientTargets: { calories: 2200, protein: 80, carbs: 260, fat: 70 },
    vitamins: ['Vitamin C', 'Vitamin A'],
    minerals: ['Zinc'],
    preferTags: ['soft-texture', 'high-calorie'],
    avoidTags: ['hard-texture', 'spicy'],
    note: 'Soft/pureed textures for oral comfort.',
  },
]

export const RELIGION_PREFS = [
  { id: 'none', label: 'No restriction', filters: {} },
  { id: 'vegetarian', label: 'Vegetarian family', filters: { vegetarianOnly: true } },
  { id: 'jain', label: 'Jain', filters: { vegetarianOnly: true, noRoot: true } },
  { id: 'halal', label: 'Halal-friendly', filters: { noPork: true, noBeef: true } },
  { id: 'no-beef-pork', label: 'No beef / pork', filters: { noPork: true, noBeef: true } },
  { id: 'fasting', label: 'Fasting window', filters: { lightPreferred: true } },
]

const ALL_DIAGNOSIS = [...INFECTIONS, ...COMORBIDITIES, ...CANCERS]

export function getDiagnosisByIds(ids = []) {
  return ALL_DIAGNOSIS.filter((d) => ids.includes(d.id))
}

/** Merge diagnosis selections into diet rules + nutrient targets */
export function buildDiagnosisRules(diagnosisIds = []) {
  const selected = getDiagnosisByIds(diagnosisIds)
  if (!selected.length) {
    return {
      diets: ['general', 'cardiac', 'diabetic', 'high-protein', 'soft'],
      avoidTags: [],
      preferTags: [],
      nutrientCaps: {},
      nutrientTargets: { calories: 2000, protein: 60, carbs: 250, fat: 55 },
      vitamins: [],
      minerals: [],
      notes: ['Standard hospital menu applies.'],
      pathways: ['general'],
    }
  }

  const diets = new Set()
  const avoidTags = new Set()
  const preferTags = new Set()
  const nutrientCaps = {}
  const nutrientTargets = {}
  const vitamins = new Set()
  const minerals = new Set()
  const notes = []
  const pathways = []

  for (const d of selected) {
    d.diets?.forEach((x) => diets.add(x))
    d.avoidTags?.forEach((x) => avoidTags.add(x))
    d.preferTags?.forEach((x) => preferTags.add(x))
    d.vitamins?.forEach((x) => vitamins.add(x))
    d.minerals?.forEach((x) => minerals.add(x))
    notes.push(d.note)
    pathways.push(d.label)
    Object.entries(d.nutrientCaps || {}).forEach(([k, v]) => {
      nutrientCaps[k] = nutrientCaps[k] == null ? v : Math.min(nutrientCaps[k], v)
    })
    Object.entries(d.nutrientTargets || {}).forEach(([k, v]) => {
      // Average-ish merge: take max calorie/protein targets, min fat/carb when conflicting
      if (k === 'calories' || k === 'protein') {
        nutrientTargets[k] = nutrientTargets[k] == null ? v : Math.max(nutrientTargets[k], v)
      } else {
        nutrientTargets[k] = nutrientTargets[k] == null ? v : Math.round((nutrientTargets[k] + v) / 2)
      }
    })
  }

  return {
    diets: [...diets],
    avoidTags: [...avoidTags],
    preferTags: [...preferTags],
    nutrientCaps,
    nutrientTargets,
    vitamins: [...vitamins],
    minerals: [...minerals],
    notes,
    pathways,
  }
}
