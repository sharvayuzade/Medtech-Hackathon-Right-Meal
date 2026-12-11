import { MICRONUTRIENTS } from './clinicalCaps'
import { foodConflictsWithPrefs } from './patientPrefs'
import { ninReferenceGrams } from './ninHouseholdMeasures'

/**
 * Hospital food catalogue — static per-100g / per-100ml estimates for hackathon demo.
 * Calc UI shows only kcal / protein / carbs / fat.
 *
 * Preferred source hierarchy (demo estimates, not live API pulls):
 * 1. ICMR–NIN IFCT 2017 — Indian raw ingredients
 * 2. Indian Nutrient Databank (INDB) — prepared Indian recipes (illustrative)
 * 3. USDA FoodData Central — gaps / cooked generics
 * 4. Manufacturer labels — ONS / whey
 *
 * Dietitian must approve all plans. Not for clinical dosing without verification.
 *
 * Texture rules:
 * - soft → soft solids (+ optional liquids); easy-chew hospital items
 * - puree → mashable / blended solids + liquids
 * - liquid / clear_liquid / full_liquid → liquids only (no roti/rice/paneer cubes)
 */

export const NUTRIENT_SOURCES = [
  {
    id: 'nin_dgi2024',
    label: 'ICMR–NIN Dietary Guidelines for Indians (2024)',
    detail:
      'Raw quantities & household measures (Annexure I/II, adult & pregnancy charts). Not cooked yields.',
    url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf',
  },
  {
    id: 'ifct2017',
    label: 'ICMR–NIN Indian Food Composition Tables (IFCT 2017)',
    detail:
      'Longvah T, Ananthan R, Bhaskarachary K, Venkaiah K. National Institute of Nutrition, ICMR, Hyderabad.',
    url: 'https://www.nin.res.in/ebooks/IFCT2017_16122024.pdf',
  },
  {
    id: 'indb',
    label: 'Indian Nutrient Databank (INDB)',
    detail: 'Prepared Indian recipes — soups, porridges, soft dishes (demo estimates).',
    url: 'https://www.anuvaad.org.in/indian-nutrient-databank/',
  },
  {
    id: 'usda',
    label: 'USDA FoodData Central',
    detail: 'Generic cooked / prepared item references for egg, chicken, tofu, oils, etc.',
    url: 'https://fdc.nal.usda.gov/',
  },
  {
    id: 'label',
    label: 'Manufacturer nutrition label',
    detail: 'Commercial ONS / protein powders — use exact product variant in production.',
    url: 'https://fdc.nal.usda.gov/',
  },
  {
    id: 'recipe_est',
    label: 'Hospital recipe estimate (IFCT/USDA/INDB ingredients)',
    detail: 'Prepared soft/liquid recipes estimated from ingredient tables for demo.',
    url: 'https://www.nin.res.in/ebooks/IFCT2017_16122024.pdf',
  },
]

/**
 * textures: which Rx textures may include this item
 * liquidClass: clear | full | fortified (null for solids)
 * softGroup: protein | cereal | veg | fruit | dairy | fat for Soft picker
 * source: key in NUTRIENT_SOURCES
 */
