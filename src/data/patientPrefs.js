import { getFood } from './foodDatabase'

/** Map dislike chips / free-text → tokens matched against food id, name, allergens, group */
const DISLIKE_ALIASES = {
  dairy: ['dairy', 'milk', 'curd', 'paneer', 'cheese', 'lassi', 'buttermilk', 'whey', 'custard', 'kheer', 'raita', 'ghee'],
  egg: ['egg'],
  fish: ['fish', 'seafood'],
  seafood: ['fish', 'seafood', 'prawn'],
  chicken: ['chicken'],
  mutton: ['mutton', 'lamb'],
  meat: ['chicken', 'mutton', 'meat', 'mince'],
  soya: ['soy', 'soya', 'tofu'],
  soy: ['soy', 'soya', 'tofu'],
  tofu: ['tofu', 'soy'],
  nuts: ['nut', 'peanut', 'cashew'],
  mushroom: ['mushroom'],
  paneer: ['paneer'],
  brinjal: ['brinjal', 'eggplant', 'aubergine'],
  onion: ['onion'],
  garlic: ['garlic'],
  sweets: ['sweet', 'kheer', 'custard', 'shake', 'mango'],
}

function normalizeToken(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
}

function expandDislike(token) {
  const t = normalizeToken(token)
  if (!t) return []
  const aliases = DISLIKE_ALIASES[t] || []
  return [...new Set([t, ...aliases])]
}

function foodHaystack(food) {
  if (!food) return ''
  return [
    food.id,
    food.name,
    food.group,
    food.softGroup,
    ...(food.allergens || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

/**
 * @returns {{ ok: true } | { ok: false, reason: string }}
 */
export function foodConflictsWithPrefs(foodOrId, prefs = {}) {
  const food = typeof foodOrId === 'string' ? getFood(foodOrId) : foodOrId
  if (!food) return { ok: true }
  if (prefs.vegetarian && food.veg === false) {
    return { ok: false, reason: 'non-vegetarian (patient wants veg only)' }
  }
  const hay = foodHaystack(food)
  for (const dislike of prefs.dislikes || []) {
    const keys = expandDislike(dislike)
    if (keys.some((k) => k.length >= 3 && hay.includes(k))) {
      return { ok: false, reason: `patient dislikes “${dislike}”` }
    }
  }
  return { ok: true }
}

export function filterFoodsByPrefs(foods = [], prefs = {}) {
  return foods.filter((f) => foodConflictsWithPrefs(f, prefs).ok)
}

/** Drop tray lines that conflict with prefs (keeps custom items unless text conflicts). */
export function scrubTrayForPrefs(items = [], prefs = {}) {
  return items.filter((it) => {
    if (it.custom || String(it.foodId || '').startsWith('custom-')) {
      const label = `${it.label || ''} ${it.note || ''}`.toLowerCase()
      if (prefs.vegetarian && /\b(chicken|fish|egg|mutton|meat|seafood)\b/.test(label)) {
        return false
      }
      for (const dislike of prefs.dislikes || []) {
        const keys = expandDislike(dislike)
        if (keys.some((k) => k.length >= 3 && label.includes(k))) return false
      }
      return true
    }
    return foodConflictsWithPrefs(it.foodId, prefs).ok
  })
}

export function summarizePrefs(prefs = {}) {
  if (!prefs || (prefs.vegetarian == null && !(prefs.dislikes || []).length && !prefs.notes && !prefs.spice)) {
    return null
  }
  return {
    vegetarian: !!prefs.vegetarian,
    spice: prefs.spice || 'mild',
    dislikes: prefs.dislikes || [],
    notes: prefs.notes || '',
    updatedAt: prefs.updatedAt || null,
  }
}

export function prefsBannerLines(prefs = {}) {
  const s = summarizePrefs(prefs)
  if (!s) return []
  const lines = []
  lines.push(s.vegetarian ? 'Vegetarian only' : 'Mixed diet OK')
  if (s.spice === 'none') lines.push('No spice / mild')
  else if (s.spice === 'medium') lines.push('Spicy OK')
  else lines.push('Mild spice')
  if (s.dislikes.length) lines.push(`Skip: ${s.dislikes.join(', ')}`)
  if (s.notes) lines.push(s.notes)
  return lines
}

/** Localized pref chips for Doctor / Dietitian banners (`t` from useI18n). */
export function prefsBannerLinesLocalized(prefs = {}, t = (k) => k) {
  const s = summarizePrefs(prefs)
  if (!s) return []
  const lines = []
  lines.push(s.vegetarian ? t('pref_veg_only') : t('pref_mixed'))
  if (s.spice === 'none') lines.push(t('pref_spice_none'))
  else if (s.spice === 'medium') lines.push(t('pref_spice_medium'))
  else lines.push(t('pref_spice_mild'))
  if (s.dislikes.length) {
    const pretty = s.dislikes.map((d) => {
      const key = `allergy_${normalizeToken(d)}`
      const translated = t(key)
      return translated === key ? d : translated
    })
    lines.push(t('pref_skip', { list: pretty.join(', ') }))
  }
  if (s.notes) lines.push(s.notes)
  return lines
}

/** Ward 4C → localized “Ward 4C”; ICU-1 stays as-is. */
export function formatWardLabel(ward, t = (k) => k) {
  const w = String(ward || '').trim()
  if (!w) return ''
  const m = w.match(/^ward\s+(.+)$/i)
  if (m) return `${t('ward')} ${m[1]}`
  return w
}

export function formatAllergyList(allergies = [], t = (k) => k) {
  if (!allergies.length) return t('none')
  return allergies
    .map((a) => {
      const key = `allergy_${normalizeToken(a)}`
      const translated = t(key)
      return translated === key ? a : translated
    })
    .join(', ')
}
