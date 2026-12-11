/** Clinical conditions and the diet rules they enforce */
export const CONDITIONS = [
  {
    id: 'diabetes',
    label: 'Diabetes / High Blood Sugar',
    diets: ['diabetic', 'cardiac', 'general'],
    nutrientCaps: { carbs: 55, sugar: 12 },
    avoidTags: ['high-sugar', 'fried'],
    note: 'Prefer low-GI carbs and controlled portions.',
  },
  {
    id: 'hypertension',
    label: 'Hypertension / Heart Disease',
    diets: ['cardiac', 'low-sodium', 'general'],
    nutrientCaps: { sodium: 600 },
    avoidTags: ['high-sodium', 'fried'],
    note: 'Keep sodium low; lean proteins preferred.',
  },
  {
    id: 'renal',
    label: 'Kidney / Renal Impairment',
    diets: ['renal', 'low-sodium'],
    nutrientCaps: { sodium: 500, potassium: 600, protein: 25 },
    avoidTags: ['high-potassium', 'high-protein', 'dairy-heavy'],
    note: 'Limit potassium, sodium, and protein load.',
  },
  {
    id: 'post-op',
    label: 'Post-Operative Recovery',
    diets: ['soft', 'liquid', 'general'],
    nutrientCaps: {},
    avoidTags: ['hard-texture', 'spicy', 'fried'],
    note: 'Soft, easy-to-digest textures only.',
  },
  {
    id: 'geriatric',
    label: 'Elderly / Frailty Risk',
    diets: ['high-protein', 'soft', 'general'],
    nutrientCaps: {},
    preferTags: ['high-protein', 'calcium-rich'],
    avoidTags: ['hard-texture'],
    note: 'Prioritize protein and easy chewing.',
  },
  {
    id: 'gi',
    label: 'GI Upset / Gastritis',
    diets: ['bland', 'soft', 'liquid'],
    nutrientCaps: { fat: 15 },
    avoidTags: ['spicy', 'fried', 'acidic', 'dairy-heavy'],
    note: 'Bland, low-fat, non-irritating foods.',
  },
  {
    id: 'malnutrition',
    label: 'Malnutrition / Low Intake',
    diets: ['high-protein', 'high-calorie', 'general'],
    nutrientCaps: {},
    preferTags: ['high-protein', 'high-calorie'],
    avoidTags: [],
    note: 'Boost calories and protein density.',
  },
  {
    id: 'general',
    label: 'General / No Special Diet',
    diets: ['general', 'cardiac', 'diabetic', 'high-protein', 'soft'],
    nutrientCaps: {},
    avoidTags: [],
    note: 'Standard hospital menu applies.',
  },
]

export const ALLERGENS = [
  { id: 'gluten', label: 'Gluten / Wheat' },
  { id: 'dairy', label: 'Dairy / Lactose' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'egg', label: 'Egg' },
  { id: 'soy', label: 'Soy' },
  { id: 'seafood', label: 'Seafood' },
]

export const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Breakfast', icon: '🌅' },
  { id: 'lunch', label: 'Lunch', icon: '☀️' },
  { id: 'dinner', label: 'Dinner', icon: '🌙' },
  { id: 'snack', label: 'Snack', icon: '🫖' },
]

export const TEXTURES = [
  { id: 'regular', label: 'Regular' },
  { id: 'soft', label: 'Soft' },
  { id: 'pureed', label: 'Pureed' },
  { id: 'liquid', label: 'Liquid / Clear' },
]
