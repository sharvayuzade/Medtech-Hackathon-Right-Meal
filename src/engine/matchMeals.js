import { MEALS } from '../data/meals'
import { buildDiagnosisRules, RELIGION_PREFS } from '../data/diagnosisDiets'
import { hospitalStore } from '../data/hospital'

/**
 * Deterministic clinical validation — diagnosis → diet → nutrients → policy gates.
 */

function textureOk(meal, texture) {
  if (!texture || texture === 'regular') return true
  if (texture === 'soft') return ['soft', 'pureed', 'liquid'].includes(meal.texture)
  if (texture === 'pureed') return ['pureed', 'liquid'].includes(meal.texture)
  if (texture === 'liquid') return meal.texture === 'liquid'
  return true
}

function religionFilters(religionId) {
  return RELIGION_PREFS.find((r) => r.id === religionId)?.filters || {}
}

function validateMeal(meal, { rules, allergens, texture, policy, religion, extraAvoidTags = [] }) {
  const failures = []
  const passes = []
  const filters = religionFilters(religion)
  const mergedAvoid = [...new Set([...(rules.avoidTags || []), ...extraAvoidTags])]

  if (policy.vegetarianKitchen && !meal.vegetarian) {
    failures.push('Hospital vegetarian kitchen policy')
  } else if (filters.vegetarianOnly && !meal.vegetarian) {
    failures.push('Family/religion requires vegetarian')
  } else if (meal.vegetarian) {
    passes.push('Vegetarian-compatible')
  }

  if (filters.noRoot && meal.containsRoot) {
    failures.push('Jain restriction: root vegetables')
  }

  const allergenHit = meal.allergens.find((a) => allergens.includes(a))
  if (allergenHit) {
    failures.push(`Contains allergen: ${allergenHit}`)
  } else if (meal.allergens.length) {
    passes.push('No listed patient allergens')
  } else {
    passes.push('Allergen-free item')
  }

  const dietMatch = meal.diets.some((d) => rules.diets.includes(d))
  if (!dietMatch) {
    failures.push('Outside prescribed diet pathways')
  } else {
    passes.push('Matches clinical diet pathway')
  }

  const badTag = meal.tags.find((t) => mergedAvoid.includes(t))
  if (badTag) {
    failures.push(`Restricted tag: ${badTag}`)
  } else {
    passes.push('Clears restricted food tags')
  }

  if (!textureOk(meal, texture)) {
    failures.push(`Texture "${meal.texture}" not allowed for order`)
  } else {
    passes.push(`Texture OK (${meal.texture})`)
  }

  for (const [key, cap] of Object.entries(rules.nutrientCaps || {})) {
    const value = meal.nutrients[key]
    if (value != null && value > cap) {
      failures.push(`${key} ${value} exceeds limit ${cap}`)
    } else if (value != null) {
      passes.push(`${key} within limit (${value}/${cap})`)
    }
  }

  return { compliant: failures.length === 0, failures, passes }
}

function scoreMeal(meal, { rules, preferences, policy, religion }) {
  let score = 70
  const filters = religionFilters(religion)

  const preferHits = meal.tags.filter((t) => rules.preferTags.includes(t)).length
  score += preferHits * 8

  if (filters.lightPreferred && meal.nutrients.calories < 320) score += 8

  const pref = (preferences || '').toLowerCase()
  const allowPrefs = policy.hospitalModel === 'private'

  if (allowPrefs && pref) {
    if (/light|small|less heavy/.test(pref)) score += meal.nutrients.calories < 300 ? 10 : -5
    if (/protein|muscle|strength/.test(pref)) score += meal.nutrients.protein >= 20 ? 12 : -4
    if (/veg|vegetarian|plant/.test(pref)) score += meal.vegetarian ? 10 : -20
    if (/warm|hot|comfort/.test(pref)) {
      score += /stew|soup|khichdi|oats|broth|compote/i.test(meal.name) ? 6 : 0
    }
    if (/indian|desi/.test(pref)) {
      score += /idli|khichdi|dal|jeera|sambar|curd|paneer/i.test(meal.name) ? 10 : 0
    }
  }

  if (meal.nutrients.sodium > 500) score -= 4
  return Math.max(0, Math.min(100, score))
}

export function refineQueryHint(text, policy) {
  if (policy?.hospitalModel === 'government') {
    return ['Government model: standardized ranking (preferences limited)']
  }
  const t = (text || '').toLowerCase()
  const hints = []
  if (/light|small|less heavy/.test(t)) hints.push('Prefer lighter calorie options')
  if (/protein|muscle|strength/.test(t)) hints.push('Boost protein ranking')
  if (/veg|vegetarian|plant/.test(t)) hints.push('Down-rank non-vegetarian items')
  if (/indian|desi|home/.test(t)) hints.push('Prefer familiar Indian textures')
  if (/warm|hot|comfort/.test(t)) hints.push('Prefer warm comfort dishes')
  if (!hints.length && t.trim()) hints.push('Re-ranking with your note')
  return hints
}

export function matchMeals(patient, policyOverride) {
  const {
    diagnosisIds = [],
    allergens = [],
    texture = 'regular',
    slot = 'lunch',
    preferences = '',
    religion = 'none',
    avoidTags: extraAvoidTags = [],
  } = patient

  const policy = policyOverride || hospitalStore.getState().policy
  const rules = buildDiagnosisRules(diagnosisIds)
  const pool = MEALS.filter((m) => m.slot === slot)

  const evaluated = pool.map((meal) => {
    const validation = validateMeal(meal, {
      rules,
      allergens,
      texture,
      policy,
      religion,
      extraAvoidTags,
    })
    const score = validation.compliant
      ? scoreMeal(meal, { rules, preferences, policy, religion })
      : 0
    return {
      meal,
      ...validation,
      score,
      rankReason: validation.compliant
        ? buildRankReason(meal, rules, preferences, score, policy)
        : validation.failures[0],
    }
  })

  // Log blocked as near-miss candidates only when explicitly requested via patient flag
  const approved = evaluated.filter((e) => e.compliant).sort((a, b) => b.score - a.score)
  const blocked = evaluated
    .filter((e) => !e.compliant)
    .sort((a, b) => a.meal.name.localeCompare(b.meal.name))

  return {
    rules,
    approved,
    blocked,
    topPick: approved[0] || null,
    refineHints: refineQueryHint(preferences, policy),
    policy,
  }
}

function buildRankReason(meal, rules, preferences, score, policy) {
  const bits = [`Fit score ${score}`]
  const preferHits = meal.tags.filter((t) => rules.preferTags.includes(t))
  if (preferHits.length) bits.push(`supports ${preferHits.join(', ')}`)
  if (policy.hospitalModel === 'private' && preferences?.trim()) bits.push('aligned with your note')
  return bits.join(' · ')
}

export function logBlockedNearMisses(patient, blocked) {
  blocked.slice(0, 3).forEach((item) => {
    hospitalStore.addNearMiss({
      type: 'meal-blocked',
      at: 'Just now',
      detail: `${item.meal.name} blocked for ${patient.name || 'patient'} — ${item.failures[0]}`,
      ward: patient.ward || '—',
    })
  })
}
