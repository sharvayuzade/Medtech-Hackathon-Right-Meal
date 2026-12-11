import { DIET_CATEGORIES, getFood } from './foodDatabase'

export const RESTRICTION_LABELS = {
  low_sodium: 'Low salt / low sodium',
  low_sugar: 'Low sugar / carb-aware',
  low_fat: 'Low fat',
  low_potassium: 'Low potassium',
  low_phosphorus: 'Low phosphorus',
  fluid_restrict: 'Fluid restriction',
  high_protein: 'High protein',
  low_protein: 'Low protein',
  no_dairy: 'Avoid dairy',
  soft_only: 'Soft foods only',
  no_fried: 'No fried food',
}

export function dietCategoryLabel(id) {
  return DIET_CATEGORIES.find((d) => d.id === id)?.label || id || 'Regular diet'
}

export function restrictionLabels(restrictions = []) {
  return restrictions.map((r) => RESTRICTION_LABELS[r] || r.replace(/_/g, ' '))
}

/** Doctor-facing recommendation chips from Rx + category */
export function doctorRecommendationChips(rx = {}) {
  const chips = []
  const cat = rx.dietCategory
  if (cat === 'cardiac' || (rx.restrictions || []).includes('low_sodium')) {
    chips.push('Low salt')
  }
  if (cat === 'high_protein' || (rx.restrictions || []).includes('high_protein')) {
    chips.push('High protein')
  }
  if (cat === 'low_protein' || (rx.restrictions || []).includes('low_protein')) {
    chips.push('Controlled / low protein')
  }
  if (cat === 'diabetic' || (rx.restrictions || []).includes('low_sugar')) {
    chips.push('Low sugar · carb-controlled')
  }
  if (cat === 'renal') {
    chips.push('Renal-friendly (watch K / P / salt)')
  }
  if (cat === 'hepatic') {
    chips.push('Hepatic diet · soft if needed')
  }
  if (cat === 'postop') {
    chips.push('Post-op recovery diet')
  }
  if (rx.texture && rx.texture !== 'regular') {
    chips.push(`${rx.texture} texture`)
  }
  for (const label of restrictionLabels(rx.restrictions || [])) {
    if (!chips.some((c) => c.toLowerCase().includes(label.split('/')[0].trim().toLowerCase()))) {
      chips.push(label)
    }
  }
  return [...new Set(chips)]
}

export function mealItemsLabel(items = []) {
  return items
    .map((it) => {
      const food = getFood(it.foodId)
      const name = food?.name || it.foodId
      return it.grams ? `${name} (${it.grams}g)` : name
    })
    .filter(Boolean)
}

/** Build a take-home plan snapshot from active Rx + latest approved plans + dietitian notes */
export function buildDischargePlan({
  patient,
  rx,
  mealPlans = [],
  dietitianHomeNotes = '',
  author = 'Dietitian',
} = {}) {
  const approved = mealPlans
    .filter((m) => m.patientId === patient?.id && m.status === 'approved' && !m.superseded)
    .slice(0, 4)

  const homeMeals =
    approved.length > 0
      ? approved.map((m) => ({
          mealSlot: m.mealSlot,
          mealDate: m.mealDate,
          items: mealItemsLabel(m.items),
          prepNotes: m.prepNotes || '',
          spiceLevel: m.spiceLevel || '',
        }))
      : defaultHomeMealsForCategory(rx?.dietCategory)

  const doctorChips = doctorRecommendationChips(rx || {})

  return {
    patientId: patient.id,
    patientName: patient.name,
    diagnosis: patient.diagnosis || '',
    dischargedAt: new Date().toISOString(),
    doctor: {
      dietCategory: rx?.dietCategory || 'normal',
      dietCategoryLabel: dietCategoryLabel(rx?.dietCategory),
      texture: rx?.texture || 'regular',
      restrictions: rx?.restrictions || [],
      clinicalNotes: rx?.clinicalNotes || '',
      recommendations: doctorChips,
      author: rx?.author || 'Doctor',
    },
    dietitian: {
      homeMeals,
      dailyTips: defaultTipsForCategory(rx?.dietCategory, rx?.restrictions || []),
      homeNotes:
        dietitianHomeNotes ||
        'Continue the pattern from your hospital trays at home. Prefer home-cooked food; avoid street fried snacks for 1–2 weeks.',
      followUp: 'OPD dietitian review in 7–14 days if appetite or weight drops.',
      author,
    },
  }
}

