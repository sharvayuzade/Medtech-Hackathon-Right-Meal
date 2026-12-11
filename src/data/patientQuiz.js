/**
 * Patient yes/no prompts → food intake rules.
 * Copy lives in i18n; this file holds rule patches only.
 */

/** Compact Duo-style quiz for PatientPortal prefs (English prompts). */
export const PREF_DUO_QUESTIONS = [
  {
    id: 'veg_only',
    prompt: 'Vegetarian meals only?',
    hint: 'No meat, fish, or egg on your tray.',
    icon: '🥗',
  },
  {
    id: 'dairy',
    prompt: 'OK with milk / curd / paneer?',
    hint: 'Say No if dairy upsets you or you avoid it.',
    icon: '🥛',
  },
  {
    id: 'nuts',
    prompt: 'Are nuts OK?',
    hint: 'Say No for allergy or preference.',
    icon: '🥜',
  },
  {
    id: 'eggs',
    prompt: 'Are eggs OK?',
    hint: 'Skip if you avoid eggs (even if not fully veg).',
    icon: '🍳',
  },
  {
    id: 'onion_garlic',
    prompt: 'OK with onion & garlic?',
    hint: 'Say No for Jain-style / no onion-garlic trays.',
    icon: '🧅',
  },
  {
    id: 'soft',
    prompt: 'Need soft, easy-to-chew food?',
    hint: 'Gentle textures when swallowing is hard.',
    icon: '🥣',
  },
  {
    id: 'spicy',
    prompt: 'Want spicy food?',
    hint: 'Say No and we keep spice mild.',
    icon: '🌶️',
  },
  {
    id: 'warm_indian',
    prompt: 'Prefer warm Indian comfort food?',
    hint: 'Khichdi, idli, dal, rice…',
    icon: '🍛',
  },
]

/** Map Duo answers → vegetarian / dislikes / spice / notes for prefs form. */
export function prefsFromDuoAnswers(answers = {}) {
  let vegetarian = false
  const dislikes = []
  const noteBits = []
  let spice = 'mild'

  if (answers.veg_only === true) vegetarian = true
  if (answers.dairy === false) dislikes.push('Dairy', 'Paneer')
  if (answers.nuts === false) dislikes.push('Nuts')
  if (answers.eggs === false) dislikes.push('Egg')
  if (answers.onion_garlic === false) dislikes.push('Onion', 'Garlic')
  if (answers.soft === true) noteBits.push('Prefer soft / easy-chew texture')
  if (answers.spicy === false) {
    spice = 'none'
    noteBits.push('No spicy items')
  } else if (answers.spicy === true) {
    spice = 'medium'
    noteBits.push('Spicy OK')
  }
  if (answers.warm_indian === true) noteBits.push('Prefer warm Indian comfort food')

  const uniq = [...new Set(dislikes.map((d) => d.trim()).filter(Boolean))]
  return {
    vegetarian,
    dislikes: vegetarian ? uniq.filter((d) => !/^(egg|fish|chicken|mutton)$/i.test(d)) : uniq,
    spice,
    notes: noteBits.join('; '),
  }
}

