/**
 * Hospital food catalogue — static per-100g estimates for hackathon demo.
 * Calc UI shows only kcal / protein / carbs / fat.
 *
 * Primary references (rounded / simplified for cooked hospital trays; not a live API):
 * - ICMR–NIN Indian Food Composition Tables (IFCT) 2017
 *   Longvah T, Ananthan R, Bhaskarachary K, Venkaiah K.
 *   National Institute of Nutrition, ICMR, Hyderabad.
 *   https://www.nin.res.in/ebooks/IFCT2017_16122024.pdf
 * - USDA FoodData Central (generic cooked items: egg, chicken, tofu, oil, etc.)
 *   https://fdc.nal.usda.gov/
 *
 * Dietitian must approve all plans. Not for clinical dosing without verification.
 */

export const NUTRIENT_SOURCES = [
  {
    id: 'ifct2017',
    label: 'ICMR–NIN Indian Food Composition Tables (IFCT) 2017',
    detail:
      'Longvah T, Ananthan R, Bhaskarachary K, Venkaiah K. National Institute of Nutrition, ICMR, Hyderabad.',
    url: 'https://www.nin.res.in/ebooks/IFCT2017_16122024.pdf',
  },
  {
    id: 'usda',
    label: 'USDA FoodData Central',
    detail: 'Generic cooked / prepared item references for egg, chicken, tofu, oils, etc.',
    url: 'https://fdc.nal.usda.gov/',
  },
]

export const FOOD_DB = [
  { id: 'egg', name: 'Egg (boiled)', group: 'protein', veg: false, kcal: 147, protein: 13.3, carbs: 1, fat: 10, allergens: ['egg'] },
  { id: 'paneer', name: 'Paneer', group: 'protein', veg: true, kcal: 265, protein: 18, carbs: 1.2, fat: 20, allergens: ['dairy'] },
  { id: 'tofu', name: 'Tofu', group: 'protein', veg: true, kcal: 76, protein: 8, carbs: 1.9, fat: 4.8, allergens: ['soy'] },
  { id: 'dal', name: 'Cooked dal', group: 'protein', veg: true, kcal: 116, protein: 9, carbs: 20, fat: 0.4, allergens: [] },
  { id: 'chicken', name: 'Chicken (cooked)', group: 'protein', veg: false, kcal: 165, protein: 31, carbs: 0, fat: 3.6, allergens: [] },
  { id: 'fish', name: 'Fish (cooked)', group: 'protein', veg: false, kcal: 120, protein: 22, carbs: 0, fat: 3, allergens: ['seafood'] },
  { id: 'curd', name: 'Plain curd', group: 'dairy', veg: true, kcal: 60, protein: 3.5, carbs: 4.5, fat: 3.3, allergens: ['dairy'] },
  { id: 'milk', name: 'Milk', group: 'dairy', veg: true, kcal: 65, protein: 3.2, carbs: 5, fat: 3.5, allergens: ['dairy'] },
  { id: 'rice', name: 'Cooked rice', group: 'cereal', veg: true, kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, allergens: [] },
  { id: 'roti', name: 'Roti / chapati', group: 'cereal', veg: true, kcal: 300, protein: 8, carbs: 55, fat: 5, allergens: ['gluten'] },
  { id: 'khichdi', name: 'Moong khichdi', group: 'cereal', veg: true, kcal: 120, protein: 4.5, carbs: 20, fat: 2.5, allergens: [] },
  { id: 'veg', name: 'Cooked mixed vegetables', group: 'veg', veg: true, kcal: 45, protein: 2, carbs: 8, fat: 0.5, allergens: [] },
  { id: 'glv', name: 'Green leafy vegetables', group: 'veg', veg: true, kcal: 35, protein: 3, carbs: 5, fat: 0.4, allergens: [] },
  { id: 'fruit', name: 'Soft fruit', group: 'fruit', veg: true, kcal: 60, protein: 0.8, carbs: 14, fat: 0.2, allergens: [] },
  { id: 'oil', name: 'Cooking oil', group: 'fat', veg: true, kcal: 900, protein: 0, carbs: 0, fat: 100, allergens: [] },
  { id: 'soup', name: 'Clear vegetable soup', group: 'liquid', veg: true, kcal: 25, protein: 1, carbs: 4, fat: 0.5, allergens: [] },
  { id: 'porridge', name: 'Ragi porridge', group: 'liquid', veg: true, kcal: 80, protein: 2, carbs: 15, fat: 1, allergens: [] },
]

export function getFood(id) {
  return FOOD_DB.find((f) => f.id === id) || null
}

export function calcNutrients(items = []) {
  const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  for (const it of items) {
    const food = getFood(it.foodId)
    if (!food) continue
    const m = (Number(it.grams) || 0) / 100
    totals.kcal += food.kcal * m
    totals.protein += food.protein * m
    totals.carbs += food.carbs * m
    totals.fat += food.fat * m
  }
  return {
    kcal: Math.round(totals.kcal),
    protein: Math.round(totals.protein * 10) / 10,
    carbs: Math.round(totals.carbs * 10) / 10,
    fat: Math.round(totals.fat * 10) / 10,
  }
}

export const DIET_CATEGORIES = [
  { id: 'normal', label: 'Normal / regular' },
  { id: 'high_protein', label: 'High protein' },
  { id: 'low_protein', label: 'Low protein' },
  { id: 'diabetic', label: 'Diabetic' },
  { id: 'renal', label: 'Renal (CKD)' },
  { id: 'cardiac', label: 'Cardiac (Na-restricted)' },
  { id: 'hepatic', label: 'Hepatic' },
  { id: 'postop', label: 'Postoperative' },
  { id: 'other', label: 'Others' },
]

export const ORAL_INTAKE = [
  { id: 'allowed', label: 'Oral intake allowed' },
  { id: 'npo', label: 'NPO (nothing by mouth)' },
]

export const FEEDING_ROUTES = [
  { id: 'oral', label: 'Oral' },
  { id: 'ng', label: 'NG tube' },
  { id: 'nj', label: 'NJ tube' },
  { id: 'peg', label: 'PEG' },
  { id: 'pn', label: 'Parenteral (PN)' },
]

export const ROUTE_AUTH = [
  { id: 'permitted', label: 'Permitted' },
  { id: 'withheld', label: 'Withheld' },
]

export const TEXTURES = [
  { id: 'regular', label: 'Regular' },
  { id: 'soft', label: 'Soft' },
  { id: 'puree', label: 'Puree' },
  { id: 'liquid', label: 'Liquid' },
]

export const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'snack', label: 'Snack' },
  { id: 'dinner', label: 'Dinner' },
]

export const WARDS = ['Ward 2B', 'Ward 3A', 'Ward 4C', 'ICU-1']

export const DISCREPANCY_REASONS = [
  { id: 'wrong_item', label: 'Wrong food item' },
  { id: 'missing_item', label: 'Missing food item' },
  { id: 'wrong_qty', label: 'Incorrect quantity' },
  { id: 'wrong_patient', label: 'Wrong patient' },
  { id: 'instruction', label: 'Special instruction not followed' },
  { id: 'other', label: 'Other' },
]
