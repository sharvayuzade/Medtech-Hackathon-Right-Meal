/**
 * Demo clinical caps + micronutrient estimates (mg / 100 g edible, IFCT-style).
 * Not for clinical dosing without dietitian/physician verification.
 */

/** Potassium, phosphorus, sodium mg per 100 g (demo estimates) */
export const MICRONUTRIENTS = {
  egg: { k: 126, p: 198, na: 124, fluidMl: 0 },
  'soft-egg-bhurji': { k: 120, p: 180, na: 180, fluidMl: 0 },
  paneer: { k: 76, p: 320, na: 18, fluidMl: 0 },
  'soft-paneer-bhurji': { k: 80, p: 280, na: 120, fluidMl: 0 },
  tofu: { k: 121, p: 97, na: 7, fluidMl: 0 },
  dal: { k: 350, p: 180, na: 8, fluidMl: 40 },
  chicken: { k: 256, p: 210, na: 70, fluidMl: 0 },
  'soft-mince-chicken': { k: 250, p: 200, na: 90, fluidMl: 0 },
  fish: { k: 320, p: 220, na: 80, fluidMl: 0 },
  'soft-fish-stew': { k: 280, p: 180, na: 140, fluidMl: 40 },
  curd: { k: 150, p: 90, na: 45, fluidMl: 90 },
  'soft-paneer-raita': { k: 140, p: 85, na: 50, fluidMl: 85 },
  rice: { k: 35, p: 40, na: 2, fluidMl: 0 },
  roti: { k: 120, p: 110, na: 5, fluidMl: 0 },
  khichdi: { k: 180, p: 90, na: 15, fluidMl: 30 },
  'soft-idli': { k: 40, p: 45, na: 8, fluidMl: 0 },
  'soft-upma': { k: 80, p: 70, na: 120, fluidMl: 20 },
  'soft-dalia': { k: 110, p: 95, na: 10, fluidMl: 40 },
  'soft-sevai': { k: 30, p: 35, na: 5, fluidMl: 20 },
  veg: { k: 220, p: 40, na: 20, fluidMl: 20 },
  glv: { k: 450, p: 50, na: 40, fluidMl: 30 },
  'soft-lauki': { k: 150, p: 20, na: 5, fluidMl: 40 },
  'soft-aloo': { k: 420, p: 50, na: 5, fluidMl: 20 },
  'soft-carrot': { k: 230, p: 30, na: 50, fluidMl: 20 },
  'soft-pumpkin': { k: 340, p: 40, na: 2, fluidMl: 30 },
  'soft-beans': { k: 210, p: 40, na: 5, fluidMl: 15 },
  fruit: { k: 300, p: 25, na: 1, fluidMl: 20 },
  'soft-stewed-apple': { k: 100, p: 10, na: 1, fluidMl: 30 },
  'soft-banana-mash': { k: 358, p: 22, na: 1, fluidMl: 10 },
  'soft-papaya': { k: 180, p: 10, na: 3, fluidMl: 40 },
  'soft-custard-set': { k: 140, p: 90, na: 60, fluidMl: 70 },
  'soft-kheer': { k: 160, p: 80, na: 50, fluidMl: 70 },
  oil: { k: 0, p: 0, na: 0, fluidMl: 0 },
  'soft-ghee': { k: 0, p: 0, na: 0, fluidMl: 0 },
  soup: { k: 80, p: 10, na: 180, fluidMl: 100 },
  'liq-dal-water': { k: 60, p: 20, na: 40, fluidMl: 100 },
  'liq-chicken-broth': { k: 90, p: 30, na: 200, fluidMl: 100 },
  'liq-apple-juice': { k: 100, p: 10, na: 5, fluidMl: 100 },
  'liq-coconut-water': { k: 250, p: 20, na: 105, fluidMl: 100 },
  'liq-ors': { k: 20, p: 0, na: 350, fluidMl: 100 },
  'liq-barley': { k: 40, p: 15, na: 20, fluidMl: 100 },
  milk: { k: 150, p: 90, na: 45, fluidMl: 100 },
  'liq-buttermilk': { k: 120, p: 60, na: 50, fluidMl: 100 },
  'liq-lassi': { k: 140, p: 70, na: 45, fluidMl: 100 },
  'liq-curd-smoothie': { k: 160, p: 80, na: 50, fluidMl: 100 },
  porridge: { k: 100, p: 50, na: 30, fluidMl: 90 },
  'liq-oats': { k: 90, p: 60, na: 20, fluidMl: 90 },
  'liq-rice-kanji': { k: 40, p: 15, na: 10, fluidMl: 100 },
  'liq-sago': { k: 20, p: 5, na: 10, fluidMl: 90 },
  'liq-dal-soup': { k: 180, p: 70, na: 80, fluidMl: 95 },
  'liq-pumpkin': { k: 150, p: 25, na: 60, fluidMl: 95 },
  'liq-tomato': { k: 180, p: 20, na: 120, fluidMl: 95 },
  'liq-spinach': { k: 350, p: 40, na: 80, fluidMl: 95 },
  'liq-banana-shake': { k: 250, p: 70, na: 50, fluidMl: 100 },
  'liq-mango-shake': { k: 200, p: 60, na: 45, fluidMl: 100 },
  'liq-egg-drop': { k: 80, p: 50, na: 150, fluidMl: 95 },
  'liq-custard': { k: 140, p: 80, na: 55, fluidMl: 90 },
  'liq-soy-milk': { k: 120, p: 50, na: 50, fluidMl: 100 },
  'liq-whey': { k: 150, p: 100, na: 80, fluidMl: 100 },
  'liq-ensure': { k: 180, p: 120, na: 90, fluidMl: 100 },
  'liq-protinex': { k: 200, p: 150, na: 100, fluidMl: 100 },
  'liq-pb-shake': { k: 220, p: 140, na: 120, fluidMl: 100 },
  'liq-ragi-fort': { k: 180, p: 120, na: 70, fluidMl: 100 },
  'liq-hp-chicken': { k: 200, p: 100, na: 160, fluidMl: 95 },
}

/** Meal-slot caps used as dietitian guardrails (demo). */
export function clinicalCapsForRx(rx, patient) {
  const cat = rx?.dietCategory || 'normal'
  const dx = (patient?.diagnosis || '').toLowerCase()
  const isRenal = cat === 'renal' || dx.includes('ckd')
  const isDm = cat === 'diabetic' || dx.includes('diabet')
  const isCardiac = cat === 'cardiac' || (patient?.comorbidities || []).some((c) =>
    String(c).toLowerCase().includes('hypertens'),
  )

  return {
    showRenalMicros: isRenal || isCardiac,
    showCarbCap: isDm,
    showFluidLimit: isRenal,
    // Per-meal demo ceilings (not daily RDA)
    potassiumMgMax: isRenal ? 600 : null,
    phosphorusMgMax: isRenal ? 350 : null,
    sodiumMgMax: isRenal || isCardiac ? 500 : null,
    fluidMlMax: isRenal ? 400 : null,
    carbsGMax: isDm ? 45 : null,
    note: isRenal
      ? 'CKD / renal: watch K, P, Na + fluid this meal'
      : isDm
        ? 'Diabetic: carb cap this meal'
        : isCardiac
          ? 'Cardiac: sodium watch this meal'
          : null,
  }
}