function defaultHomeMealsForCategory(category) {
  const map = {
    renal: [
      { mealSlot: 'breakfast', items: ['Ragi / oats porridge', 'Soft fruit'], prepNotes: 'Low salt' },
      { mealSlot: 'lunch', items: ['Soft rice', 'Moong dal', 'Lauki sabzi', 'Curd (if allowed)'], prepNotes: 'No extra salt' },
      { mealSlot: 'dinner', items: ['Khichdi', 'Clear veg soup', 'Soft fruit'], prepNotes: 'Light evening plate' },
    ],
    cardiac: [
      { mealSlot: 'breakfast', items: ['Oats porridge', 'Fruit'], prepNotes: 'No added salt' },
      { mealSlot: 'lunch', items: ['Phulka', 'Dal', 'Mixed veg (low oil)', 'Salad'], prepNotes: 'Low salt · low fat' },
      { mealSlot: 'dinner', items: ['Soft rice / khichdi', 'Veg stew'], prepNotes: 'Early light dinner' },
    ],
    diabetic: [
      { mealSlot: 'breakfast', items: ['Besan / millet roti', 'Veg'], prepNotes: 'No sweetened drinks' },
      { mealSlot: 'lunch', items: ['Roti', 'Dal', 'Salad', 'Curd'], prepNotes: 'Portion-controlled carbs' },
      { mealSlot: 'dinner', items: ['Khichdi or roti + sabzi'], prepNotes: 'Avoid late sweets' },
    ],
    high_protein: [
      { mealSlot: 'breakfast', items: ['Egg / paneer / tofu scramble', 'Roti'], prepNotes: 'Protein at each meal' },
      { mealSlot: 'lunch', items: ['Dal', 'Chicken/fish or paneer', 'Rice/roti', 'Veg'], prepNotes: 'High protein' },
      { mealSlot: 'snack', items: ['Curd or buttermilk', 'Nuts if allowed'], prepNotes: 'Protein snack' },
      { mealSlot: 'dinner', items: ['Soft dal + roti/khichdi', 'Veg'], prepNotes: 'Easy digest evening' },
    ],
  }
  return (
    map[category] || [
      { mealSlot: 'breakfast', items: ['Porridge or soft roti', 'Fruit'], prepNotes: 'Home-cooked' },
      { mealSlot: 'lunch', items: ['Rice/roti', 'Dal', 'Sabzi', 'Curd'], prepNotes: 'Balanced plate' },
      { mealSlot: 'dinner', items: ['Khichdi or light roti-sabzi'], prepNotes: 'Light dinner' },
    ]
  )
}

function defaultTipsForCategory(category, restrictions = []) {
  const tips = [
    'Drink water as advised by your doctor (ask if you have fluid limits).',
    'Prefer freshly cooked food; reheat leftovers once only.',
    'Stop and call your care team if vomiting, severe swelling, or very low intake lasts >24h.',
  ]
  if (category === 'cardiac' || restrictions.includes('low_sodium')) {
    tips.unshift('Cook without extra salt; use lemon, herbs, and limited spices instead.')
  }
  if (category === 'high_protein' || restrictions.includes('high_protein')) {
    tips.unshift('Include a protein source (dal, paneer, egg, fish, chicken, tofu) at every meal.')
  }
  if (category === 'diabetic' || restrictions.includes('low_sugar')) {
    tips.unshift('Skip sugary drinks and sweets; keep rice/roti portions steady across the day.')
  }
  if (category === 'renal') {
    tips.unshift('Ask before using salt substitutes; many are high in potassium.')
  }
  return tips
}
