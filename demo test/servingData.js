/** Single demo serving — patient + food on the tray now */

function currentMealSlot() {
  const h = new Date().getHours()
  if (h < 10) return 'Breakfast'
  if (h < 12) return 'Mid-morning'
  if (h < 16) return 'Lunch'
  if (h < 18) return 'Evening snack'
  return 'Dinner'
}

export const DEMO_SERVING = {
  patientName: 'Sharvayu Zade',
  bed: '08',
  ward: 'Ward 4C',
  dabbaNumber: 'D-24',
  diagnosis: 'CKD Stage 3',
  mealSlot: currentMealSlot(),
  servedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  dietCategory: 'Renal · soft',
  food: [
    { name: 'Soft rice', grams: 120, note: 'Low K+' },
    { name: 'Moong dal (plain)', grams: 80, note: 'No tadka salt' },
    { name: 'Bottle gourd sabzi', grams: 100, note: 'Soft cooked' },
    { name: 'Curd (low-fat)', grams: 50, note: 'Optional' },
  ],
}
