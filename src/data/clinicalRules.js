/**
 * Disease packs + ICMR caps for portion recommendations.
 * Priority (applied in engine): lock → swallow/gut → organ → stage → disease → ICMR → prefs
 */

export const ICMR_CAPS = {
  saltG: 5,
  oilG: 30,
  addedSugarG: 25,
  cerealPulseRatio: '3:1',
  vegetablesG: 400,
  fruitsG: 100,
}

export const DISEASES = [
  { id: 'oral_ca', label: 'Oral cancer (H&N)', short: 'Oral CA' },
  { id: 'crc', label: 'Colorectal cancer', short: 'CRC' },
  { id: 'ckd', label: 'Chronic kidney disease', short: 'CKD' },
  { id: 'dm', label: 'Diabetes (T2DM)', short: 'Diabetes' },
  { id: 'htn', label: 'Hypertension', short: 'HTN' },
]

export const STAGES = {
  oral_ca: [
    { id: 'npo', label: 'NPO / tube only', texture: 'liquid', route: 'tube' },
    { id: 'thick_liquid', label: 'Thick liquids (IDDSI 2–3)', texture: 'liquid', route: 'oral' },
    { id: 'puree', label: 'Purée (IDDSI 4)', texture: 'pureed', route: 'oral' },
    { id: 'soft', label: 'Soft moist (IDDSI 5–6)', texture: 'soft', route: 'oral' },
  ],
  crc: [
    { id: 'obstructed', label: 'Obstructed (NPO lock)', texture: 'none', route: 'npo' },
    { id: 'clear', label: 'Clear liquids', texture: 'liquid', route: 'oral' },
    { id: 'low_residue', label: 'Soft low-residue', texture: 'soft', route: 'oral' },
    { id: 'recovery', label: 'Home recovery', texture: 'regular', route: 'oral' },
  ],
  ckd: [
    { id: 'stable', label: 'Stable non-dialysis', texture: 'regular', route: 'oral' },
    { id: 'dialysis', label: 'On dialysis', texture: 'regular', route: 'oral' },
  ],
  dm: [
    { id: 'controlled', label: 'Glycaemic control', texture: 'regular', route: 'oral' },
  ],
  htn: [
    { id: 'low_salt', label: 'Low-salt focus', texture: 'regular', route: 'oral' },
  ],
}

/** Base portion templates (g) for a lunch-scale plate ~1800–2000 kcal day share */
const BASE_PLATE = {
  soft_khichdi: { name: 'Soft moong khichdi', grams: 200, group: 'cereal_pulse' },
  rice: { name: 'Cooked rice', grams: 100, group: 'cereal' },
  roti: { name: 'Soft roti', grams: 60, group: 'cereal' },
  dal: { name: 'Dal (cooked)', grams: 150, group: 'pulse' },
  curd: { name: 'Plain curd', grams: 100, group: 'dairy' },
  veg: { name: 'Cooked vegetables', grams: 150, group: 'veg' },
  glv: { name: 'Green leafy veg', grams: 50, group: 'veg' },
  fruit: { name: 'Fruit (soft/ripe)', grams: 80, group: 'fruit' },
  egg: { name: 'Egg (soft scrambled)', grams: 50, group: 'protein' },
  paneer: { name: 'Soft paneer', grams: 40, group: 'protein' },
  oil: { name: 'Cooking oil', grams: 8, group: 'fat' },
  ragi_porridge: { name: 'Thin ragi porridge', grams: 200, group: 'liquid' },
  clear_soup: { name: 'Clear vegetable soup', grams: 200, group: 'liquid' },
  mashed_dal: { name: 'Smooth mashed dal', grams: 150, group: 'pulse' },
  custard: { name: 'Milk custard (no sugar)', grams: 120, group: 'dairy' },
}

/**
 * Build portion lines for selected diseases + primary stage.
 */
