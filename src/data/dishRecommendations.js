import { FOOD_DB, getFood } from './foodDatabase'

/**
 * Hospital-style dish cards keyed by main ingredient (foodId).
 * Each ingredient exposes 4–5 recommendable dishes for patient craving flow.
 */
export const DISH_CATALOG = [
  // Paneer
  { id: 'd-paneer-bhurji', name: 'Soft paneer bhurji', foodId: 'paneer', veg: true, mealSlots: ['breakfast', 'lunch', 'dinner'], blurb: 'Scrambled, low-oil, soft texture', tags: ['paneer', 'पनीर'] },
  { id: 'd-paneer-tikka-soft', name: 'Soft paneer tikka (steamed)', foodId: 'paneer', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Mild spice, no charcoal', tags: ['paneer', 'पनीर'] },
  { id: 'd-palak-paneer', name: 'Palak paneer (low salt)', foodId: 'paneer', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Blended greens + soft cubes', tags: ['paneer', 'पनीर', 'palak'] },
  { id: 'd-paneer-curry-mild', name: 'Mild paneer curry', foodId: 'paneer', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Light gravy, hospital spice', tags: ['paneer', 'पनीर'] },
  { id: 'd-paneer-paratha-soft', name: 'Soft paneer stuffing (small)', foodId: 'paneer', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Small portion with soft roti', tags: ['paneer', 'पनीर'] },

  // Dal
  { id: 'd-moong-dal', name: 'Moong dal tadka (light)', foodId: 'dal', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Easy digest, mild tempering', tags: ['dal', 'डाळ', 'moong'] },
  { id: 'd-toor-dal', name: 'Toor dal (plain)', foodId: 'dal', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Classic hospital dal', tags: ['dal', 'डाळ', 'toor'] },
  { id: 'd-dal-soup', name: 'Dal soup', foodId: 'dal', veg: true, mealSlots: ['lunch', 'dinner', 'snack'], blurb: 'Thinned for soft diet', tags: ['dal', 'soup'] },
  { id: 'd-dal-khichdi-bowl', name: 'Dal-heavy khichdi bowl', foodId: 'dal', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Extra protein lentils', tags: ['dal', 'khichdi'] },
  { id: 'd-sambar-mild', name: 'Mild sambar', foodId: 'dal', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Soft veg + toor, low chilli', tags: ['dal', 'sambar'] },

  // Rice
  { id: 'd-plain-rice', name: 'Soft steamed rice', foodId: 'rice', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Well-cooked grains', tags: ['rice', 'भात', 'chawal'] },
  { id: 'd-curd-rice', name: 'Curd rice (plain)', foodId: 'rice', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Cooling, easy on stomach', tags: ['rice', 'curd', 'dahi'] },
  { id: 'd-veg-pulao-soft', name: 'Soft veg pulao', foodId: 'rice', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Minimal oil, soft veg', tags: ['rice', 'pulao'] },
  { id: 'd-lemon-rice-mild', name: 'Mild lemon rice', foodId: 'rice', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Light tempering', tags: ['rice', 'lemon'] },
  { id: 'd-rice-kanji', name: 'Rice kanji / pej', foodId: 'rice', veg: true, mealSlots: ['breakfast', 'dinner'], blurb: 'Liquid-soft recovery bowl', tags: ['rice', 'kanji', 'pej'] },

  // Roti
  { id: 'd-phulka', name: 'Soft phulka', foodId: 'roti', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'No ghee overload', tags: ['roti', 'chapati', 'फुलका'] },
  { id: 'd-jowar-roti', name: 'Soft jowar roti', foodId: 'roti', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Millet option', tags: ['roti', 'jowar'] },
  { id: 'd-missi-soft', name: 'Soft missi roti (small)', foodId: 'roti', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Besan blend, mild', tags: ['roti', 'missi'] },
  { id: 'd-roti-roll-veg', name: 'Veg soft roti roll', foodId: 'roti', veg: true, mealSlots: ['snack', 'lunch'], blurb: 'Soft veg wrap', tags: ['roti', 'wrap'] },
  { id: 'd-broken-wheat-roti', name: 'Broken-wheat soft roti', foodId: 'roti', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Easier chew', tags: ['roti', 'dalia'] },

  // Chicken
  { id: 'd-chicken-stew', name: 'Chicken stew (soft)', foodId: 'chicken', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'Shredded, low spice', tags: ['chicken', 'कोंबडी'] },
  { id: 'd-chicken-soup', name: 'Clear chicken soup', foodId: 'chicken', veg: false, mealSlots: ['lunch', 'dinner', 'snack'], blurb: 'Broth-forward', tags: ['chicken', 'soup'] },
  { id: 'd-chicken-curry-mild', name: 'Mild chicken curry', foodId: 'chicken', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'Hospital spice level', tags: ['chicken'] },
  { id: 'd-chicken-khichdi', name: 'Chicken khichdi', foodId: 'chicken', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'One-bowl soft meal', tags: ['chicken', 'khichdi'] },
  { id: 'd-grilled-chicken-soft', name: 'Soft grilled chicken strips', foodId: 'chicken', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'No char, tender', tags: ['chicken'] },

  // Fish
  { id: 'd-fish-stew', name: 'Fish stew (deboned)', foodId: 'fish', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'Soft flakes, mild', tags: ['fish', 'मासा'] },
  { id: 'd-fish-curry-mild', name: 'Mild fish curry', foodId: 'fish', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'Light gravy', tags: ['fish'] },
  { id: 'd-steamed-fish', name: 'Steamed fish + veg', foodId: 'fish', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'Low oil', tags: ['fish'] },
  { id: 'd-fish-soup', name: 'Fish broth soup', foodId: 'fish', veg: false, mealSlots: ['lunch', 'snack'], blurb: 'Clear, soft diet', tags: ['fish', 'soup'] },
  { id: 'd-fish-khichdi', name: 'Fish khichdi', foodId: 'fish', veg: false, mealSlots: ['lunch', 'dinner'], blurb: 'Deboned mix', tags: ['fish', 'khichdi'] },

  // Egg
  { id: 'd-boiled-egg', name: 'Soft boiled egg', foodId: 'egg', veg: false, mealSlots: ['breakfast', 'snack'], blurb: 'Classic protein', tags: ['egg', 'अंडे'] },
  { id: 'd-egg-bhurji-soft', name: 'Soft egg bhurji', foodId: 'egg', veg: false, mealSlots: ['breakfast', 'lunch'], blurb: 'Low oil scramble', tags: ['egg'] },
  { id: 'd-egg-curry-mild', name: 'Mild egg curry', foodId: 'egg', veg: false, mealSlots: ['lunch', 'dinner'], blurb: '2 eggs, light gravy', tags: ['egg'] },
  { id: 'd-egg-drop-soup', name: 'Egg drop soup', foodId: 'egg', veg: false, mealSlots: ['lunch', 'snack'], blurb: 'Soft liquid protein', tags: ['egg', 'soup'] },
  { id: 'd-french-toast-soft', name: 'Soft French toast (small)', foodId: 'egg', veg: false, mealSlots: ['breakfast', 'snack'], blurb: 'Light, hospital portion', tags: ['egg', 'toast'] },

  // Curd / milk
  { id: 'd-plain-curd', name: 'Plain set curd', foodId: 'curd', veg: true, mealSlots: ['lunch', 'dinner', 'snack'], blurb: 'Cooling side', tags: ['curd', 'dahi', 'दही'] },
  { id: 'd-buttermilk', name: 'Chaas / buttermilk', foodId: 'curd', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Salted light', tags: ['curd', 'chaas', 'buttermilk'] },
  { id: 'd-raita-cucumber', name: 'Cucumber raita', foodId: 'curd', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Mild, no spice bomb', tags: ['curd', 'raita'] },
  { id: 'd-curd-bowl-fruit', name: 'Curd + soft fruit', foodId: 'curd', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Snack bowl', tags: ['curd', 'fruit'] },
  { id: 'd-lassi-plain', name: 'Plain lassi (small)', foodId: 'curd', veg: true, mealSlots: ['snack'], blurb: 'No sugar spike option', tags: ['curd', 'lassi'] },

  { id: 'd-warm-milk', name: 'Warm milk', foodId: 'milk', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Bedtime / snack', tags: ['milk', 'दूध'] },
  { id: 'd-milk-porridge', name: 'Milk porridge', foodId: 'milk', veg: true, mealSlots: ['breakfast'], blurb: 'Soft cereal + milk', tags: ['milk', 'porridge'] },
  { id: 'd-milk-shake-fruit', name: 'Soft fruit milkshake', foodId: 'milk', veg: true, mealSlots: ['snack'], blurb: 'Blended, no ice', tags: ['milk', 'fruit'] },
  { id: 'd-custard-light', name: 'Light milk custard', foodId: 'milk', veg: true, mealSlots: ['snack', 'dinner'], blurb: 'Soft dessert side', tags: ['milk', 'custard'] },
  { id: 'd-badam-milk-mild', name: 'Mild badam milk (no nuts if allergy)', foodId: 'milk', veg: true, mealSlots: ['snack'], blurb: 'Check allergy first', tags: ['milk', 'badam'] },

  // Khichdi / veg / soup / tofu / fruit / glv / porridge
  { id: 'd-moong-khichdi', name: 'Classic moong khichdi', foodId: 'khichdi', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Default recovery bowl', tags: ['khichdi', 'खिचडी'] },
  { id: 'd-masala-khichdi-mild', name: 'Mild masala khichdi', foodId: 'khichdi', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Soft veg mix-in', tags: ['khichdi'] },
  { id: 'd-khichdi-ghee-drop', name: 'Khichdi + ghee drop', foodId: 'khichdi', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Calories + comfort', tags: ['khichdi'] },
  { id: 'd-oats-khichdi', name: 'Oats khichdi style', foodId: 'khichdi', veg: true, mealSlots: ['breakfast', 'lunch'], blurb: 'Soft alternate grain', tags: ['khichdi', 'oats'] },
  { id: 'd-veg-khichdi', name: 'Vegetable khichdi', foodId: 'khichdi', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Extra soft veg', tags: ['khichdi', 'veg'] },

  { id: 'd-mixed-veg', name: 'Soft mixed vegetables', foodId: 'veg', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Stewed, bite-soft', tags: ['veg', 'भाजी', 'sabzi'] },
  { id: 'd-lauki-sabzi', name: 'Lauki sabzi', foodId: 'veg', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Light, renal-friendly lean', tags: ['veg', 'lauki'] },
  { id: 'd-carrot-beans', name: 'Carrot–beans soft fry', foodId: 'veg', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Minimal oil', tags: ['veg'] },
  { id: 'd-veg-stew', name: 'Vegetable stew', foodId: 'veg', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Coconut-light optional', tags: ['veg', 'stew'] },
  { id: 'd-aloo-jeera-soft', name: 'Soft aloo jeera', foodId: 'veg', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Well-cooked potato', tags: ['veg', 'aloo'] },

  { id: 'd-palak-saag', name: 'Soft palak saag', foodId: 'glv', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Blended greens', tags: ['glv', 'palak', 'spinach'] },
  { id: 'd-methi-soft', name: 'Soft methi sabzi', foodId: 'glv', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Mild bitter greens', tags: ['glv', 'methi'] },
  { id: 'd-glv-dal', name: 'Greens + dal mix', foodId: 'glv', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Iron + protein', tags: ['glv', 'dal'] },
  { id: 'd-spinach-soup', name: 'Spinach soup', foodId: 'glv', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Sieved soft', tags: ['glv', 'soup'] },
  { id: 'd-fenugreek-paratha-soft', name: 'Soft methi roti side', foodId: 'glv', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Small portion', tags: ['glv', 'methi'] },

  { id: 'd-tofu-bhurji', name: 'Tofu bhurji', foodId: 'tofu', veg: true, mealSlots: ['breakfast', 'lunch'], blurb: 'Dairy-free scramble', tags: ['tofu', 'soya'] },
  { id: 'd-tofu-curry', name: 'Mild tofu curry', foodId: 'tofu', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Soft cubes', tags: ['tofu'] },
  { id: 'd-tofu-stir-soft', name: 'Soft tofu stir', foodId: 'tofu', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Low oil', tags: ['tofu'] },
  { id: 'd-tofu-soup', name: 'Tofu vegetable soup', foodId: 'tofu', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Clear bowl', tags: ['tofu', 'soup'] },
  { id: 'd-tofu-rice-bowl', name: 'Tofu + rice bowl', foodId: 'tofu', veg: true, mealSlots: ['lunch', 'dinner'], blurb: 'Simple plate', tags: ['tofu', 'rice'] },

  { id: 'd-fruit-bowl', name: 'Soft fruit bowl', foodId: 'fruit', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Ripe banana / papaya', tags: ['fruit', 'फळ'] },
  { id: 'd-stewed-apple', name: 'Stewed apple', foodId: 'fruit', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Warm soft fruit', tags: ['fruit', 'apple'] },
  { id: 'd-banana-mash', name: 'Banana mash', foodId: 'fruit', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Easy swallow', tags: ['fruit', 'banana'] },
  { id: 'd-papaya-cubes', name: 'Papaya cubes', foodId: 'fruit', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Soft digestive', tags: ['fruit', 'papaya'] },
  { id: 'd-fruit-custard-light', name: 'Light fruit custard', foodId: 'fruit', veg: true, mealSlots: ['snack'], blurb: 'Check dairy allergy', tags: ['fruit', 'custard'] },

  { id: 'd-clear-soup', name: 'Clear vegetable soup', foodId: 'soup', veg: true, mealSlots: ['lunch', 'dinner', 'snack'], blurb: 'Warm starter', tags: ['soup', 'सूप'] },
  { id: 'd-tomato-soup-mild', name: 'Mild tomato soup', foodId: 'soup', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Sieved', tags: ['soup', 'tomato'] },
  { id: 'd-sweetcorn-soup', name: 'Sweetcorn soup (soft)', foodId: 'soup', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Blended kernels', tags: ['soup', 'corn'] },
  { id: 'd-mushroom-soup', name: 'Mushroom soup', foodId: 'soup', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Cream-light optional', tags: ['soup', 'mushroom'] },
  { id: 'd-hot-n-sour-mild', name: 'Mild hot-n-sour (no chilli burn)', foodId: 'soup', veg: true, mealSlots: ['lunch', 'snack'], blurb: 'Hospital mild', tags: ['soup'] },

  { id: 'd-ragi-porridge', name: 'Ragi porridge', foodId: 'porridge', veg: true, mealSlots: ['breakfast'], blurb: 'Calcium-forward soft', tags: ['porridge', 'ragi', 'पेज'] },
  { id: 'd-oats-porridge', name: 'Oats porridge', foodId: 'porridge', veg: true, mealSlots: ['breakfast'], blurb: 'Warm bowl', tags: ['porridge', 'oats'] },
  { id: 'd-dalia', name: 'Broken wheat dalia', foodId: 'porridge', veg: true, mealSlots: ['breakfast', 'dinner'], blurb: 'Savoury or plain', tags: ['porridge', 'dalia'] },
  { id: 'd-suji-upma-soft', name: 'Soft suji upma', foodId: 'porridge', veg: true, mealSlots: ['breakfast', 'snack'], blurb: 'Extra soft', tags: ['porridge', 'upma'] },
  { id: 'd-semolina-porridge', name: 'Semolina milk porridge', foodId: 'porridge', veg: true, mealSlots: ['breakfast'], blurb: 'Check dairy', tags: ['porridge', 'suji'] },
]

const CRAVING_ALIASES = [
  { re: /paneer|पनीर|panir/i, foodId: 'paneer' },
  { re: /dal|डाळ|daal|sambar|lentil/i, foodId: 'dal' },
  { re: /rice|chawal|भात|bhaat|pulao/i, foodId: 'rice' },
  { re: /roti|chapati|phulka|फुलका|bhakri/i, foodId: 'roti' },
  { re: /chicken|कोंबडी|murg/i, foodId: 'chicken' },
  { re: /fish|machli|मासा|machhi/i, foodId: 'fish' },
  { re: /\begg\b|anda|अंडे/i, foodId: 'egg' },
  { re: /curd|dahi|दही|raita|chaas|lassi|buttermilk/i, foodId: 'curd' },
  { re: /\bmilk\b|doodh|दूध/i, foodId: 'milk' },
  { re: /khichdi|खिचडी|khichri/i, foodId: 'khichdi' },
  { re: /sabzi|भाजी|veg(?:etable)?s?\b|lauki|aloo/i, foodId: 'veg' },
  { re: /palak|spinach|methi|greens|glv/i, foodId: 'glv' },
  { re: /tofu|soya\s*chunks?/i, foodId: 'tofu' },
  { re: /fruit|फळ|banana|papaya|apple/i, foodId: 'fruit' },
  { re: /soup|सूप/i, foodId: 'soup' },
  { re: /porridge|ragi|dalia|pej|पेज|oats|upma/i, foodId: 'porridge' },
]

export function detectFoodIdFromCraving(text = '') {
  const q = String(text).trim()
  if (!q) return null
  for (const row of CRAVING_ALIASES) {
    if (row.re.test(q)) return row.foodId
  }
  const lower = q.toLowerCase()
  const byName = FOOD_DB.find(
    (f) => lower.includes(f.name.toLowerCase()) || lower.includes(f.id),
  )
  return byName?.id || null
}

export function getDish(id) {
  return DISH_CATALOG.find((d) => d.id === id) || null
}

/**
 * Return up to 5 dish recommendations for a craving / food item.
 * Respects vegetarian + allergy filters when provided.
 */
export function recommendDishes({
  cravingText = '',
  foodId: foodIdIn,
  vegetarian = false,
  allergies = [],
  mealSlot = '',
  limit = 5,
} = {}) {
  const foodId = foodIdIn || detectFoodIdFromCraving(cravingText)
  if (!foodId) {
    return { foodId: null, food: null, dishes: [], reason: 'no_match' }
  }

  const food = getFood(foodId)
  let pool = DISH_CATALOG.filter((d) => d.foodId === foodId)

  if (vegetarian) pool = pool.filter((d) => d.veg)

  // Block dishes whose base food allergens collide
  const allergySet = new Set((allergies || []).map((a) => a.toLowerCase()))
  pool = pool.filter((d) => {
    const base = getFood(d.foodId)
    return !(base?.allergens || []).some((a) => allergySet.has(String(a).toLowerCase()))
  })

  if (mealSlot) {
    const slotted = pool.filter((d) => (d.mealSlots || []).includes(mealSlot))
    if (slotted.length >= 3) pool = slotted
  }

  const dishes = pool.slice(0, limit)
  return {
    foodId,
    food,
    dishes,
    reason: dishes.length ? 'ok' : 'filtered_empty',
  }
}

export function cravingFoodOptions({ vegetarian = false } = {}) {
  return FOOD_DB.filter((f) => f.id !== 'oil' && (!vegetarian || f.veg)).map((f) => ({
    id: f.id,
    name: f.name,
    veg: f.veg,
  }))
}