export const PATIENT_QUESTIONS = [
  {
    id: 'veg_only',
    promptKey: 'q_veg_only',
    hintKey: 'q_veg_only_hint',
    icon: '🥗',
    yes: { religion: 'vegetarian', tags: ['veg-only'] },
    no: { tags: [] },
  },
  {
    id: 'dairy',
    promptKey: 'q_dairy',
    hintKey: 'q_dairy_hint',
    icon: '🥛',
    yes: {},
    no: { allergens: ['dairy'], tags: ['no-dairy'] },
  },
  {
    id: 'nuts',
    promptKey: 'q_nuts',
    hintKey: 'q_nuts_hint',
    icon: '🥜',
    yes: {},
    no: { allergens: ['nuts'], tags: ['no-nuts'] },
  },
  {
    id: 'eggs',
    promptKey: 'q_eggs',
    hintKey: 'q_eggs_hint',
    icon: '🍳',
    yes: {},
    no: { allergens: ['egg'], tags: ['no-egg'] },
  },
  {
    id: 'seafood',
    promptKey: 'q_seafood',
    hintKey: 'q_seafood_hint',
    icon: '🐟',
    yes: {},
    no: { allergens: ['seafood'], tags: ['no-seafood'] },
  },
  {
    id: 'soft',
    promptKey: 'q_soft',
    hintKey: 'q_soft_hint',
    icon: '🥣',
    yes: { texture: 'soft', tags: ['soft-needed'] },
    no: { texture: 'regular' },
  },
  {
    id: 'spicy',
    promptKey: 'q_spicy',
    hintKey: 'q_spicy_hint',
    icon: '🌶️',
    yes: { preferencesBoost: 'spicy ok', tags: ['likes-spicy'] },
    no: { avoidTags: ['spicy'], tags: ['no-spicy'] },
  },
  {
    id: 'light',
    promptKey: 'q_light',
    hintKey: 'q_light_hint',
    icon: '🍃',
    yes: { preferences: 'light', tags: ['light-meal'] },
    no: {},
  },
  {
    id: 'warm_indian',
    promptKey: 'q_warm_indian',
    hintKey: 'q_warm_indian_hint',
    icon: '🍛',
    yes: { preferences: 'warm Indian food', tags: ['indian-comfort'] },
    no: {},
  },
  {
    id: 'protein',
    promptKey: 'q_protein',
    hintKey: 'q_protein_hint',
    icon: '💪',
    yes: { preferences: 'high protein', diagnosisIds: ['tb'], tags: ['want-protein'] },
    no: {},
  },
]

const emptyProfile = () => ({
  name: 'Bedside patient',
  ward: 'Ward 3A',
  bed: '12',
  religion: 'none',
  allergens: [],
  avoidTags: [],
  texture: 'regular',
  slot: 'lunch',
  preferences: '',
  diagnosisIds: ['dm'],
  tags: [],
  answers: {},
})

export function buildProfileFromAnswers(answers, base = {}) {
  const profile = {
    ...emptyProfile(),
    ...base,
    allergens: [],
    avoidTags: [],
    tags: [],
    preferences: '',
    answers: { ...answers },
  }

  const prefBits = []

  for (const q of PATIENT_QUESTIONS) {
    const choice = answers[q.id]
    if (choice == null) continue
    const patch = choice ? q.yes : q.no

    if (patch.religion) profile.religion = patch.religion
    if (patch.texture) profile.texture = patch.texture
    if (patch.allergens) {
      profile.allergens = [...new Set([...profile.allergens, ...patch.allergens])]
    }
    if (patch.avoidTags) {
      profile.avoidTags = [...new Set([...profile.avoidTags, ...patch.avoidTags])]
    }
    if (patch.tags) profile.tags = [...new Set([...profile.tags, ...patch.tags])]
    if (patch.preferences) prefBits.push(patch.preferences)
    if (patch.preferencesBoost) prefBits.push(patch.preferencesBoost)
    if (patch.diagnosisIds) {
      profile.diagnosisIds = [...new Set([...(profile.diagnosisIds || []), ...patch.diagnosisIds])]
    }
  }

  profile.preferences = prefBits.join(', ')
  return profile
}

/** @param t i18n translate fn */
export function summarizeRules(profile, t = (k, v) => k) {
  const lines = []
  if (profile.religion === 'vegetarian') lines.push(t('rule_veg'))
  if (profile.allergens?.length) {
    lines.push(t('rule_avoid', { list: profile.allergens.join(', ') }))
  }
  if (profile.texture === 'soft') lines.push(t('rule_soft'))
  if (profile.avoidTags?.includes('spicy')) lines.push(t('rule_nospicy'))
  if (profile.tags?.includes('light-meal')) lines.push(t('rule_light'))
  if (profile.tags?.includes('indian-comfort')) lines.push(t('rule_indian'))
  if (profile.tags?.includes('want-protein')) lines.push(t('rule_protein'))
  if (!lines.length) lines.push(t('rule_standard'))
  return lines
}