export function buildPortionRecommendation({
  diseases = [],
  primaryDisease,
  stageId,
  vegetarian = false,
  prefs = {},
}) {
  const primary = primaryDisease || diseases[0] || 'dm'
  const stages = STAGES[primary] || STAGES.dm
  const stage = stages.find((s) => s.id === stageId) || stages[stages.length - 1]

  const notes = []
  const bans = ['HFSS', 'UPF', 'chilli', 'very_hot', 'sticky_hard']
  let targets = { kcalPerKg: 25, proteinPerKg: 1.0, saltG: ICMR_CAPS.saltG, oilG: 25 }

  if (diseases.includes('oral_ca') || primary === 'oral_ca') {
    targets = { ...targets, kcalPerKg: 28, proteinPerKg: 1.5 }
    bans.push('alcohol', 'tobacco', 'sour_acidic')
    notes.push('Oral CA: high energy/protein; texture locked to stage.')
  }
  if (diseases.includes('dm') || primary === 'dm') {
    notes.push('Diabetes: prefer lower GI; reduce cereal portion; no added sugar.')
    bans.push('sugary_drinks', 'sweets', 'fruit_juice')
  }
  if (diseases.includes('ckd') || primary === 'ckd') {
    targets.proteinPerKg = stage?.id === 'dialysis' ? 1.1 : 0.8
    bans.push('star_fruit', 'pickles', 'papad', 'KCl_salt_substitute', 'dark_cola')
    notes.push('CKD: protein and K/PO₄ driven by labs — portions conservative.')
  }
  if (diseases.includes('crc') || primary === 'crc') {
    notes.push('CRC: respect gut lock / low-residue until cleared.')
  }
  if (diseases.includes('htn') || primary === 'htn') {
    targets.saltG = 5
    notes.push('HTN: force low-salt plating (<5 g salt/day).')
    bans.push('pickles', 'papad', 'salty_soup')
  }

  // Comorbidity overrides
  if (diseases.includes('oral_ca') && diseases.includes('dm')) {
    notes.push('Cancer + DM: do not starve — spread carbs; keep soft texture.')
  }
  if (diseases.includes('ckd') && diseases.includes('dm')) {
    notes.push('CKD + DM: CKD mineral limits override standard diabetic plate.')
  }

  let items = []

  if (stage?.route === 'npo' || stage?.id === 'obstructed' || stage?.id === 'npo') {
    return {
      texture: 'none',
      route: 'npo',
      locked: true,
      items: [],
      bans,
      targets,
      notes: [...notes, 'NPO lock — zero oral meals until clinician unlocks.'],
      mealTitle: 'NPO — no oral diet',
    }
  }

  if (stage?.texture === 'liquid' || stage?.id === 'thick_liquid' || stage?.id === 'clear') {
    items = [
      { ...BASE_PLATE.ragi_porridge, grams: 220, note: 'IDDSI thick liquid' },
      { ...BASE_PLATE.clear_soup, grams: 180 },
      { ...BASE_PLATE.curd, grams: 100, note: 'Thin lassi / smooth curd' },
      { ...BASE_PLATE.oil, grams: 5, note: 'Added to porridge for energy' },
    ]
  } else if (stage?.texture === 'pureed' || stage?.id === 'puree') {
    items = [
      { ...BASE_PLATE.soft_khichdi, grams: 220, note: 'Blended smooth' },
      { ...BASE_PLATE.mashed_dal, grams: 120 },
      { ...BASE_PLATE.veg, grams: 100, note: 'Puréed veg' },
      { ...BASE_PLATE.custard, grams: 100 },
      { ...BASE_PLATE.oil, grams: 8 },
    ]
  } else if (stage?.texture === 'soft' || stage?.id === 'soft' || stage?.id === 'low_residue') {
    items = [
      { ...BASE_PLATE.soft_khichdi, grams: 180 },
      { ...BASE_PLATE.dal, grams: 120 },
      { ...BASE_PLATE.veg, grams: 120, note: 'Well-cooked, soft' },
      { ...BASE_PLATE.curd, grams: 100 },
      { ...BASE_PLATE.fruit, grams: 60, note: 'Ripe banana / steamed apple' },
      { ...BASE_PLATE.oil, grams: 8 },
    ]
    if (!vegetarian) {
      items.splice(2, 0, { ...BASE_PLATE.egg, grams: 50 })
    } else {
      items.splice(2, 0, { ...BASE_PLATE.paneer, grams: 40 })
    }
  } else {
    // Regular plate with ICMR-ish split
    items = [
      { ...BASE_PLATE.rice, grams: 100 },
      { ...BASE_PLATE.dal, grams: 150 },
      { ...BASE_PLATE.veg, grams: 150 },
      { ...BASE_PLATE.glv, grams: 50 },
      { ...BASE_PLATE.curd, grams: 100 },
      { ...BASE_PLATE.fruit, grams: 80 },
      { ...BASE_PLATE.oil, grams: 10 },
    ]
    if (!vegetarian) {
      items.push({ ...BASE_PLATE.egg, grams: 50 })
    }
  }

  // DM: cut cereal
  if (diseases.includes('dm')) {
    items = items.map((it) => {
      if (it.group === 'cereal' || it.name.toLowerCase().includes('rice')) {
        return { ...it, grams: Math.round(it.grams * 0.75), note: (it.note ? `${it.note}; ` : '') + 'DM: rice/cereal reduced' }
      }
      if (it.group === 'cereal_pulse' && it.name.toLowerCase().includes('khichdi')) {
        return { ...it, grams: Math.round(it.grams * 0.85), note: (it.note ? `${it.note}; ` : '') + 'DM: moderated carb load' }
      }
      return it
    })
  }

  // CKD: trim dairy/fruit slightly, avoid GLV excess if K high (demo: conservative)
  if (diseases.includes('ckd')) {
    items = items
      .filter((it) => it.group !== 'veg' || it.name !== 'Green leafy veg')
      .map((it) => {
        if (it.group === 'dairy') return { ...it, grams: Math.min(it.grams, 80), note: (it.note ? `${it.note}; ` : '') + 'CKD: dairy moderated' }
        if (it.group === 'fruit') return { ...it, grams: Math.min(it.grams, 50), note: (it.note ? `${it.note}; ` : '') + 'CKD: fruit portion capped' }
        return it
      })
  }

  // Prefs soft filters
  if (prefs.noDairy) {
    items = items.filter((it) => it.group !== 'dairy')
    notes.push('Patient pref: no dairy — dairy items removed.')
  }
  if (prefs.vegetarian || vegetarian) {
    items = items.filter((it) => it.group !== 'protein' || it.name.toLowerCase().includes('paneer') || it.name.toLowerCase().includes('dal'))
    items = items.filter((it) => !it.name.toLowerCase().includes('egg') && !it.name.toLowerCase().includes('chicken') && !it.name.toLowerCase().includes('fish'))
  }
  if (prefs.softOnly && stage?.texture === 'regular') {
    items = items.map((it) => ({ ...it, note: (it.note ? `${it.note}; ` : '') + 'Prefer soft cook' }))
  }

  // Cap oil to ICMR
  items = items.map((it) =>
    it.group === 'fat' ? { ...it, grams: Math.min(it.grams, targets.oilG > 15 ? 10 : 8) } : it,
  )

  const mealTitle =
    stage?.texture === 'liquid'
      ? 'Thick liquid tray'
      : stage?.texture === 'pureed'
        ? 'Purée tray'
        : stage?.texture === 'soft'
          ? 'Soft moist tray'
          : 'Balanced plate'

  return {
    texture: stage?.texture || 'regular',
    route: stage?.route || 'oral',
    locked: false,
    items: items.map((it, i) => ({
      id: `item-${i}`,
      name: it.name,
      grams: it.grams,
      group: it.group,
      note: it.note || '',
    })),
    bans: [...new Set(bans)],
    targets,
    notes,
    mealTitle,
    stageId: stage?.id,
  }
}

export function comorbidityHint(diseases = []) {
  const d = new Set(diseases)
  if (d.has('oral_ca') && d.has('dm')) return 'Cancer + Diabetes: high energy without sugar spikes — soft protein + moderated cereal.'
  if (d.has('ckd') && d.has('dm')) return 'CKD + Diabetes: follow renal mineral limits over standard diabetic veg plate.'
  if (d.has('crc') && d.has('dm')) return 'CRC + Diabetes: temporary low-residue may raise glycaemia — extra glucose checks.'
  return null
}