export const FOOD_DB = [
  // —— Soft solids ——
  { id: 'egg', name: 'Egg (soft boiled)', group: 'protein', softGroup: 'protein', veg: false, kcal: 147, protein: 13.3, carbs: 1, fat: 10, allergens: ['egg'], textures: ['regular', 'soft'], liquidClass: null, source: 'usda' },
  { id: 'soft-egg-bhurji', name: 'Soft egg bhurji (low oil)', group: 'protein', softGroup: 'protein', veg: false, kcal: 160, protein: 12, carbs: 1.5, fat: 12, allergens: ['egg'], textures: ['soft', 'regular'], liquidClass: null, source: 'recipe_est' },
  { id: 'paneer', name: 'Soft paneer cubes', group: 'protein', softGroup: 'protein', veg: true, kcal: 265, protein: 18, carbs: 1.2, fat: 20, allergens: ['dairy'], textures: ['regular', 'soft'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-paneer-bhurji', name: 'Soft paneer bhurji', group: 'protein', softGroup: 'protein', veg: true, kcal: 180, protein: 12, carbs: 4, fat: 12, allergens: ['dairy'], textures: ['soft', 'regular'], liquidClass: null, source: 'recipe_est' },
  { id: 'tofu', name: 'Soft tofu', group: 'protein', softGroup: 'protein', veg: true, kcal: 76, protein: 8, carbs: 1.9, fat: 4.8, allergens: ['soy'], textures: ['regular', 'soft', 'puree'], liquidClass: null, source: 'usda' },
  { id: 'dal', name: 'Well-cooked soft dal', group: 'protein', softGroup: 'protein', veg: true, kcal: 116, protein: 9, carbs: 20, fat: 0.4, allergens: [], textures: ['regular', 'soft', 'puree'], liquidClass: null, source: 'ifct2017' },
  { id: 'chicken', name: 'Soft shredded chicken', group: 'protein', softGroup: 'protein', veg: false, kcal: 165, protein: 31, carbs: 0, fat: 3.6, allergens: [], textures: ['regular', 'soft'], liquidClass: null, source: 'usda' },
  { id: 'soft-mince-chicken', name: 'Soft minced chicken', group: 'protein', softGroup: 'protein', veg: false, kcal: 155, protein: 28, carbs: 0, fat: 4, allergens: [], textures: ['soft', 'puree'], liquidClass: null, source: 'usda' },
  { id: 'fish', name: 'Soft flaked fish (deboned)', group: 'protein', softGroup: 'protein', veg: false, kcal: 120, protein: 22, carbs: 0, fat: 3, allergens: ['seafood'], textures: ['regular', 'soft'], liquidClass: null, source: 'usda' },
  { id: 'soft-fish-stew', name: 'Soft fish stew pieces', group: 'protein', softGroup: 'protein', veg: false, kcal: 110, protein: 18, carbs: 2, fat: 3.5, allergens: ['seafood'], textures: ['soft'], liquidClass: null, source: 'recipe_est' },
  { id: 'curd', name: 'Plain soft curd', group: 'dairy', softGroup: 'dairy', veg: true, kcal: 60, protein: 3.5, carbs: 4.5, fat: 3.3, allergens: ['dairy'], textures: ['regular', 'soft', 'puree'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-paneer-raita', name: 'Soft curd raita', group: 'dairy', softGroup: 'dairy', veg: true, kcal: 55, protein: 3, carbs: 5, fat: 2.5, allergens: ['dairy'], textures: ['soft', 'regular'], liquidClass: null, source: 'recipe_est' },
  { id: 'rice', name: 'Soft overcooked rice', group: 'cereal', softGroup: 'cereal', veg: true, kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, allergens: [], textures: ['regular', 'soft'], liquidClass: null, source: 'ifct2017' },
  { id: 'roti', name: 'Soft phulka (no hard edges)', group: 'cereal', softGroup: 'cereal', veg: true, kcal: 300, protein: 8, carbs: 55, fat: 5, allergens: ['gluten'], textures: ['regular', 'soft'], liquidClass: null, source: 'ifct2017' },
  { id: 'khichdi', name: 'Soft moong khichdi', group: 'cereal', softGroup: 'cereal', veg: true, kcal: 120, protein: 4.5, carbs: 20, fat: 2.5, allergens: [], textures: ['regular', 'soft', 'puree'], liquidClass: null, source: 'indb' },
  { id: 'soft-idli', name: 'Soft idli', group: 'cereal', softGroup: 'cereal', veg: true, kcal: 120, protein: 3.5, carbs: 24, fat: 0.5, allergens: [], textures: ['soft', 'regular'], liquidClass: null, source: 'indb' },
  { id: 'soft-upma', name: 'Soft suji upma', group: 'cereal', softGroup: 'cereal', veg: true, kcal: 140, protein: 3.5, carbs: 22, fat: 4, allergens: ['gluten'], textures: ['soft', 'regular'], liquidClass: null, source: 'indb' },
  { id: 'soft-dalia', name: 'Soft broken-wheat dalia', group: 'cereal', softGroup: 'cereal', veg: true, kcal: 110, protein: 3.5, carbs: 20, fat: 1.5, allergens: ['gluten'], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'indb' },
  { id: 'soft-sevai', name: 'Soft rice sevai', group: 'cereal', softGroup: 'cereal', veg: true, kcal: 115, protein: 2, carbs: 25, fat: 0.5, allergens: [], textures: ['soft', 'regular'], liquidClass: null, source: 'recipe_est' },
  { id: 'veg', name: 'Soft cooked mixed vegetables', group: 'veg', softGroup: 'veg', veg: true, kcal: 45, protein: 2, carbs: 8, fat: 0.5, allergens: [], textures: ['regular', 'soft', 'puree'], liquidClass: null, source: 'ifct2017' },
  { id: 'glv', name: 'Soft cooked leafy greens', group: 'veg', softGroup: 'veg', veg: true, kcal: 35, protein: 3, carbs: 5, fat: 0.4, allergens: [], textures: ['regular', 'soft', 'puree'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-lauki', name: 'Soft lauki sabzi', group: 'veg', softGroup: 'veg', veg: true, kcal: 30, protein: 0.8, carbs: 5, fat: 0.5, allergens: [], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-aloo', name: 'Soft mashed potato', group: 'veg', softGroup: 'veg', veg: true, kcal: 90, protein: 1.8, carbs: 18, fat: 1.5, allergens: [], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'usda' },
  { id: 'soft-carrot', name: 'Soft stewed carrot', group: 'veg', softGroup: 'veg', veg: true, kcal: 40, protein: 0.8, carbs: 8, fat: 0.3, allergens: [], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-pumpkin', name: 'Soft pumpkin pieces', group: 'veg', softGroup: 'veg', veg: true, kcal: 35, protein: 1, carbs: 7, fat: 0.2, allergens: [], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-beans', name: 'Soft French beans', group: 'veg', softGroup: 'veg', veg: true, kcal: 35, protein: 1.8, carbs: 6, fat: 0.2, allergens: [], textures: ['soft', 'regular'], liquidClass: null, source: 'ifct2017' },
  { id: 'fruit', name: 'Ripe soft fruit (banana/papaya)', group: 'fruit', softGroup: 'fruit', veg: true, kcal: 60, protein: 0.8, carbs: 14, fat: 0.2, allergens: [], textures: ['regular', 'soft', 'puree'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-stewed-apple', name: 'Stewed soft apple', group: 'fruit', softGroup: 'fruit', veg: true, kcal: 55, protein: 0.3, carbs: 14, fat: 0.2, allergens: [], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'usda' },
  { id: 'soft-banana-mash', name: 'Banana mash', group: 'fruit', softGroup: 'fruit', veg: true, kcal: 90, protein: 1.1, carbs: 23, fat: 0.3, allergens: [], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-papaya', name: 'Soft papaya cubes', group: 'fruit', softGroup: 'fruit', veg: true, kcal: 40, protein: 0.5, carbs: 10, fat: 0.2, allergens: [], textures: ['soft', 'regular'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-custard-set', name: 'Soft set custard', group: 'dairy', softGroup: 'dairy', veg: true, kcal: 100, protein: 4, carbs: 12, fat: 4, allergens: ['dairy', 'egg'], textures: ['soft', 'puree'], liquidClass: null, source: 'recipe_est' },
  { id: 'soft-kheer', name: 'Soft rice kheer (spoonable)', group: 'dairy', softGroup: 'dairy', veg: true, kcal: 120, protein: 3.5, carbs: 18, fat: 3.5, allergens: ['dairy'], textures: ['soft', 'puree'], liquidClass: null, source: 'indb' },
  { id: 'oil', name: 'Cooking oil / ghee drop', group: 'fat', softGroup: 'fat', veg: true, kcal: 900, protein: 0, carbs: 0, fat: 100, allergens: [], textures: ['regular', 'soft', 'puree', 'liquid', 'clear_liquid', 'full_liquid'], liquidClass: null, source: 'ifct2017' },
  { id: 'soft-ghee', name: 'Ghee (tsp enrichment)', group: 'fat', softGroup: 'fat', veg: true, kcal: 900, protein: 0, carbs: 0, fat: 100, allergens: ['dairy'], textures: ['soft', 'puree', 'regular'], liquidClass: null, source: 'ifct2017' },

  // —— Clear liquids ——
  { id: 'soup', name: 'Clear vegetable broth', group: 'liquid', softGroup: null, veg: true, kcal: 15, protein: 0.5, carbs: 2, fat: 0.2, allergens: [], textures: ['liquid', 'clear_liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'clear', source: 'recipe_est' },
  { id: 'liq-dal-water', name: 'Strained dal water', group: 'liquid', softGroup: null, veg: true, kcal: 20, protein: 1.2, carbs: 3, fat: 0.2, allergens: [], textures: ['liquid', 'clear_liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'clear', source: 'recipe_est' },
  { id: 'liq-chicken-broth', name: 'Clear chicken broth', group: 'liquid', softGroup: null, veg: false, kcal: 25, protein: 3, carbs: 1, fat: 0.8, allergens: [], textures: ['liquid', 'clear_liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'clear', source: 'usda' },
  { id: 'liq-apple-juice', name: 'Apple juice (strained)', group: 'liquid', softGroup: null, veg: true, kcal: 46, protein: 0.1, carbs: 11, fat: 0.1, allergens: [], textures: ['liquid', 'clear_liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'clear', source: 'usda' },
  { id: 'liq-coconut-water', name: 'Coconut water', group: 'liquid', softGroup: null, veg: true, kcal: 19, protein: 0.7, carbs: 3.7, fat: 0.2, allergens: [], textures: ['liquid', 'clear_liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'clear', source: 'ifct2017' },
  { id: 'liq-ors', name: 'ORS / electrolyte drink', group: 'liquid', softGroup: null, veg: true, kcal: 10, protein: 0, carbs: 2.5, fat: 0, allergens: [], textures: ['liquid', 'clear_liquid', 'full_liquid'], liquidClass: 'clear', source: 'label' },
  { id: 'liq-barley', name: 'Barley water', group: 'liquid', softGroup: null, veg: true, kcal: 25, protein: 0.5, carbs: 5, fat: 0.1, allergens: ['gluten'], textures: ['liquid', 'clear_liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'clear', source: 'recipe_est' },

  // —— Full liquids ——
  { id: 'milk', name: 'Milk', group: 'dairy', softGroup: null, veg: true, kcal: 65, protein: 3.2, carbs: 5, fat: 3.5, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'full', source: 'ifct2017' },
  { id: 'liq-buttermilk', name: 'Buttermilk / chaas', group: 'dairy', softGroup: null, veg: true, kcal: 30, protein: 1.2, carbs: 3, fat: 1, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'full', source: 'indb' },
  { id: 'liq-lassi', name: 'Lassi (plain)', group: 'dairy', softGroup: null, veg: true, kcal: 55, protein: 2.5, carbs: 6, fat: 2, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'full', source: 'indb' },
  { id: 'liq-curd-smoothie', name: 'Curd smoothie', group: 'dairy', softGroup: null, veg: true, kcal: 70, protein: 3.8, carbs: 7, fat: 2.5, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'recipe_est' },
  { id: 'porridge', name: 'Ragi porridge (thin)', group: 'liquid', softGroup: null, veg: true, kcal: 80, protein: 2, carbs: 15, fat: 1, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'full', source: 'indb' },
  { id: 'liq-oats', name: 'Oats porridge (thin)', group: 'liquid', softGroup: null, veg: true, kcal: 70, protein: 2.5, carbs: 12, fat: 1.5, allergens: ['gluten'], textures: ['liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'full', source: 'usda' },
  { id: 'liq-rice-kanji', name: 'Rice kanji / pej', group: 'liquid', softGroup: null, veg: true, kcal: 45, protein: 0.8, carbs: 10, fat: 0.2, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'indb' },
  { id: 'liq-sago', name: 'Sabudana porridge', group: 'liquid', softGroup: null, veg: true, kcal: 85, protein: 0.2, carbs: 21, fat: 0.1, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'indb' },
  { id: 'liq-dal-soup', name: 'Blended moong dal soup', group: 'liquid', softGroup: null, veg: true, kcal: 60, protein: 3.5, carbs: 8, fat: 1, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'indb' },
  { id: 'liq-pumpkin', name: 'Blended pumpkin soup', group: 'liquid', softGroup: null, veg: true, kcal: 40, protein: 1.2, carbs: 7, fat: 1, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'recipe_est' },
  { id: 'liq-tomato', name: 'Mild tomato soup (sieved)', group: 'liquid', softGroup: null, veg: true, kcal: 35, protein: 1, carbs: 6, fat: 0.8, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'full', source: 'indb' },
  { id: 'liq-spinach', name: 'Spinach soup (blended)', group: 'liquid', softGroup: null, veg: true, kcal: 30, protein: 2, carbs: 3, fat: 0.8, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'recipe_est' },
  { id: 'liq-banana-shake', name: 'Banana milkshake', group: 'liquid', softGroup: null, veg: true, kcal: 95, protein: 3, carbs: 15, fat: 2.5, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'recipe_est' },
  { id: 'liq-mango-shake', name: 'Mango milkshake', group: 'liquid', softGroup: null, veg: true, kcal: 90, protein: 2.8, carbs: 14, fat: 2.2, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'recipe_est' },
  { id: 'liq-egg-drop', name: 'Egg drop soup', group: 'liquid', softGroup: null, veg: false, kcal: 45, protein: 3.5, carbs: 1, fat: 2.5, allergens: ['egg'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'usda' },
  { id: 'liq-custard', name: 'Soft milk custard (pourable)', group: 'liquid', softGroup: null, veg: true, kcal: 95, protein: 3.5, carbs: 12, fat: 3.5, allergens: ['dairy', 'egg'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'full', source: 'recipe_est' },
  { id: 'liq-soy-milk', name: 'Soy milk', group: 'dairy', softGroup: null, veg: true, kcal: 45, protein: 3.2, carbs: 3, fat: 2, allergens: ['soy'], textures: ['liquid', 'full_liquid', 'soft', 'puree', 'regular'], liquidClass: 'full', source: 'usda' },

  // —— Fortified ——
  { id: 'liq-whey', name: 'Whey protein drink', group: 'liquid', softGroup: null, veg: true, kcal: 100, protein: 20, carbs: 3, fat: 1.5, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'fortified', source: 'label' },
  { id: 'liq-ensure', name: 'ONS drink (Ensure-type)', group: 'liquid', softGroup: null, veg: true, kcal: 100, protein: 4, carbs: 13, fat: 3.5, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'fortified', source: 'label' },
  { id: 'liq-protinex', name: 'Protinex-type malted drink', group: 'liquid', softGroup: null, veg: true, kcal: 90, protein: 8, carbs: 12, fat: 1, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'fortified', source: 'label' },
  { id: 'liq-pb-shake', name: 'Peanut-butter milkshake', group: 'liquid', softGroup: null, veg: true, kcal: 140, protein: 6, carbs: 10, fat: 8, allergens: ['dairy', 'nuts'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'fortified', source: 'recipe_est' },
  { id: 'liq-ragi-fort', name: 'Fortified ragi malt (milk + milk powder)', group: 'liquid', softGroup: null, veg: true, kcal: 110, protein: 5, carbs: 16, fat: 3, allergens: ['dairy'], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'fortified', source: 'recipe_est' },
  { id: 'liq-hp-chicken', name: 'Blended high-protein chicken soup', group: 'liquid', softGroup: null, veg: false, kcal: 70, protein: 8, carbs: 3, fat: 2.5, allergens: [], textures: ['liquid', 'full_liquid', 'soft', 'puree'], liquidClass: 'fortified', source: 'recipe_est' },
]

export function getFood(id) {
  return FOOD_DB.find((f) => f.id === id) || null
}

export function isLiquidTexture(texture) {
  return texture === 'liquid' || texture === 'clear_liquid' || texture === 'full_liquid'
}

export function isSoftTexture(texture) {
  return texture === 'soft'
}

export function isPureeTexture(texture) {
  return texture === 'puree'
}

/** Foods allowed for a doctor-prescribed texture */
export function foodsForTexture(texture = 'regular') {
  const t = texture || 'regular'
  return FOOD_DB.filter((f) => {
    const allowed = f.textures || ['regular', 'soft']
    if (t === 'clear_liquid') return allowed.includes('clear_liquid') && f.liquidClass === 'clear'
    if (t === 'full_liquid') {
      return (
        allowed.includes('full_liquid') &&
        (f.liquidClass === 'clear' || f.liquidClass === 'full' || f.liquidClass === 'fortified')
      )
    }
    if (t === 'liquid') {
      return (
        allowed.includes('liquid') &&
        (f.liquidClass === 'clear' || f.liquidClass === 'full' || f.liquidClass === 'fortified')
      )
    }
    return allowed.includes(t)
  })
}

export function groupLiquidFoods(foods) {
  const clear = foods.filter((f) => f.liquidClass === 'clear')
  const full = foods.filter((f) => f.liquidClass === 'full')
  const fortified = foods.filter((f) => f.liquidClass === 'fortified')
  const other = foods.filter((f) => !f.liquidClass)
  return { clear, full, fortified, other }
}

/** Soft texture: soft solids first, then optional liquids */
export function groupSoftFoods(foods) {
  const solids = foods.filter((f) => !f.liquidClass)
  const liquids = foods.filter((f) => !!f.liquidClass)
  const by = (g) => solids.filter((f) => f.softGroup === g)
  return {
    protein: by('protein'),
    cereal: by('cereal'),
    veg: by('veg'),
    fruit: by('fruit'),
    dairy: by('dairy'),
    fat: by('fat'),
    otherSolids: solids.filter((f) => !f.softGroup),
    liquids,
  }
}

export function defaultTrayItems(texture = 'regular', allergies = [], prefs = {}) {
  const pool = foodsForTexture(texture)
  const safe = (id) => {
    const food = getFood(id)
    if (!food || !pool.some((f) => f.id === id)) return false
    if (food.allergens?.some((a) => allergies.includes(a))) return false
    return foodConflictsWithPrefs(food, prefs).ok
  }

  let ids
  if (texture === 'clear_liquid') {
    ids = ['soup', 'liq-dal-water', 'liq-apple-juice', 'liq-coconut-water']
  } else if (isLiquidTexture(texture)) {
    ids = prefs.vegetarian
      ? ['liq-dal-soup', 'porridge', 'liq-soy-milk', 'soup', 'liq-pumpkin']
      : ['liq-dal-soup', 'porridge', 'milk', 'liq-banana-shake', 'soup']
  } else if (texture === 'puree') {
    ids = ['khichdi', 'dal', 'soft-aloo', 'curd', 'soft-banana-mash']
  } else if (texture === 'soft') {
    ids = prefs.vegetarian
      ? ['khichdi', 'dal', 'soft-lauki', 'curd', 'soft-idli', 'fruit']
      : ['khichdi', 'dal', 'soft-lauki', 'curd', 'soft-idli', 'fruit']
  } else {
    ids = ['khichdi', 'dal', 'veg', 'curd', 'fruit']
  }

  // If dairy disliked, swap milk/curd defaults
  const dislikes = (prefs.dislikes || []).map((d) => String(d).toLowerCase())
  const noDairy = dislikes.some((d) => ['dairy', 'milk', 'curd', 'paneer'].includes(d))
  if (noDairy) {
    ids = ids.map((id) => {
      if (id === 'curd' || id === 'milk') return prefs.vegetarian ? 'tofu' : 'dal'
      if (id === 'liq-banana-shake') return 'liq-dal-soup'
      return id
    })
  }

  const unique = [...new Set(ids.filter(safe))]
  return unique.map((foodId) => {
    const ninG = ninReferenceGrams(foodId)
    return {
      foodId,
      grams: ninG || (isLiquidTexture(texture) ? 200 : 100),
    }
  })
}

export function calcNutrients(items = []) {
  const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, k: 0, p: 0, na: 0, fluidMl: 0 }
  for (const it of items) {
    const food = getFood(it.foodId)
    if (!food) continue
    const m = (Number(it.grams) || 0) / 100
    totals.kcal += food.kcal * m
    totals.protein += food.protein * m
    totals.carbs += food.carbs * m
    totals.fat += food.fat * m
    const micro = MICRONUTRIENTS[it.foodId] || { k: 0, p: 0, na: 0, fluidMl: 0 }
    totals.k += micro.k * m
    totals.p += micro.p * m
    totals.na += micro.na * m
    // fluids: liquids count grams≈ml; solids use estimated retained fluid fraction
    if (food.liquidClass) totals.fluidMl += Number(it.grams) || 0
    else totals.fluidMl += micro.fluidMl * m
  }
  return {
    kcal: Math.round(totals.kcal),
    protein: Math.round(totals.protein * 10) / 10,
    carbs: Math.round(totals.carbs * 10) / 10,
    fat: Math.round(totals.fat * 10) / 10,
    k: Math.round(totals.k),
    p: Math.round(totals.p),
    na: Math.round(totals.na),
    fluidMl: Math.round(totals.fluidMl),
  }
}

export function foodAllergenConflict(foodId, allergies = []) {
  const food = getFood(foodId)
  if (!food) return null
  const hit = food.allergens?.find((a) => allergies.includes(a))
  return hit ? { food, allergen: hit } : null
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
  { id: 'regular', label: 'Regular (solids OK)' },
  { id: 'soft', label: 'Soft' },
  { id: 'puree', label: 'Puree' },
  { id: 'full_liquid', label: 'Full liquid' },
  { id: 'clear_liquid', label: 'Clear liquid' },
  { id: 'liquid', label: 'Liquid (clear + full + fortified)' },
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
